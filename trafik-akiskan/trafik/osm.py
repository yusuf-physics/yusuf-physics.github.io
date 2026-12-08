"""OpenStreetMap'ten gerçek yol geometrisi ve etiketlerini indirme (Overpass API).

Kullanım:
    python run.py harita          # indirir → veri/osm_koridor.json
Sonraki tüm çalıştırmalar bu dosya varsa kesit uzunluklarını, yol çizgilerini
ve (etiketlenmişse) şerit sayılarını OSM'den alır.

Eşleştirme yöntemi: her kesit (A→B kavşakları) için, ilgili yolun ref etiketine
(D 100 / E 5, O-4 / E 80) veya adına uyan OSM yollarının noktaları A–B doğrusuna
izdüşürülür; doğruya 900 m'den yakın ve A ile B arasında kalanlar seçilir.
Noktalar izdüşüm parametresine göre sıralanıp kutulara ayrılarak düzgün bir
orta çizgi elde edilir. Şerit sayısı, tek yönlü (oneway) parçaların `lanes`
etiketlerinin uzunluk ağırlıklı medyanıdır.
"""
from __future__ import annotations

import json
import math
import os
import urllib.parse
import urllib.request

import numpy as np

from . import corridor as C

OVERPASS = "https://overpass-api.de/api/interpreter"
BBOX = (40.77, 29.13, 41.00, 29.52)   # güney, batı, kuzey, doğu
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(HERE, "veri", "osm_koridor.json")
RAW = os.path.join(HERE, "veri", "osm_ham.json")

MATCH = {
    "D100": dict(ref=r"(^|;)\s*(D ?-?100|E ?-?5)\s*($|;)", name=None),
    "TEM": dict(ref=r"(^|;)\s*(O ?-?4|E ?-?80)\s*($|;)", name=None),
    "SAHIL": dict(ref=None, name=r"Ankara Caddesi|Sahil Yolu|Evliya Çelebi"),
}


def query():
    s, w, n, e = BBOX
    return f"""[out:json][timeout:120];
(
  way["highway"~"^(motorway|trunk|primary|secondary)$"]["ref"~"D ?-?100|E ?-?5|O ?-?4|E ?-?80"]({s},{w},{n},{e});
  way["highway"~"^(primary|secondary|tertiary)$"]["name"~"Ankara Caddesi|Sahil Yolu|Evliya Çelebi"]({s},{w},{n},{e});
);
out tags geom;"""


