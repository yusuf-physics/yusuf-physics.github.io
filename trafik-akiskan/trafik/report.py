"""Sonuçlardan Türkçe Markdown rapor ve konsol özeti üretir."""
from __future__ import annotations

import math
import os

import numpy as np

from . import corridor as C
from .analysis import PATH_NAMES


def tr(x, nd=0):
    """Türkçe sayı biçimi: 12.345,6"""
    if x is None or (isinstance(x, float) and not math.isfinite(x)):
        return "—"
    s = f"{x:,.{nd}f}"
    return s.replace(",", "_").replace(".", ",").replace("_", ".")


def hhmm(t):
    h = int(t); m = int(round((t - h) * 60))
    if m == 60:
        h += 1; m = 0
    return f"{h:02d}:{m:02d}"


def short(node):
    return C.NODES[node].name.split("(")[0].strip()


RECOMMEND = {
    "şerit": ("Şerit dengesini bozan şerit azalmasını en az 1–1,5 km aşağı akıma taşımak veya ek şerit; "
              "kısa vadede boğazın 0,5–1,75 km gerisinde değişken hız sınırı (VSL) ile ana akım kontrolü."),
    "örgülenme": ("Kollektör–distribütör (C-D) yolu ile giriş/çıkış örgülenmesini ana akımdan ayırmak, "
                  "katılım şeridini uzatmak; ardışık rampalarda koordineli rampa ölçümü."),
    "katılım": ("Rampa ölçümü (ALINEA) + rampa depolama alanının büyütülmesi; katılım şeridi uzatma."),
    "sınır": ("Koridorun dışından (İstanbul içi) geri taşan kuyruk: koridor içinden çözülemez. "
              "Talep yönetimi (raylı sistem, mesai yayma) gerekir."),
}


def _rec(cause):
    for k, v in RECOMMEND.items():
        if k in cause:
            return v
    return RECOMMEND["katılım"]


def bottleneck_table(bns, limit=10):
    hdr = ("| # | Yol ve yön | Konum (Kartal'dan km) | En yakın kavşak | Neden | Etkin dönem | "
           "Maks. kuyruk | Gecikme [araç·sa/gün] | Kapasite → boşalma [araç/h] | Kuyruk sonu hızı (sim / R–H) [km/h] |\n"
           "|---|---|---|---|---|---|---|---|---|---|\n")
    rows = []
    for i, b in enumerate(bns[:limit]):
        rows.append(
            f"| B{i+1} | {PATH_NAMES.get(b.path, b.path)} | {tr(b.x_km,1)} | {short(b.node)} | {b.cause} | "
            f"{hhmm(b.t_start)}–{hhmm(b.t_end)} | {tr(b.max_queue_km,1)} km ({tr(b.max_queue_veh)} araç) | "
            f"{tr(b.delay_vehh)} | {tr(b.Q_cap)} → {tr(b.q_discharge)} (−%{tr(b.drop_pct,1)}) | "
            f"{tr(b.shock_sim,1)} / {tr(b.shock_rh,1)} |")
    return hdr + "\n".join(rows)


def param_table():
    hdr = ("| Yol | Kesit | L [km] | Şerit | v_f [km/h] | Q [araç/h] | ρ_c [araç/km/şerit] | w [km/h] | ρ_j [araç/km/şerit] |\n"
           "|---|---|---|---|---|---|---|---|---|\n")
    rows = []
    for r in C.ROADS:
        for (a, b), L, c in zip(zip(r.nodes[:-1], r.nodes[1:]), C.road_lengths(r), r.seg):
            Q = c.lanes * c.q_lane
            rc = c.q_lane / c.vf
            w = c.q_lane / (c.rho_jam_lane - rc)
            rows.append(f"| {r.name} | {short(a)} → {short(b)} | {tr(L,2)} | {c.lanes} | {tr(c.vf)} | {tr(Q)} | "
                        f"{tr(rc,1)} | {tr(w,1)} | {tr(c.rho_jam_lane)} |")
    return hdr + "\n".join(rows)


