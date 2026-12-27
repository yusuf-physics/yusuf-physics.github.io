#!/usr/bin/env python3
"""LabSuite cihaz metinlerini ve ölçüm eğrilerini "Laboratuvarı Kur" oyununa aktarır.

Kullanım (depo kökünden):  python3 tools/cihaz-lab/labsuite-aktar.py
Çıktı: static/cihaz-lab/ls/<cihaz>.json ve ls/dizin.json
Her ölçüm varsayılan ayarla ve en etkili iki sayısal + bir seçmeli ayarın birkaç değeriyle çalıştırılır.
"""
import base64, json, math, os, sys
import numpy as np

KOK = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(KOK, "lab-suite"))
from labsuite.core import registry            # noqa: E402
from labsuite.core.driver import SimulatedDriver  # noqa: E402

CIKTI = os.path.join(KOK, "static", "cihaz-lab", "ls")
HARIC = ("noise", "points", "npts", "seed", "avg", "delay", "t0", "x0", "x1", "drift")
NP = 200


def kos(m, p):
    """Bir ölçümü çalıştırır; {kanal: dizi} döndürür."""
    d = SimulatedDriver(7)
    d.configure(m, p)
    xs = np.asarray(m.sweep(p), float)
    if m.is_map:
        ys = np.asarray(m.sweep_y(p), float)
        sx = xs[:: max(1, len(xs) // 72)][:80]
        sy = ys[:: max(1, len(ys) // 72)][:80]
        k = (m.plot_y or [m.channels[0].key])[0]
        z = np.zeros((len(sy), len(sx)))
        for j, y in enumerate(sy):
            d.set_y(y)
            for i, x in enumerate(sx):
                d.set_x(x)
                z[j, i] = float(d.read()[k])
        return {"map": z, "x": sx, "y": sy, "k": k}
    if len(xs) > 4000:
        xs = xs[:: len(xs) // 4000 + 1]
    o = {c.key: [] for c in m.channels}
    for x in xs:
        d.set_x(x)
        r = d.read()
        for c in m.channels:
            o[c.key].append(float(r.get(c.key, float("nan"))))
    return {m.x.key: xs, **{k: np.asarray(v) for k, v in o.items()}}


def y_kanal(m):
    return list(m.plot_y or [m.channels[0].key])[:3]


def sec(v):  # kovalarda en küçük ve en büyüğü tutarak seyrelt: dar tepeler kaybolmaz
    n = len(v)
    if n <= NP:
        return np.arange(n)
    idx = {0, n - 1}
    for b in np.array_split(np.arange(n), NP // 2):
        w = v[b]
        if np.all(np.isnan(w)):
            continue
        idx |= {int(b[np.nanargmin(w)]), int(b[np.nanargmax(w)])}
    return np.array(sorted(idx))


def yuv(a):
    return [None if not math.isfinite(x) else float(f"{x:.4g}") for x in np.asarray(a, float)]


def analiz(m, data, p):
    if not m.analyze:
        return ""
    try:
        return str(m.analyze(data, p))[:900]
    except Exception:
        return ""


def paket(m, p):
    data = kos(m, p)
    if m.is_map:
        z = data["map"]
        lo, hi = np.nanpercentile(z, [.5, 99.5])
        q = np.clip((z - lo) / ((hi - lo) or 1) * 255, 0, 255).astype(np.uint8)
        return {"m": base64.b64encode(q.tobytes()).decode(), "w": z.shape[1], "h": z.shape[0],
                "lo": float(f"{lo:.4g}"), "hi": float(f"{hi:.4g}"),
                "xr": yuv([data["x"][0], data["x"][-1]]), "yr": yuv([data["y"][0], data["y"][-1]])}, z
    ks = y_kanal(m)
    i = sec(data[ks[0]])
    return {"x": yuv(data[m.x.key][i]), "y": [yuv(data[k][i]) for k in ks], "an": analiz(m, data, p)}, np.concatenate(
        [np.nan_to_num(data[k]) for k in ks[:1]])


def degerler(prm):
    v = prm.default
    if isinstance(v, bool) or not isinstance(v, (int, float)) or prm.choices or v == 0:
        return []
    o = []
    for k in (.25, .5, 1, 2, 4):
        w = v * k
        if prm.min is not None:
            w = max(prm.min, w)
        if prm.max is not None:
            w = min(prm.max, w)
        w = int(round(w)) if isinstance(v, int) else float(f"{w:.3g}")
        if w not in o:
            o.append(w)
    return sorted(o) if len(o) >= 3 else []


def fark(a, b):
    if a.shape != b.shape:
        n = min(a.size, b.size)
        a, b = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, a.size), a.ravel()), np.interp(
            np.linspace(0, 1, n), np.linspace(0, 1, b.size), b.ravel())
    s = np.nanstd(a) or abs(np.nanmean(a)) or 1
    return float(np.nanmean(np.abs(a - b)) / s)


def olcum(m):
    p0 = m.defaults()
    taban, z0 = paket(m, p0)
    o = {"k": m.key, "n": m.name, "d": m.description, "t": m.kind, "not": m.notes, "log": bool(m.logy),
         "x": m.x.title, "y": [c.title for k in y_kanal(m) for c in m.channels if c.key == k],
         "p": [[q.label, q.default if not isinstance(q.default, bool) else ("açık" if q.default else "kapalı"), q.unit, q.tip]
               for q in m.params if q.key not in ("points",)],
         "v0": taban, "ayar": []}
    if m.is_map:
        o["ye"] = m.y.title
    aday = []
    for q in m.params:
        if any(q.key.lower().startswith(h) for h in HARIC):
            continue
        d = degerler(q)
        if not d:
            continue
        try:
            z = paket(m, {**p0, q.key: d[-1] if d[-1] != q.default else d[0]})[1]
            aday.append((min(fark(z0, z), 50), q, d))
        except Exception:
            pass
    aday.sort(key=lambda a: -a[0])
    for f, q, d in aday[: 1 if m.is_map else 2]:
        if f < .02:
            continue
        V = []
        for w in d:
            try:
                V.append([w, paket(m, {**p0, q.key: w})[0]])
            except Exception:
                pass
        if len(V) > 2:
            o["ayar"].append({"n": q.label, "u": q.unit, "ip": q.tip, "v0": q.default, "v": V})
    if not m.is_map:
        en = None
        for q in m.params:
            if not q.choices or len(q.choices) < 2:
                continue
            V = []
            top = 0
            for w in q.choices[:5]:
                try:
                    r, z = paket(m, {**p0, q.key: w})
                    V.append([str(w), r])
                    top = max(top, fark(z0, z))
                except Exception:
                    pass
            if len(V) > 1 and top > .02 and (en is None or top > en[0]):
                en = (top, {"n": q.label, "u": "", "ip": q.tip, "v0": str(q.default), "v": V})
        if en:
            o["ayar"].append(en[1])
    return o


def main():
    os.makedirs(CIKTI, exist_ok=True)
    registry.load_all()
    if registry.LOAD_ERRORS:
        sys.exit("\n".join(registry.LOAD_ERRORS))
    dizin = []
    for i in registry.all_instruments():
        o = {"k": i.key, "n": i.name, "kat": i.categories, "oz": i.summary, "model": i.models, "fizik": i.physics.strip(),
             "par": [[a, b] for a, b in i.components], "kilavuz": i.manual.strip(), "ariza": [list(t) for t in i.troubleshooting],
             "sinir": i.limits, "guvenlik": i.safety, "bakim": i.maintenance, "kaynak": i.references, "olcum": []}
        for m in i.measurements:
            o["olcum"].append(olcum(m))
        with open(os.path.join(CIKTI, i.key + ".json"), "w", encoding="utf-8") as f:
            json.dump(o, f, ensure_ascii=False, separators=(",", ":"), allow_nan=False)
        dizin.append({"k": i.key, "n": i.name, "kat": i.categories, "oz": i.summary, "np": len(i.components), "no": len(i.measurements)})
        print(i.key, len(i.measurements), os.path.getsize(os.path.join(CIKTI, i.key + ".json")) // 1024, "KB", flush=True)
    with open(os.path.join(CIKTI, "dizin.json"), "w", encoding="utf-8") as f:
        f.write("[\n" + ",\n".join(json.dumps(d, ensure_ascii=False) for d in dizin) + "\n]\n")


if __name__ == "__main__":
    main()