def download(timeout=180):
    data = urllib.parse.urlencode({"data": query()}).encode()
    req = urllib.request.Request(OVERPASS, data=data, headers={"User-Agent": "trafik-akiskan-egitim/1.0"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        raw = json.loads(r.read().decode())
    os.makedirs(os.path.dirname(RAW), exist_ok=True)
    with open(RAW, "w") as f:
        json.dump(raw, f)
    return raw


def _xy(lat, lon, lat0=40.88):
    return np.c_[np.asarray(lon) * 111.32 * math.cos(math.radians(lat0)), np.asarray(lat) * 110.57]


def _lanes(tag):
    try:
        return float(str(tag).split(";")[0])
    except ValueError:
        return None


def _speed(tag):
    try:
        return float(str(tag).split()[0])
    except (ValueError, IndexError):
        return None


def process(raw):
    import re
    ways = [el for el in raw.get("elements", []) if el.get("type") == "way" and "geometry" in el]
    out = {}
    for road_key, rule in MATCH.items():
        road = C.ROADS_BY_KEY[road_key]
        sel = []
        for wy in ways:
            t = wy.get("tags", {})
            if rule["ref"] and re.search(rule["ref"], t.get("ref", "")):
                sel.append(wy)
            elif rule["name"] and re.search(rule["name"], t.get("name", "")):
                sel.append(wy)
        res = dict(lengths=[], lanes=[], maxspeed=[], geometry=[], n_ways=[])
        for a, b in zip(road.nodes[:-1], road.nodes[1:]):
            A, B = C.NODES[a], C.NODES[b]
            pA, pB = _xy(A.lat, A.lon)[0], _xy(B.lat, B.lon)[0]
            d = pB - pA; Ld = np.linalg.norm(d); u = d / Ld
            pts_all, lane_w, sp_w, nw = [], [], [], 0
            for wy in sel:
                g = np.array([[p["lat"], p["lon"]] for p in wy["geometry"]])
                P = _xy(g[:, 0], g[:, 1])
                s = (P - pA) @ u / Ld
                perp = np.abs((P - pA) @ np.array([-u[1], u[0]]))
                m = (s > -0.02) & (s < 1.02) & (perp < 0.9)
                if m.sum() < 2:
                    continue
                nw += 1
                pts_all.append(np.c_[s[m], g[m]])
                seglen = np.linalg.norm(np.diff(P[m], axis=0), axis=1).sum()
                t = wy.get("tags", {})
                if t.get("oneway") in ("yes", "1", "true") or t.get("highway") == "motorway":
                    ln = _lanes(t.get("lanes"))
                    if ln:
                        lane_w.append((ln, seglen))
                sp = _speed(t.get("maxspeed"))
                if sp:
                    sp_w.append((sp, seglen))
            if not pts_all:
                res["lengths"].append(None); res["lanes"].append(None); res["maxspeed"].append(None)
                res["geometry"].append(None); res["n_ways"].append(0)
                continue
            Pm = np.vstack(pts_all)
            bins = np.linspace(0, 1, 26)
            line = [[A.lat, A.lon]]
            for lo, hi in zip(bins[:-1], bins[1:]):
                mm = (Pm[:, 0] >= lo) & (Pm[:, 0] < hi)
                if mm.any():
                    line.append([float(np.median(Pm[mm, 1])), float(np.median(Pm[mm, 2]))])
            line.append([B.lat, B.lon])
            line = np.array(line)
            Lkm = float(np.linalg.norm(np.diff(_xy(line[:, 0], line[:, 1]), axis=0), axis=1).sum())
            res["lengths"].append(Lkm)
            res["geometry"].append(line.tolist())
            res["lanes"].append(_wmedian(lane_w))
            res["maxspeed"].append(_wmedian(sp_w))
            res["n_ways"].append(nw)
        out[road_key] = res
    with open(CACHE, "w") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
    return out


def _wmedian(pairs):
    if not pairs:
        return None
    v = np.array([p[0] for p in pairs]); w = np.array([p[1] for p in pairs])
    o = np.argsort(v); cw = np.cumsum(w[o])
    return float(v[o][np.searchsorted(cw, cw[-1] / 2)])


def apply(path=CACHE, use_lanes=True, verbose=True):
    """OSM sonuçlarını koridor tanımına uygula. Dosya yoksa False döner."""
    if not os.path.exists(path):
        return False
    with open(path) as f:
        data = json.load(f)
    for key, res in data.items():
        road = C.ROADS_BY_KEY[key]
        base = C.road_lengths(road)
        lens, geos = [], []
        for i, L0 in enumerate(base):
            L = res["lengths"][i]
            ok = L is not None and 0.8 * L0 <= L <= 1.5 * L0
            lens.append(L if ok else L0)
            geos.append(res["geometry"][i] if ok else None)
            ln = res["lanes"][i]
            if use_lanes and ln and 2 <= ln <= 6 and int(round(ln)) != road.seg[i].lanes:
                if verbose:
                    print(f"  OSM: {road.name} kesit {i}: şerit {road.seg[i].lanes} → {int(round(ln))}")
                cls = road.seg[i]
                road.seg[i] = C.RoadClass(int(round(ln)), cls.vf, cls.q_lane, cls.rho_jam_lane)
        road.lengths_km = lens
        road.geometry = geos
    return True
