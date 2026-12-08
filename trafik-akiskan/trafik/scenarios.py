"""Sıkışıklığı gidermeye yönelik çözüm senaryoları.

Her senaryonun akışkanlar mekaniğindeki karşılığı:
  * Rampa ölçümü (ALINEA)       : kaynak terimini (s) zamanda düzenleyip boğazı
                                   kritik yoğunluğun hemen altında tutmak → kapasite
                                   düşüşünü (choking) önlemek.
  * Değişken hız sınırı (VSL)   : yukarı akımda kontrollü "kısma vanası"; boğaza giren
                                   akıyı kapasiteye eşitleyip şok oluşumunu engeller.
  * Dinamik rota bilgilendirme  : paralel borular (D-100 ∥ TEM) arasında basınç (gecikme)
                                   farkına göre akı dağıtımı.
  * Raylı sisteme kayış          : toplam kütle akısını (talep) azaltmak.
  * Mesai yayma                  : kaynak teriminin zaman içinde düzgünleştirilmesi.
  * Ağır taşıt yönetimi          : etkin kapasite (Q) artışı (binek otomobil eşdeğeri).
  * Altyapı (+1 şerit / örgülenme): boğazın kesit alanını büyütmek.
"""
from __future__ import annotations

import copy

from .analysis import find_bottlenecks, summarize_metrics
from .ctm import Network, Scenario, simulate


def base_scenario():
    return Scenario()


def build_scenarios(base_bottlenecks):
    main = [b for b in base_bottlenecks if b.path.startswith(("D100", "TEM")) and "sınır" not in b.cause]
    vsl_sites = [(b.path, b.pos) for b in main[:5]]
    # altyapı: şerit azalması olan boğumların aşağı akım kesitine +1 şerit,
    # örgülenme boğumlarında kollektör–distribütör yolu (örgülenme katsayısı → 1)
    extra, weave = {}, {}
    for b in main[:4]:
        if "şerit" in b.cause:
            road = b.path.split("_")[0]
            extra[_seg_of(road, b)] = 1
        else:
            weave[b.node] = 1.0
    S = []
    S.append(Scenario())
    S.append(Scenario(name="Rampa ölçümü (ALINEA)", ramp_metering=True,
                      aciklama="D-100 ve TEM giriş rampalarında yoğunluk geri beslemeli trafik ışığı."))
    S.append(Scenario(name="Değişken hız sınırı (VSL)", vsl=True, vsl_sites=vsl_sites,
                      aciklama="Ana boğumların 0,5–1,75 km yukarısında boğaz yoğunluğuna göre hız sınırı."))
    S.append(Scenario(name="Dinamik rota bilgilendirme", route_guidance=True, guidance_share=0.20,
                      aciklama="Sürücülerin %20'si D-100↔TEM arasında anlık gecikme farkına göre yön değiştirir."))
    S.append(Scenario(name="Raylı sisteme kayış (%12)", mode_shift=0.12,
                      aciklama="Marmaray, M4 Tuzla uzatması, Gebze–Darıca metrosu: zirve talebin %12'si raya."))
    S.append(Scenario(name="Mesai saatlerinin yayılması", peak_spread=0.45,
                      aciklama="OSB ve kamu mesai başlangıçlarının 06:30–09:30 arasına kaydırılması."))
    S.append(Scenario(name="Ağır taşıt zirve yönetimi", capacity_mult={"D100": 1.07, "TEM": 1.05},
                      aciklama="Zirvede kamyonların KMO'ya/gece saatlerine kaydırılması → etkin kapasite +%5–7."))
    S.append(Scenario(name="Altyapı: boğumlarda +1 şerit / C-D yolu", extra_lanes=extra, weave_override=weave,
                      aciklama=_infra_text(extra, weave)))
    S.append(Scenario(name="Birleşik paket (kontrol + talep)", ramp_metering=True, vsl=True, vsl_sites=vsl_sites,
                      route_guidance=True, mode_shift=0.12, peak_spread=0.45,
                      aciklama="ALINEA + VSL + rota bilgilendirme + raylı sistem + mesai yayma (altyapısız)."))
    return S


def _infra_text(extra, weave):
    from . import corridor as C
    nm = lambda n: C.NODES[n].name.split("(")[0].replace(" kavşağı", "").strip()
    parts = []
    for (road, si) in sorted(extra):
        r = C.ROADS_BY_KEY[road]
        parts.append(f"{r.name.split(' (')[0]} {nm(r.nodes[si])}–{nm(r.nodes[si+1])} +1 şerit")
    for n in sorted(weave):
        parts.append(f"{nm(n)} kavşağında C-D yolu (örgülenme giderilir)")
    return "; ".join(parts) + "."


def _seg_of(road, b):
    from . import corridor as C
    r = C.ROADS_BY_KEY[road]
    # boğazdaki düğümden sonraki kesit (akış yönünde)
    i = r.nodes.index(b.node)
    if b.path.endswith("E"):
        return (road, min(i, len(r.seg) - 1))
    return (road, max(i - 1, 0))


def run_all(verbose=True):
    base_net = Network(base_scenario())
    base = simulate(base_net)
    bns = find_bottlenecks(base)
    results = [(base_net.sc, base, bns)]
    rows = [_row(base_net.sc, base, bns)]
    if verbose:
        print(f"  ✓ {base_net.sc.name}: gecikme {rows[0]['gecikme']:,.0f} araç·saat")
    for sc in build_scenarios(bns)[1:]:
        net = Network(sc)
        r = simulate(net)
        b = find_bottlenecks(r)
        results.append((sc, r, b))
        rows.append(_row(sc, r, b))
        if verbose:
            d = rows[-1]["gecikme"]
            print(f"  ✓ {sc.name}: gecikme {d:,.0f} araç·saat ({100*(d/rows[0]['gecikme']-1):+.1f}%)")
    return results, rows


def _row(sc, res, bns):
    m = summarize_metrics(res)
    return dict(ad=sc.name, aciklama=sc.aciklama, gecikme=m["delay"], TTT=m["TTT"] + m["TTQ"],
                rampa_kuyruk=m["TTQ"], ort_hiz=m["avg_speed"], VKT=m["VKT"],
                bogum_sayisi=len(bns), en_uzun_kuyruk=max([b.max_queue_km for b in bns], default=0.0))
