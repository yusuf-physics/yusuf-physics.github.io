"""Her cihazın her ölçümünü varsayılan parametrelerle simüle eder ve analiz eder."""
import sys, os, time, tempfile
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import numpy as np
from labsuite.core import registry
from labsuite.core.engine import SequenceRunner, Step


def run_all(verbose=True):
    insts = registry.load_all()
    if registry.LOAD_ERRORS:
        for e in registry.LOAD_ERRORS:
            print("YÜKLEME HATASI:", e)
        raise SystemExit(1)
    fails = 0
    tmp = tempfile.mkdtemp()
    for inst in registry.all_instruments():
        for m in inst.measurements:
            t0 = time.time()
            try:
                r = SequenceRunner(inst, [Step("measure", m.key)], {"folder": tmp, "sample": "test"},
                                   speed=1e9, on_log=lambda s: None)
                errs = r.validate()
                assert not errs, errs
                runs = r.run()
                run = runs[0]
                n = len(run.data[m.x.key])
                bad = [k for k, v in run.data.items() if not np.all(np.isfinite(v)) and k not in ("dVdI", "invchi", "Hq")]
                if verbose:
                    print(f"OK  {inst.key:18s} {m.key:16s} n={n:6d} {time.time()-t0:5.2f}s"
                          + (f"  NaN:{bad}" if bad else "") + ("  [analiz yok]" if not run.analysis else ""))
                if run.analysis.startswith("(otomatik analiz başarısız"):
                    print("   ANALİZ HATASI:", run.analysis); fails += 1
            except Exception as ex:
                import traceback; traceback.print_exc()
                print(f"FAIL {inst.key} {m.key}: {ex}"); fails += 1
    print(f"\n{len(insts)} cihaz, {sum(len(i.measurements) for i in insts.values())} ölçüm, {fails} hata")
    return fails


if __name__ == "__main__":
    raise SystemExit(1 if run_all() else 0)


def test_all_measurements():
    assert run_all(verbose=False) == 0
