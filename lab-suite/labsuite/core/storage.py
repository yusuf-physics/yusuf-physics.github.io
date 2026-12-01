"""
Veri kaydı.

Her ölçüm koşusu (run) için iki dosya yazılır:
  1) <ad>.csv   — başında '#' ile başlayan meta satırları, sonra başlık ve veri.
                  Veri, ölçüm sırasında satır satır yazılır ve flush edilir;
                  program çökse bile o ana kadarki veri kaybolmaz.
  2) <ad>.json  — tüm parametreler, cihaz, operatör, numune, tarih, analiz sonucu.

CSV, Origin / Excel / pandas / numpy.loadtxt(comments='#', delimiter=',') ile
doğrudan açılır.
"""
from __future__ import annotations

import csv
import datetime as dt
import json
import os
import re

import numpy as np


def _safe(s: str) -> str:
    s = re.sub(r"[^\w\-.=]+", "_", str(s), flags=re.UNICODE)
    return s.strip("_")[:60] or "x"


class RunWriter:
    def __init__(self, folder: str, sample: str, instrument: str, measurement: str,
                 channels: list, meta: dict, suffix: str = ""):
        os.makedirs(folder, exist_ok=True)
        stamp = dt.datetime.now().strftime("%Y%m%d_%H%M%S")
        base = "_".join(_safe(x) for x in [stamp, sample, instrument, measurement] if x)
        if suffix:
            base += "_" + _safe(suffix)
        path = os.path.join(folder, base)
        n = 1
        while os.path.exists(path + ".csv"):
            n += 1
            path = os.path.join(folder, f"{base}_{n:02d}")
        self.path_csv = path + ".csv"
        self.path_json = path + ".json"
        self.keys = [c.key for c in channels]
        self.meta = dict(meta)
        self.meta["created"] = dt.datetime.now().isoformat(timespec="seconds")
        self.meta["channels"] = {c.key: {"label": c.label, "unit": c.unit} for c in channels}
        self._f = open(self.path_csv, "w", newline="", encoding="utf-8")
        for k, v in self.meta.items():
            if k != "channels":
                self._f.write(f"# {k} = {json.dumps(v, ensure_ascii=False, default=str)}\n")
        self._f.write("# units = " + ", ".join(c.unit or "-" for c in channels) + "\n")
        self._f.write("# labels = " + ", ".join(c.label for c in channels) + "\n")
        self._w = csv.writer(self._f)
        self._w.writerow(self.keys)
        self._f.flush()

    def write(self, row: dict) -> None:
        self._w.writerow([f"{row.get(k, float('nan')):.9g}" for k in self.keys])
        self._f.flush()

    def close(self, analysis: str = "") -> None:
        if self._f.closed:
            return
        self._f.close()
        self.meta["analysis"] = analysis
        with open(self.path_json, "w", encoding="utf-8") as f:
            json.dump(self.meta, f, ensure_ascii=False, indent=2, default=str)


def load_csv(path: str) -> tuple[dict, dict]:
    """Kaydedilmiş (veya herhangi bir) CSV'yi okur. Dönüş: (meta, {kanal: dizi})."""
    meta: dict = {}
    header = None
    rows = []
    with open(path, encoding="utf-8", errors="replace") as f:
        for line in f:
            if line.startswith("#"):
                if "=" in line:
                    k, v = line[1:].split("=", 1)
                    try:
                        meta[k.strip()] = json.loads(v.strip())
                    except Exception:
                        meta[k.strip()] = v.strip()
                continue
            if not line.strip():
                continue
            parts = re.split(r"[,\t;]", line.strip())
            if header is None:
                try:
                    [float(p) for p in parts]
                    header = [f"col{i}" for i in range(len(parts))]
                except ValueError:
                    header = [p.strip() for p in parts]
                    continue
            try:
                rows.append([float(p) for p in parts])
            except ValueError:
                pass
    arr = np.array(rows, dtype=float) if rows else np.zeros((0, len(header or [])))
    data = {h: arr[:, i] for i, h in enumerate(header or []) if arr.ndim == 2 and i < arr.shape[1]}
    return meta, data