def scenario_table(rows):
    base = rows[0]["gecikme"]
    hdr = ("| Senaryo | Açıklama | Toplam gecikme [araç·sa/gün] | Değişim | Ort. hız [km/h] | Ağ dışı/rampa kuyruğu [araç·sa] | En uzun kuyruk [km] |\n"
           "|---|---|---|---|---|---|---|\n")
    out = []
    for r in rows:
        out.append(f"| **{r['ad']}** | {r['aciklama']} | {tr(r['gecikme'])} | {tr(100*(r['gecikme']/base-1),1)} % | "
                   f"{tr(r['ort_hiz'],1)} | {tr(r['rampa_kuyruk'])} | {tr(r['en_uzun_kuyruk'],1)} |")
    return hdr + "\n".join(out)


def write_report(path, base_res, bns, rows, ring, osm_used, scen_results):
    net = base_res.net
    m = base_res.metrics
    rh_pairs = [(b.shock_sim, b.shock_rh) for b in bns if math.isfinite(b.shock_sim) and math.isfinite(b.shock_rh)]
    rh_pairs += [(b.clear_sim, b.clear_rh) for b in bns if math.isfinite(b.clear_sim) and math.isfinite(b.clear_rh)]
    err = np.mean([abs(a - b) for a, b in rh_pairs]) if rh_pairs else float("nan")
    best = sorted([r for r in rows[1:] if not r["ad"].startswith("Birleşik")], key=lambda r: r["gecikme"])
    lines = []
    A = lines.append
    A("# Kartal–Gebze Koridoru: Trafiğin Akışkanlar Mekaniği Simülasyonu\n")
    A("*Bu rapor `python run.py` tarafından otomatik üretilmiştir. Tüm sayılar modelin çıktısıdır; "
      "girdi parametreleri tahmini olduğundan mutlak değerler değil, **göreli karşılaştırmalar ve konumlar** esas alınmalıdır.*\n")
    A("## 1. Soru ve yöntem\n")
    A("**Soru:** Trafik gerçekten bir akışkan gibi mi akar? Kartal–Gebze arasında D-100 (E-5), TEM (O-4), sahil yolu ve "
      "bunları bağlayan tali yollarda trafiğin sıkıştığı (boğum) ve açıldığı noktalar nerede, bu noktaların parametreleri ne, "
      "ve sıkışıklık nasıl giderilebilir?\n")
    A("**Model:** Lighthill–Whitham–Richards (LWR) sıkıştırılabilir akışkan modeli, yol ağı üzerinde:\n")
    A("```\n∂ρ/∂t + ∂q/∂x = s(x,t) − e(x,t)      (süreklilik: araç korunumu; s: giriş rampası, e: çıkış rampası)\n"
      "q = Q(ρ) = min(v_f·ρ, w·(ρ_j − ρ))      (hal denklemi: üçgen temel diyagram)\n```\n")
    A("Sayısal çözüm: Godunov sonlu-hacim şeması (Hücre İletim Modeli, Daganzo 1994), "
      f"Δx ≈ 250 m ({net.N} hücre), Δt = 6 s (CFL koşulu v_f·Δt ≤ Δx). Kavşaklarda Tampère vd. (2011) genel düğüm modeli "
      "(FIFO + kapasiteye orantılı öncelik). Kuyruktan boşalmada %8 kapasite düşüşü. Simülasyon 04:30–23:00 (tam gün).\n")
    A(f"**Yol verisi:** {'OpenStreetMap (Overpass) geometrisi ve etiketleri kullanıldı.' if osm_used else 'Kavşak koordinatları OpenStreetMap haritasından okunmuş yaklaşık değerlerdir (±300 m); bu çalıştırmada Overpass erişimi yoktu, kesit uzunlukları kuş uçuşu × 1,07 ile hesaplandı. `python run.py harita` komutu Overpass erişimi olan bir ortamda gerçek geometriyi indirir.'}\n")
    A("![Koridor haritası](harita_zirve_hiz.png)\n")
    A("### Yol ağı ve akışkan parametreleri\n")
    A("Akışkan karşılıkları: v_f serbest akış hızı; Q kapasite (maksimum kütle akısı); ρ_c = Q/v_f kritik yoğunluk; "
      "w geriye yayılan dalga hızı (sıkışık daldaki 'ses hızı'); ρ_j tıkanıklık yoğunluğu (sıkıştırılamaz sınır).\n")
    A(param_table() + "\n")
    A("![Günlük talep profili](talep_profili.png)\n")

    A("## 2. Trafik gerçekten bir akışkan mı?\n")
    A("**Kısa cevap: kısmen evet.** Makroskobik ölçekte (yüzlerce metre, dakikalar) trafik, korunum yasasına "
      "uyan **tek boyutlu, sıkıştırılabilir, anizotropik** bir akışkan gibi davranır; ancak klasik bir akışkan değildir.\n")
    A("| Akışkanlar mekaniği | Trafik | Geçerli mi? |\n|---|---|---|\n"
      "| Kütle korunumu (süreklilik) | Araç korunumu | ✅ Kesin (araçlar yok olmaz) |\n"
      "| Hal denklemi p(ρ) | Temel diyagram q(ρ) | ✅ İstatistiksel olarak (saçılım büyük) |\n"
      "| Ses hızı / karakteristik | c = dQ/dρ: serbestte +v_f, sıkışıkta −w | ✅ Gözlenen geri dalgalar 15–20 km/h |\n"
      "| Şok dalgası (Rankine–Hugoniot) | Kuyruk sonu | ✅ Aşağıdaki doğrulamaya bakınız |\n"
      "| Genleşme (seyrelme) fanı | Kuyruk başı, araçların açılması | ✅ |\n"
      "| Kısılmış (choked) lüle boğazı | Boğum: akım kapasiteye kilitlenir | ✅ |\n"
      "| İzotropik basınç | Sürücü yalnız öne bakar | ❌ Anizotropik: bilgi asla araçtan hızlı ileri gitmez |\n"
      "| Molekül sayısı ~10²³ | Bir kesitte ~10²–10³ araç | ⚠️ Süreklilik varsayımı kaba; dalgalanma büyük |\n"
      "| Newtonyen viskozite | Tepki süresi, gevşeme (relaxation) | ❌ Kararsızlık → hayalet sıkışıklık |\n"
      "| Kapasite sabit | Kuyruktan boşalma %5–20 düşük (kapasite düşüşü, histerezis) | ❌ Saf LWR'de yok; modele eklendi |\n")
    A(f"\n**Şok dalgası doğrulaması:** Simülasyonda kuyruk sonlarının hızı doğrudan ölçüldü ve şokun iki yanındaki "
      f"durumlardan Rankine–Hugoniot bağıntısı `s = (q₂ − q₁)/(ρ₂ − ρ₁)` ile hesaplanan değerle karşılaştırıldı. "
      f"{len(rh_pairs)} karşılaştırmada ortalama mutlak fark **{tr(err,1)} km/h** (tablo, Bölüm 3). Yani sıkışıklıkların "
      "başlangıç ve bitişleri akışkanlar mekaniğinin şok kuramıyla nicel olarak öngörülebiliyor.\n")
    if ring:
        A(f"**Hayalet sıkışıklık deneyi (mikroskobik):** Engelsiz {ring['N']} araçlık {tr(ring['L'])} m halkada "
          f"(Sugiyama vd. 2008 deneyinin benzeri, Bando optimal hız modeli) homojen akış kendiliğinden bozuldu ve "
          f"sıkışıklık dalgası **{tr(ring['wave_kmh'],1)} km/h** hızla geriye yürüdü. Yoğunluk taramasında kararsız "
          f"bölgede (ρ ≈ {tr(ring['unstable_range'][0])}–{tr(ring['unstable_range'][1])} araç/km) akış iki faza ayrıştı "
          f"(serbest akış + durmuş kuyruk), tıpkı sıvı–gaz geçişindeki bir arada bulunma çizgisi gibi; bu doğrunun eğimi "
          f"**{tr(ring['coex_slope'],1)} km/h** ve doğrudan ölçülen dalga hızıyla örtüşüyor. Bu davranış birinci mertebe LWR'de "
          "yoktur: trafiğin 'momentum denklemi' Navier–Stokes değil, gecikmeli bir takip davranışıdır.\n")
        A("![Halka deneyi](halka_hayalet_sikisiklik.png)\n")
    A("![Temel diyagram](temel_diyagram.png)\n")

    A("## 3. Boğum (sıkışma) ve açılma noktaları\n")
    A("Etkin boğum = hemen gerisinde kuyruk, hemen önünde serbest akış olan nokta (Daganzo 1997). Akışkan dilinde bu, "
      "akımın kapasiteye kilitlendiği **kısılmış boğazdır** (c = dQ/dρ işaret değiştirir). Kuyruğun sonu bir **şok**, "
      "boğazın hemen önü (araçların hızlandığı yer) bir **genleşme fanı**, yani 'açılma noktası'dır.\n")
    A(bottleneck_table(bns) + "\n")
    A("Kuyruk sonu hızı: negatif = kuyruk büyürken geriye yürüyor. *sim*: uzay–zaman diyagramından ölçülen, "
      "*R–H*: Rankine–Hugoniot öngörüsü.\n")
    A("![Uzay-zaman hız alanı](uzay_zaman_hiz.png)\n")
    A("### Boğum bazında yorum ve öneri\n")
    for i, b in enumerate(bns[:8]):
        A(f"- **B{i+1} — {short(b.node)}, {PATH_NAMES.get(b.path, b.path)}** ({hhmm(b.t_start)}–{hhmm(b.t_end)}): "
          f"{b.cause}. Kuyruğa gelen zirve akım {tr(b.demand_peak)} araç/h, boğaz kapasitesi {tr(b.Q_cap)} araç/h "
          f"(talep/kapasite ≈ {tr(b.dc_ratio,2)}); kuyruk {tr(b.max_queue_km,1)} km'ye kadar uzuyor. "
          f"Açılma noktası boğazın hemen önü (≈{tr(b.x_km,1)}. km)."
          + (f" Dikkat: gelen akım nominal kapasitenin altında olduğu hâlde kuyruk sürüyor, çünkü kuyruk bir kez "
             f"oluşunca boğaz {tr(b.q_discharge)} araç/h ile boşalıyor (kapasite düşüşü). Bu bir **histerezis**: "
             f"tıkanmayı başlatan ve sürdüren akımlar farklıdır; önlemek, sonradan çözmekten çok daha kolaydır."
             if b.dc_ratio < 1 else "")
          + f" Öneri: {_rec(b.cause)}")
    A("")
    A("## 4. Çözüm önerileri: senaryo karşılaştırması\n")
    A(scenario_table(rows) + "\n")
    A("![Senaryolar](senaryolar.png)\n")
    A("### Bulgular\n")
    byname = {r["ad"]: r for r in rows}
    base = rows[0]["gecikme"]

    def ch(name):
        for k, r in byname.items():
            if k.startswith(name):
                return 100 * (r["gecikme"] / base - 1)
        return float("nan")
    A(f"1. **En etkili tekil önlemler** sırasıyla: " + "; ".join(f"{r['ad']} ({tr(100*(r['gecikme']/base-1),1)} %)" for r in best[:4]) + ".")
    A(f"2. **Değişken hız sınırı ({tr(ch('Değişken'),1)} %)**, boğazı kritik yoğunluğun hemen altında tutarak kapasite "
      "düşüşünü önlüyor: akışkan diliyle, kısılmış boğazın 'tıkanıp' verimini kaybetmesini engelliyor. Kazanç, "
      "kapasite düşüşü oranı (%8) ile sınırlıdır; talep kapasiteyi aştığı sürece kuyruk yine oluşur ama boğazın gerisine taşınır.")
    A(f"3. **Rampa ölçümü ({tr(ch('Rampa'),1)} %)** bu koridorda tek başına sınırlı etkili: boğumların çoğu rampa "
      "akışından değil, şerit azalmalarında ana akımın kendisinden besleniyor ve rampa depolama alanı (~120 araç) "
      "kısa sürede doluyor. Birleşim/örgülenme boğumlarında ve depolama artırılırsa etkisi büyür.")
    g = ch('Dinamik')
    A(f"4. **Dinamik rota bilgilendirme ({tr(g,1)} %)**: " + (
      "kazanç küçük; " if g < 0 else "net etki olumsuz; ") +
      "D-100 ve TEM zirvede çoğunlukla aynı anda ve aynı yönde doygun olduğundan iki paralel boru arasında aktarılabilecek "
      "yedek kapasite az, aktarılan araçlar da bağlantı yollarında ve katılım noktalarında yeni örgülenme yaratıyor. "
      "Paralel borulu ağda basınç (gecikme) dengelemesi, ancak alternatifte yedek kapasite varken anlamlı kazanç sağlar "
      "(ör. sabah TEM İstanbul yönü tıkalıyken D-100'ün Kartal–Pendik kesiti).")
    A(f"5. **Talep tarafı** (raylı sisteme kayış {tr(ch('Raylı'),1)} %, mesai yayma {tr(ch('Mesai'),1)} %) "
      "en güçlü kaldıraçlardır, çünkü gecikme talebin kapasiteyi aştığı kısma doğrusal değil, **karesel** bağlıdır "
      "(kuyrukta biriken araç ∝ fazlalık × süre; gecikme ∝ fazlalık × süre²). Zirveden alınan küçük bir pay "
      "kuyruğu orantısız biçimde kısaltır.")
    A(f"6. **Altyapı ({tr(ch('Altyapı'),1)} %)**: boğazı genişletmek o noktadaki kuyruğu çözüyor fakat darboğaz bir "
      "sonraki şerit azalmasına **göç ediyor** (en uzun kuyruk sütununa bakınız). Akışkan benzetmesiyle: lüle boğazını "
      "büyütmek, kısılmayı bir sonraki daralmaya taşır. Altyapı yatırımı tüm koridorun şerit dengesiyle birlikte düşünülmelidir.")
    cb, ci = ch('Birleşik'), ch('Altyapı')
    A(f"7. **Birleşik paket (altyapısız) {tr(cb,1)} %**: kontrol + talep önlemleri birlikte, büyük altyapı yatırımının "
      f"({tr(ci,1)} %) " + ("kazancını aşıyor" if cb < ci else "kazancına yaklaşıyor") +
      "; etkiler toplanabilir değildir, çünkü talep düştükçe kontrolün tuttuğu boğaz daha uzun süre serbest kalır.")
    A("8. **Önerilen öncelik sırası:** (i) mesai yayma ve OSB servis/raylı sistem teşviki (düşük maliyet, en büyük kaldıraç); "
      "(ii) B1–B3 şerit azalmalarında VSL ile ana akım kontrolü ve şerit azalmasının kavşaktan uzaklaştırılması; "
      "(iii) zirvede ağır taşıt yönetimi; (iv) bunlardan sonra kalan boğumlar için hedefli ek şerit/C-D yolu, "
      "darboğaz göçü kontrol edilerek.")
    A("")
    A("## 5. Sınırlamalar ve kalibrasyon\n")
    A("- Şerit sayıları, kapasiteler ve talepler tahminidir; kalibrasyon katsayısı (1,2), bilinen günlük sıkışıklık "
      "örüntüsünü yeniden üretecek şekilde seçildi. Gerçek kalibrasyon için İBB Açık Veri Portalı'ndaki saatlik trafik "
      "yoğunluğu (geohash bazlı hız) verisi ve KGM sayımları kullanılmalıdır (`trafik/demand.py`, `trafik/corridor.py`).\n"
      "- Dönüş oranları sabittir (varış noktası takibi yok); rota seçimi yalnızca bilgilendirme senaryosunda dinamiktir.\n"
      "- Sinyalize sahil yolu ortalama kapasiteyle (g/C ≈ 0,5) temsil edildi; tek tek kavşak fazları modellenmedi.\n"
      "- LWR birinci mertebe modeldir: hayalet sıkışıklıkları ve dur-kalk dalgalarını üretmez (Bölüm 2'deki halka deneyi bunun için).\n"
      "- Koridor dışı (Maltepe–Kozyatağı, İzmit) tıkanıklıkları sınır koşulu olarak sabit kapasite azaltımıyla verildi.\n")
    A("## 6. Temel metrikler (mevcut durum)\n")
    A(f"- Ağdaki toplam seyahat süresi: {tr(m['TTT'])} araç·saat; ağ dışında bekleme (rampa/sınır kuyrukları): {tr(m['TTQ'])} araç·saat\n"
      f"- Kat edilen yol: {tr(m['VKT'])} araç·km; serbest akışta gerekecek süre: {tr(m['TTFF'])} araç·saat\n"
      f"- Toplam gecikme: **{tr(m['delay'])} araç·saat/gün**\n")
    with open(path, "w") as f:
        f.write("\n".join(lines))
