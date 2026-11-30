"""Komut satırı arayüzü (GUI olmadan ölçüm/simülasyon ve betik yazımı için).

Örnekler:
    python -m labsuite.cli list
    python -m labsuite.cli info moke
    python -m labsuite.cli run moke loop --set Hmax=800 Hc=45 --out veriler/
    python -m labsuite.cli run ppms rh --loop T=2,10,50,300 --out veriler/
    python -m labsuite.cli run-seq dizi.json --out veriler/
"""
from __future__ import annotations

import argparse
import json
import sys

from .core import registry
from .core.engine import SequenceRunner, Step


def _parse_val(prm, s):
    if prm is None:
        return s
    if prm.kind == "choice":
        for c in prm.choices:
            if str(c) == s:
                return c
        raise SystemExit(f"{prm.key}: geçerli seçenekler: {prm.choices}")
    if prm.kind == "bool":
        return s.lower() in ("1", "true", "evet", "yes", "on")
    if prm.kind == "int":
        return int(float(s))
    if prm.kind == "float":
        return float(s)
    return s


def main(argv=None):
    ap = argparse.ArgumentParser(prog="labsuite", description="LabSuite komut satırı")
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("list", help="Cihazları ve ölçümleri listele")
    pi = sub.add_parser("info", help="Cihaz bilgisini göster")
    pi.add_argument("instrument")
    pi.add_argument("--section", default="overview", choices=["overview", "physics", "components", "manual", "troubleshooting", "limits"])
    pr = sub.add_parser("run", help="Tek ölçüm (veya parametre döngüsü) çalıştır")
    pr.add_argument("instrument")
    pr.add_argument("measurement")
    pr.add_argument("--set", nargs="*", default=[], help="parametre=değer")
    pr.add_argument("--loop", default=None, help="parametre=v1,v2,v3")
    pr.add_argument("--out", default="labsuite_data")
    pr.add_argument("--sample", default="cli")
    ps = sub.add_parser("run-seq", help="Kaydedilmiş dizi JSON dosyasını çalıştır")
    ps.add_argument("file")
    ps.add_argument("--out", default="labsuite_data")
    a = ap.parse_args(argv)

    registry.load_all()
    if a.cmd == "list":
        for inst in registry.all_instruments():
            print(f"{inst.key:18s} {inst.name}")
            for m in inst.measurements:
                print(f"    {m.key:18s} {m.name}  [{m.kind}]")
        return 0
    if a.cmd == "info":
        inst = registry.get(a.instrument)
        print({"overview": inst.md_overview(), "physics": inst.physics, "components": inst.md_components(), "manual": inst.manual,
               "troubleshooting": inst.md_troubleshooting(), "limits": inst.md_limits()}[a.section])
        return 0
    if a.cmd == "run":
        inst = registry.get(a.instrument)
        m = inst.measurement(a.measurement)
        params = {}
        for kv in a.set:
            k, v = kv.split("=", 1)
            params[k] = _parse_val(m.param(k), v)
        if a.loop:
            k, vs = a.loop.split("=", 1)
            steps = [Step("loop", m.key, params=params, loop_param=k, loop_values=[_parse_val(m.param(k), x) for x in vs.split(",")])]
        else:
            steps = [Step("measure", m.key, params=params)]
        save = {"folder": a.out, "sample": a.sample}
    else:
        with open(a.file, encoding="utf-8") as f:
            d = json.load(f)
        inst = registry.get(d["instrument"])
        steps = [Step.from_dict(s) for s in d["steps"]]
        save = {"folder": a.out, "sample": "seq"}
    r = SequenceRunner(inst, steps, save, speed=1e6)
    errs = r.validate()
    if errs:
        print("\n".join(errs))
        return 1
    for run in r.run():
        print(f"→ {run.path}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
