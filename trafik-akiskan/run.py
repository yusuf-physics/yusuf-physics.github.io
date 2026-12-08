#!/usr/bin/env python3
"""Kartal–Gebze koridoru trafik akışkanlar mekaniği simülasyonu — konsol uygulaması.

Kullanım:
    python run.py                 # her şey: simülasyon, boğumlar, senaryolar, halka deneyi, grafikler, rapor
    python run.py koridor         # yol ağı ve parametre tablosu
    python run.py harita          # OpenStreetMap'ten gerçek yol geometrisini indir (Overpass)
    python run.py simulasyon      # yalnız mevcut durum + boğum analizi + grafikler
    python run.py senaryolar      # çözüm senaryolarını karşılaştır
    python run.py halka           # "trafik akışkan mı?" hayalet sıkışıklık deneyi
Seçenekler:
    --osm-yok                     # indirilmiş OSM verisi olsa bile yaklaşık koordinatları kullan
    --cikti KLASOR                # çıktı klasörü (varsayılan: sonuclar/)
"""
from __future__ import annotations

import argparse
import os
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

from trafik import corridor as C  # noqa: E402
from trafik import osm  # noqa: E402


def banner(s):
    print("\n" + "═" * 78 + f"\n  {s}\n" + "═" * 78)


def print_bottlenecks(bns):
    from trafik.analysis import PATH_NAMES
    from trafik.report import hhmm, short, tr
    print(f"{'#':3s} {'Yol/yön':24s} {'km':>5s}  {'Kavşak':30s} {'Neden':34s} {'Dönem':11s} {'Kuyruk':>7s} {'Gecikme':>8s} {'Şok sim/RH':>12s}")
    for i, b in enumerate(bns):
        print(f"B{i+1:<2d} {PATH_NAMES.get(b.path, b.path)[:24]:24s} {b.x_km:5.1f}  {short(b.node)[:30]:30s} "
              f"{b.cause[:34]:34s} {hhmm(b.t_start)}-{hhmm(b.t_end)} {b.max_queue_km:5.1f}km {tr(b.delay_vehh):>8s} "
              f"{b.shock_sim:5.1f}/{b.shock_rh:5.1f}")


def cmd_koridor(args):
    banner("Yol ağı (Kartal–Gebze) ve temel diyagram parametreleri")
    print(C.summary_table())


def cmd_harita(args):
    banner("OpenStreetMap (Overpass) verisi indiriliyor")
    try:
        raw = osm.download()
    except Exception as e:  # noqa: BLE001
        print(f"  ✗ Overpass'a ulaşılamadı: {e}\n  Yaklaşık koordinatlarla devam edilebilir.")
        return 1
    out = osm.process(raw)
    for k, r in out.items():
        print(f"  {k}: uzunluklar {['%.2f' % x if x else '—' for x in r['lengths']]} şerit {r['lanes']}")
    print(f"  ✓ {osm.CACHE} yazıldı")
    return 0


def _setup(args):
    used = False
    if not args.osm_yok:
        used = osm.apply()
        if used:
            print("  ✓ OSM geometrisi ve etiketleri uygulandı (veri/osm_koridor.json)")
    if not used:
        print("  • Yaklaşık kavşak koordinatları kullanılıyor (OSM önbelleği yok).")
    os.makedirs(args.cikti, exist_ok=True)
    return used


def cmd_simulasyon(args, report=True):
    from trafik.analysis import find_bottlenecks
    from trafik.ctm import Network, simulate
    from trafik import plots
    banner("Mevcut durum: LWR/Godunov simülasyonu 04:30–23:00")
    t = time.time()
    net = Network()
    res = simulate(net)
    print(f"  ✓ {net.N} hücre, {len(net.links)} yönlü kesit, {len(net.origins)} kaynak — {time.time()-t:.1f} s")
    bns = find_bottlenecks(res)
    banner("Etkin boğum noktaları (gecikmeye göre sıralı)")
    print_bottlenecks(bns)
    o = args.cikti
    plots.corridor_map(res, bns, os.path.join(o, "harita_zirve_hiz.png"))
    plots.space_time(res, bns, os.path.join(o, "uzay_zaman_hiz.png"))
    plots.space_time(res, bns, os.path.join(o, "uzay_zaman_yogunluk.png"), field="rho")
    plots.fundamental_diagram(res, os.path.join(o, "temel_diyagram.png"))
    plots.demand_profiles(net, os.path.join(o, "talep_profili.png"))
    print(f"  ✓ grafikler → {o}/")
    return res, bns


def cmd_senaryolar(args):
    from trafik.scenarios import run_all
    from trafik import plots
    from trafik.report import tr
    banner("Çözüm senaryoları (her biri tam gün)")
    results, rows = run_all()
    base = rows[0]["gecikme"]
    print(f"\n{'Senaryo':42s} {'Gecikme':>10s} {'Δ%':>7s} {'Ort.hız':>8s}")
    for r in rows:
        print(f"{r['ad'][:42]:42s} {tr(r['gecikme']):>10s} {100*(r['gecikme']/base-1):+7.1f} {r['ort_hiz']:8.1f}")
    plots.scenario_bars(rows, os.path.join(args.cikti, "senaryolar.png"))
    return results, rows


def cmd_halka(args):
    from trafik.ring import plot_ring
    banner("Trafik akışkan mı? Halka (Sugiyama) deneyi — optimal hız modeli")
    d = plot_ring(os.path.join(args.cikti, "halka_hayalet_sikisiklik.png"))
    print(f"  Engelsiz {d['N']} araç / {d['L']:.0f} m halka: hayalet sıkışıklık dalga hızı {d['wave_kmh']:.1f} km/h")
    print(f"  Faz ayrışma doğrusu eğimi: {d['coex_slope']:.1f} km/h (dalga hızıyla aynı olmalı)")
    return d


def cmd_hepsi(args):
    from trafik.report import write_report
    used = _setup(args)
    cmd_koridor(args)
    ring = cmd_halka(args)
    results, rows = cmd_senaryolar(args)
    sc, base_res, bns = results[0]
    banner("Etkin boğum noktaları (mevcut durum)")
    print_bottlenecks(bns)
    from trafik import plots
    o = args.cikti
    plots.corridor_map(base_res, bns, os.path.join(o, "harita_zirve_hiz.png"))
    plots.space_time(base_res, bns, os.path.join(o, "uzay_zaman_hiz.png"))
    plots.space_time(base_res, bns, os.path.join(o, "uzay_zaman_yogunluk.png"), field="rho")
    plots.fundamental_diagram(base_res, os.path.join(o, "temel_diyagram.png"))
    plots.demand_profiles(base_res.net, os.path.join(o, "talep_profili.png"))
    rp = os.path.join(o, "RAPOR.md")
    write_report(rp, base_res, bns, rows, ring, used, results)
    print(f"\n  ✓ Rapor: {rp}\n  ✓ Grafikler: {o}/")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("komut", nargs="?", default="hepsi",
                    choices=["hepsi", "koridor", "harita", "simulasyon", "senaryolar", "halka"])
    ap.add_argument("--osm-yok", action="store_true")
    ap.add_argument("--cikti", default=os.path.join(HERE, "sonuclar"))
    args = ap.parse_args()
    if args.komut == "harita":
        return cmd_harita(args)
    if args.komut == "hepsi":
        return cmd_hepsi(args)
    _setup(args)
    {"koridor": cmd_koridor, "simulasyon": cmd_simulasyon,
     "senaryolar": cmd_senaryolar, "halka": cmd_halka}[args.komut](args)


if __name__ == "__main__":
    sys.exit(main() or 0)
