# Trafik Akışkan — Kartal–Gebze Koridoru Akışkanlar Mekaniği Simülasyonu

İstanbul Anadolu yakasında **Kartal ile Gebze** arasındaki **D-100 (E-5)**, **TEM (O-4)**, **sahil yolu / Ankara Caddesi**
ve bunları bağlayan **tali (bağlantı) yolların** trafiğini, trafiği bir akışkan olarak ele alan
**Lighthill–Whitham–Richards (LWR)** modeliyle simüle eden Python konsol uygulaması.

Sorulan sorular:

1. Trafik gerçekten bir akışkan gibi mi akar? Hangi yönleriyle evet, hangi yönleriyle hayır?
2. Trafiğin sıkıştığı (**boğum**) ve açıldığı noktalar nerede, buralardaki parametreler (kapasite, kritik yoğunluk,
   şok hızı, kuyruk uzunluğu, gecikme) ne?
3. Sıkışıklık nasıl giderilebilir? (rampa ölçümü, değişken hız sınırı, rota bilgilendirme, raylı sistem, mesai yayma,
   ağır taşıt yönetimi, ek şerit)

Sonuç raporu: [`sonuclar/RAPOR.md`](sonuclar/RAPOR.md)

## Kurulum ve çalıştırma

```bash
cd trafik-akiskan
python -m pip install -r requirements.txt
python run.py                 # her şey (≈2,5 dk): simülasyon + boğumlar + senaryolar + halka deneyi + grafikler + rapor
```

Diğer komutlar:

| Komut | Ne yapar |
|---|---|
| `python run.py koridor` | Yol ağı ve kesit parametre tablosu |
| `python run.py harita` | OpenStreetMap'ten (Overpass API) gerçek yol geometrisini, şerit ve hız etiketlerini indirir → `veri/osm_koridor.json` |
| `python run.py simulasyon` | Yalnız mevcut durum + boğum analizi + grafikler |
| `python run.py senaryolar` | Çözüm senaryolarını karşılaştırır |
| `python run.py halka` | "Trafik akışkan mı?" hayalet sıkışıklık (Sugiyama) deneyi |
| `python -m pytest tests` | Doğrulama testleri (araç korunumu, Riemann/şok hızı, düğüm modeli, OSM ayrıştırma) |

`veri/osm_koridor.json` varsa tüm komutlar kesit uzunluklarını, yol çizgilerini ve şerit sayılarını OSM'den alır;
yoksa kavşakların yaklaşık koordinatları (±300 m) kullanılır. `--osm-yok` ile OSM verisi yok sayılır.

## Model

```
∂ρ/∂t + ∂q/∂x = s(x,t) − e(x,t)          süreklilik (araç korunumu); s: giriş rampaları, e: çıkış rampaları
q = Q(ρ) = min(v_f ρ, w (ρ_j − ρ))        hal denklemi (üçgen temel diyagram)
```

| Akışkanlar mekaniği | Trafik |
|---|---|
| kütle yoğunluğu | ρ [araç/km] |
| kütle akısı | q = ρv [araç/h] |
| ses (karakteristik) hızı | c = dQ/dρ: serbest akışta +v_f, sıkışıkta −w (geriye) |
| şok dalgası | kuyruğun sonu — hız Rankine–Hugoniot: s = [q]/[ρ] |
| genleşme fanı | kuyruğun başı (araçların açıldığı yer) |
| kısılmış lüle boğazı | boğum: akım kapasiteye kilitlenir |

- **Sayısal yöntem:** Godunov sonlu-hacim şeması = Hücre İletim Modeli (Daganzo 1994); Δx ≈ 250 m, Δt = 6 s (CFL).
- **Kavşaklar:** Tampère vd. (2011) genel düğüm modeli (FIFO, kapasiteye orantılı öncelik, arz kısıtları).
- **Kapasite düşüşü:** kuyruktan boşalan akım boğaz kapasitesinin %92'si (Kontorinaki vd. 2017 tipi).
- **Kontroller:** ALINEA rampa ölçümü (aşağıdaki boğazları da izler), MTFC tipi değişken hız sınırı,
  logit tabanlı D-100↔TEM rota bilgilendirme.
- **Halka deneyi:** Bando optimal hız modeli; hayalet sıkışıklık, faz ayrışması ve dalga hızı.

## Dosyalar

```
run.py                  konsol uygulaması
trafik/corridor.py      yol ağı: kavşaklar (lat/lon), kesitler, şerit/hız/kapasite, sınır koşulları
trafik/demand.py        günlük talep profilleri, giriş rampaları, çıkış payları, dönüşler (kalibrasyon burada)
trafik/fundamental.py   temel diyagram, karakteristik hızlar, Rankine–Hugoniot
trafik/ctm.py           ağ üzerinde LWR çözücü, düğüm modeli, kontrol algoritmaları
trafik/analysis.py      boğum tespiti, kuyruk/şok ölçümü
trafik/scenarios.py     çözüm senaryoları
trafik/ring.py          mikroskobik halka deneyi
trafik/osm.py           OpenStreetMap indirme ve kesitlere eşleştirme
trafik/plots.py         harita, uzay–zaman, temel diyagram, senaryo grafikleri
trafik/report.py        Türkçe rapor üretimi
sonuclar/               üretilen grafikler ve RAPOR.md
```

## Sınırlamalar

Şerit sayıları, kapasiteler ve talepler **tahminidir**; mutlak değerlere değil, göreli karşılaştırmalara ve
boğumların konumlarına bakılmalıdır. Kalibrasyon için İBB Açık Veri Portalı'ndaki saatlik trafik yoğunluğu (hız)
verisi ve KGM sayımları `trafik/demand.py` ve `trafik/corridor.py` içine işlenebilir.
