"""
Ölçüm dizisi (sequence) motoru.

Bir dizi, sırayla çalıştırılan adımlardan oluşur:

  measure : seçili ölçümü verilen parametrelerle bir kez çalıştır
  loop    : bir parametreyi değer listesi üzerinde gez, her değer için ölçümü tekrarla
            (ör. T = 10, 50, 100, 300 K için R(H) — eğri ailesi)
  set     : "ortam" değişkenlerini ayarla; sonraki tüm ölçümlerde bu parametreler
            bu değerleri alır (ör. temperature=5, gate=10)
  wait    : belirtilen süre bekle (sıcaklık oturması, termal denge)
  note    : log'a not düş (ör. "numune döndürüldü")

Motor Qt'den bağımsızdır; GUI onu bir QThread içinde çalıştırır, komut
satırı (cli.py) doğrudan çağırır. Olaylar callback'lerle bildirilir.
"""
from __future__ import annotations

import itertools
import time
from dataclasses import dataclass, field, asdict
from typing import Callable, Optional

import numpy as np

from .model import Instrument, Measurement
from .driver import make_driver
from .storage import RunWriter

STEP_TYPES = {
    "measure": "Ölçüm",
    "loop": "Parametre döngüsü",
    "set": "Ortam değişkeni ayarla",
    "wait": "Bekle",
    "note": "Not",
}


@dataclass
class Step:
    type: str
    measurement: str = ""
    params: dict = field(default_factory=dict)
    loop_param: str = ""
    loop_values: list = field(default_factory=list)
    env: dict = field(default_factory=dict)
    seconds: float = 0.0
    text: str = ""
    enabled: bool = True
    loops: list = field(default_factory=list)   # iç içe döngüler: [[parametre, [değerler]], ...] (loop_param'ın içinde)

    def all_loops(self):
        return [(self.loop_param, list(self.loop_values))] + [(k, list(v)) for k, v in self.loops]

    def combos(self):
        """(parametre sözlüğü, etiket) listesi — ilk döngü en dışta."""
        loops = self.all_loops()
        out = []
        for vals in itertools.product(*[v for _, v in loops]):
            d = {k: v for (k, _), v in zip(loops, vals)}
            out.append((d, ", ".join(f"{k}={v}" for k, v in d.items())))
        return out

    def describe(self, inst: Optional[Instrument] = None) -> str:
        mname = self.measurement
        if inst:
            try:
                mname = inst.measurement(self.measurement).name
            except KeyError:
                pass
        if self.type == "measure":
            return f"▶ {mname}"
        if self.type == "loop":
            parts = []
            for k, vs in self.all_loops():
                vals = ", ".join(f"{v:g}" if isinstance(v, (int, float)) and not isinstance(v, bool) else str(v) for v in vs[:6])
                parts.append(f"{k} ∈ [{vals}{' …' if len(vs) > 6 else ''}]")
            n = len(self.combos())
            return f"⟳ {mname}  |  " + "  ⊃  ".join(parts) + f"  ({n} koşu)"
        if self.type == "set":
            return "⚙ Ayarla: " + ", ".join(f"{k}={v}" for k, v in self.env.items())
        if self.type == "wait":
            return f"⏱ Bekle {self.seconds:g} s"
        return f"✎ Not: {self.text}"

    def to_dict(self):
        return asdict(self)

    @staticmethod
    def from_dict(d):
        known = {f for f in Step.__dataclass_fields__}
        return Step(**{k: v for k, v in d.items() if k in known})


@dataclass
class RunInfo:
    run_id: int
    label: str
    measurement: Measurement
    params: dict
    data: dict = field(default_factory=dict)   # kanal -> liste
    path: str = ""
    analysis: str = ""
    shape: tuple = ()                           # 2B haritalarda (ny, nx)


