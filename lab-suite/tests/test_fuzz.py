"""Her ölçümde: tüm seçenekli parametrelerin tüm seçenekleri, bool'ların iki değeri ve sınır (min/max) değerleri denenir."""
import os, sys, itertools
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import numpy as np
from labsuite.core import registry
from labsuite.core.engine import SequenceRunner, Step


def variants(m):
    base = {}
    if m.param("points"):
        base["points"] = min(int(m.param("points").default), 61)
    out = [dict(base)]
    for prm in m.params:
        if prm.kind == "choice":
            out += [{**base, prm.key: c} for c in prm.choices]
        elif prm.kind == "bool":
            out.append({**base, prm.key: not prm.default})
        elif prm.kind in ("float", "int") and prm.key not in ("points", "duration", "dt", "nsteps", "ncyc", "ncurves"):
            for lim in (prm.min, prm.max):
                if lim is not None and abs(lim) < 1e7:
                    out.append({**base, prm.key: lim if prm.kind == "float" else int(lim)})
    return out


def test_fuzz():
    fails = []
    n = 0
    for inst in registry.all_instruments():
        for m in inst.measurements:
            for v in variants(m):
                n += 1
                try:
                    r = SequenceRunner(inst, [Step("measure", m.key, params=v)], {"enabled": False}, speed=1e9, on_log=lambda s: None)
                    run = r.run()[0]
                    if run.analysis.startswith("(otomatik analiz başarısız"):
                        pass  # sınır değerlerde fit başarısızlığı kabul edilebilir, ama çökme değil
                except Exception as ex:
                    fails.append(f"{inst.key}/{m.key} {v}: {type(ex).__name__}: {ex}")
    print(f"{n} varyant denendi, {len(fails)} çökme")
    for f in fails[:40]:
        print("  ", f)
    assert not fails


if __name__ == "__main__":
    test_fuzz()