class SequenceRunner:
    """Adımları sırayla çalıştırır. Bütün GUI bağlantısı callback'lerle."""

    def __init__(self, instrument: Instrument, steps: list[Step], save: dict,
                 simulate: bool = True, speed: float = 1.0,
                 on_log: Callable[[str], None] = print,
                 on_run_start: Callable[[RunInfo], None] = lambda r: None,
                 on_point: Callable[[RunInfo, dict], None] = lambda r, p: None,
                 on_run_end: Callable[[RunInfo], None] = lambda r: None,
                 on_progress: Callable[[float], None] = lambda f: None):
        self.inst, self.steps, self.save = instrument, steps, save
        self.simulate, self.speed = simulate, speed
        self.on_log, self.on_run_start, self.on_point = on_log, on_run_start, on_point
        self.on_run_end, self.on_progress = on_run_end, on_progress
        self._stop = False
        self._pause = False
        self.env: dict = {}
        self.run_counter = 0
        self.runs: list[RunInfo] = []

    # ---- kontrol -----------------------------------------------------------
    def stop(self):
        self._stop = True

    def pause(self, flag: bool):
        self._pause = flag

    def _wait_pause(self):
        while self._pause and not self._stop:
            time.sleep(0.05)

    # ---- toplam nokta sayısı (ilerleme çubuğu için) -------------------------
    def _plan(self) -> list[tuple[Measurement, dict, str]]:
        """Diziyi düz bir koşu listesine açar (ilerleme ve doğrulama için)."""
        plan, env = [], {}
        for st in self.steps:
            if not st.enabled:
                continue
            if st.type == "set":
                env.update(st.env)
            elif st.type in ("measure", "loop"):
                m = self.inst.measurement(st.measurement)
                base = {**m.defaults(), **st.params}
                base.update({k: v for k, v in env.items() if m.param(k)})
                if st.type == "measure":
                    plan.append((m, base, ""))
                else:
                    for d, tag in st.combos():
                        plan.append((m, {**base, **d}, tag))
        return plan

    def validate(self) -> list[str]:
        errs = []
        for m, p, tag in self._plan():
            for prm in m.params:
                try:
                    p[prm.key] = prm.validate(p[prm.key])
                except (ValueError, TypeError) as e:
                    errs.append(f"[{m.name} {tag}] {e}")
        return errs

    # ---- çalıştır ----------------------------------------------------------
    def run(self):
        plan = self._plan()
        total = sum(m.npoints(p) for m, p, _ in plan) or 1
        done = 0
        t0 = time.time()
        self.on_log(f"Dizi başladı: {self.inst.name} — {len(plan)} koşu, {total} nokta"
                    f"{' (SİMÜLASYON)' if self.simulate else ''}")
        driver = make_driver(self.inst.key, self.simulate)
        driver.connect()
        try:
            for st in self.steps:
                if self._stop:
                    break
                if not st.enabled:
                    continue
                if st.type == "note":
                    self.on_log(f"NOT: {st.text}")
                elif st.type == "set":
                    self.env.update(st.env)
                    self.on_log("Ortam ayarlandı: " + ", ".join(f"{k}={v}" for k, v in st.env.items()))
                elif st.type == "wait":
                    self.on_log(f"{st.seconds:g} s bekleniyor…")
                    end = time.time() + st.seconds / max(self.speed, 1e-3)
                    while time.time() < end and not self._stop:
                        time.sleep(0.05)
                else:
                    m = self.inst.measurement(st.measurement)
                    base = {**m.defaults(), **st.params}
                    base.update({k: v for k, v in self.env.items() if m.param(k)})
                    jobs = ([(base, "")] if st.type == "measure" else
                            [({**base, **d}, tag) for d, tag in st.combos()])
                    for p, tag in jobs:
                        if self._stop:
                            break
                        done = self._run_one(driver, m, p, tag, done, total)
        finally:
            driver.shutdown()
        dur = time.time() - t0
        self.on_log(("Dizi DURDURULDU" if self._stop else "Dizi tamamlandı") + f" ({dur:.1f} s)")
        self.on_progress(1.0)
        return self.runs

    def _run_one(self, driver, m: Measurement, p: dict, tag: str, done: int, total: int) -> int:
        for prm in m.params:
            p[prm.key] = prm.validate(p[prm.key])
        self.run_counter += 1
        xs = np.asarray(m.sweep(p), dtype=float)
        ys = np.asarray(m.sweep_y(p), dtype=float) if m.is_map else np.array([np.nan])
        label = f"#{self.run_counter} {m.name}" + (f" [{tag}]" if tag else "")
        run = RunInfo(self.run_counter, label, m, p, {c.key: [] for c in m.all_channels()})
        writer = None
        if self.save.get("enabled", True):
            meta = {"instrument": self.inst.name, "instrument_key": self.inst.key,
                    "measurement": m.name, "measurement_key": m.key,
                    "sample": self.save.get("sample", ""), "operator": self.save.get("operator", ""),
                    "comment": self.save.get("comment", ""), "simulated": self.simulate,
                    "params": p, "loop": tag}
            writer = RunWriter(self.save.get("folder", "data"), self.save.get("sample", ""),
                               self.inst.key, m.key, m.all_channels(), meta, suffix=tag)
            run.path = writer.path_csv
        if m.is_map:
            run.shape = (len(ys), len(xs))
        self.on_log(f"Başladı {label}: {len(xs) * len(ys)} nokta" + (f" ({len(ys)}×{len(xs)} harita)" if m.is_map else "") + (f" → {run.path}" if run.path else ""))
        self.on_run_start(run)
        driver.configure(m, p)
        delay = m.point_delay / max(self.speed, 1e-3)
        try:
            for yv in ys:
                if self._stop:
                    break
                if m.is_map:
                    driver.set_y(yv)
                for x in xs:
                    self._wait_pause()
                    if self._stop:
                        break
                    driver.set_x(x)
                    vals = driver.read()
                    row = {m.x.key: float(x), **({m.y.key: float(yv)} if m.is_map else {}), **vals}
                    for k, v in row.items():
                        if k in run.data:
                            run.data[k].append(v)
                    if writer:
                        writer.write(row)
                    self.on_point(run, row)
                    done += 1
                    self.on_progress(done / total)
                    if self.simulate and delay > 0:
                        time.sleep(delay)
        finally:
            if m.analyze:
                try:
                    arr = {k: np.asarray(v) for k, v in run.data.items()}
                    if len(arr[m.x.key]) > 3:
                        run.analysis = m.analyze(arr, p)
                except Exception as e:  # analiz hatası ölçümü bozmasın
                    run.analysis = f"(otomatik analiz başarısız: {e})"
            if writer:
                writer.close(run.analysis)
        if run.analysis:
            self.on_log(f"Analiz {label}:\n{run.analysis}")
        self.runs.append(run)
        self.on_run_end(run)
        return done
