# Kartal–Gebze Koridoru: Trafiğin Akışkanlar Mekaniği Simülasyonu

*Bu rapor `python run.py` tarafından otomatik üretilmiştir. Tüm sayılar modelin çıktısıdır; girdi parametreleri tahmini olduğundan mutlak değerler değil, **göreli karşılaştırmalar ve konumlar** esas alınmalıdır.*

## 1. Soru ve yöntem

**Soru:** Trafik gerçekten bir akışkan gibi mi akar? Kartal–Gebze arasında D-100 (E-5), TEM (O-4), sahil yolu ve bunları bağlayan tali yollarda trafiğin sıkıştığı (boğum) ve açıldığı noktalar nerede, bu noktaların parametreleri ne, ve sıkışıklık nasıl giderilebilir?

**Model:** Lighthill–Whitham–Richards (LWR) sıkıştırılabilir akışkan modeli, yol ağı üzerinde:

```
∂ρ/∂t + ∂q/∂x = s(x,t) − e(x,t)      (süreklilik: araç korunumu; s: giriş rampası, e: çıkış rampası)
q = Q(ρ) = min(v_f·ρ, w·(ρ_j − ρ))      (hal denklemi: üçgen temel diyagram)
```

Sayısal çözüm: Godunov sonlu-hacim şeması (Hücre İletim Modeli, Daganzo 1994), Δx ≈ 250 m (902 hücre), Δt = 6 s (CFL koşulu v_f·Δt ≤ Δx). Kavşaklarda Tampère vd. (2011) genel düğüm modeli (FIFO + kapasiteye orantılı öncelik). Kuyruktan boşalmada %8 kapasite düşüşü. Simülasyon 04:30–23:00 (tam gün).

**Yol verisi:** Kavşak koordinatları OpenStreetMap haritasından okunmuş yaklaşık değerlerdir (±300 m); bu çalıştırmada Overpass erişimi yoktu, kesit uzunlukları kuş uçuşu × 1,07 ile hesaplandı. `python run.py harita` komutu Overpass erişimi olan bir ortamda gerçek geometriyi indirir.

![Koridor haritası](harita_zirve_hiz.png)

### Yol ağı ve akışkan parametreleri

Akışkan karşılıkları: v_f serbest akış hızı; Q kapasite (maksimum kütle akısı); ρ_c = Q/v_f kritik yoğunluk; w geriye yayılan dalga hızı (sıkışık daldaki 'ses hızı'); ρ_j tıkanıklık yoğunluğu (sıkıştırılamaz sınır).

| Yol | Kesit | L [km] | Şerit | v_f [km/h] | Q [araç/h] | ρ_c [araç/km/şerit] | w [km/h] | ρ_j [araç/km/şerit] |
|---|---|---|---|---|---|---|---|---|
| D-100 (E-5) | Cevizli → Kartal / Yakacık kavşağı | 2,85 | 5 | 85 | 9.000 | 21,2 | 15,1 | 140 |
| D-100 (E-5) | Kartal / Yakacık kavşağı → Pendik – Kurtköy kavşağı | 5,64 | 4 | 85 | 7.200 | 21,2 | 15,1 | 140 |
| D-100 (E-5) | Pendik – Kurtköy kavşağı → Kaynarca | 2,87 | 4 | 85 | 7.200 | 21,2 | 15,1 | 140 |
| D-100 (E-5) | Kaynarca → Tuzla İçmeler / Aydınlı kavşağı | 4,39 | 4 | 85 | 7.200 | 21,2 | 15,1 | 140 |
| D-100 (E-5) | Tuzla İçmeler / Aydınlı kavşağı → Tuzla Şifa / Tersaneler kavşağı | 2,68 | 3 | 85 | 5.400 | 21,2 | 15,1 | 140 |
| D-100 (E-5) | Tuzla Şifa / Tersaneler kavşağı → Çayırova kavşağı | 4,16 | 3 | 85 | 5.400 | 21,2 | 15,1 | 140 |
| D-100 (E-5) | Çayırova kavşağı → Gebze Fatih / Darıca kavşağı | 2,87 | 3 | 85 | 5.400 | 21,2 | 15,1 | 140 |
| D-100 (E-5) | Gebze Fatih / Darıca kavşağı → Gebze merkez | 2,87 | 3 | 85 | 5.400 | 21,2 | 15,1 | 140 |
| D-100 (E-5) | Gebze merkez → Gebze doğu – TEM/Osmangazi bağlantısı | 3,64 | 3 | 85 | 5.400 | 21,2 | 15,1 | 140 |
| TEM (O-4 Anadolu Otoyolu) | Samandıra kavşağı → Kurtköy / Sabiha Gökçen / KMO kavşağı | 8,32 | 4 | 110 | 7.600 | 17,3 | 15,5 | 140 |
| TEM (O-4 Anadolu Otoyolu) | Kurtköy / Sabiha Gökçen / KMO kavşağı → Orhanlı / Akfırat kavşağı | 7,06 | 3 | 110 | 5.700 | 17,3 | 15,5 | 140 |
| TEM (O-4 Anadolu Otoyolu) | Orhanlı / Akfırat kavşağı → Şekerpınar | 5,18 | 3 | 110 | 5.700 | 17,3 | 15,5 | 140 |
| TEM (O-4 Anadolu Otoyolu) | Şekerpınar → Gebze kavşağı | 5,82 | 4 | 110 | 7.600 | 17,3 | 15,5 | 140 |
| Sahil yolu / Ankara Caddesi | Kartal meydan → Pendik merkez | 4,29 | 2 | 50 | 1.700 | 17,0 | 6,9 | 140 |
| Sahil yolu / Ankara Caddesi | Pendik merkez → Güzelyalı | 6,32 | 2 | 50 | 1.700 | 17,0 | 6,9 | 140 |
| Sahil yolu / Ankara Caddesi | Güzelyalı → Tuzla merkez | 3,65 | 2 | 50 | 1.700 | 17,0 | 6,9 | 140 |
| Yakacık – Samandıra yolu | Kartal / Yakacık kavşağı → Samandıra kavşağı | 8,40 | 2 | 60 | 3.000 | 25,0 | 13,0 | 140 |
| Pendik – Kurtköy (Sabiha Gökçen) bağlantısı | Pendik – Kurtköy kavşağı → Kurtköy / Sabiha Gökçen / KMO kavşağı | 6,46 | 3 | 70 | 5.100 | 24,3 | 14,7 | 140 |
| Tuzla OSB / Aydınlı – Orhanlı yolu | Tuzla İçmeler / Aydınlı kavşağı → Orhanlı / Akfırat kavşağı | 6,38 | 2 | 60 | 3.000 | 25,0 | 13,0 | 140 |
| Çayırova – Şekerpınar bağlantısı | Çayırova kavşağı → Şekerpınar | 5,08 | 2 | 60 | 3.000 | 25,0 | 13,0 | 140 |
| Gebze D-100 – TEM bağlantısı | Gebze doğu – TEM/Osmangazi bağlantısı → Gebze kavşağı | 5,12 | 3 | 70 | 5.100 | 24,3 | 14,7 | 140 |
| Kartal meydan – D-100 bağlantısı | Kartal meydan → Kartal / Yakacık kavşağı | 2,28 | 2 | 60 | 3.000 | 25,0 | 13,0 | 140 |
| Pendik merkez – D-100 bağlantısı | Pendik merkez → Pendik – Kurtköy kavşağı | 2,35 | 2 | 60 | 3.000 | 25,0 | 13,0 | 140 |
| Tuzla merkez – D-100 bağlantısı | Tuzla merkez → Tuzla Şifa / Tersaneler kavşağı | 4,25 | 2 | 60 | 3.000 | 25,0 | 13,0 | 140 |

![Günlük talep profili](talep_profili.png)

## 2. Trafik gerçekten bir akışkan mı?

**Kısa cevap: kısmen evet.** Makroskobik ölçekte (yüzlerce metre, dakikalar) trafik, korunum yasasına uyan **tek boyutlu, sıkıştırılabilir, anizotropik** bir akışkan gibi davranır; ancak klasik bir akışkan değildir.

| Akışkanlar mekaniği | Trafik | Geçerli mi? |
|---|---|---|
| Kütle korunumu (süreklilik) | Araç korunumu | ✅ Kesin (araçlar yok olmaz) |
| Hal denklemi p(ρ) | Temel diyagram q(ρ) | ✅ İstatistiksel olarak (saçılım büyük) |
| Ses hızı / karakteristik | c = dQ/dρ: serbestte +v_f, sıkışıkta −w | ✅ Gözlenen geri dalgalar 15–20 km/h |
| Şok dalgası (Rankine–Hugoniot) | Kuyruk sonu | ✅ Aşağıdaki doğrulamaya bakınız |
| Genleşme (seyrelme) fanı | Kuyruk başı, araçların açılması | ✅ |
| Kısılmış (choked) lüle boğazı | Boğum: akım kapasiteye kilitlenir | ✅ |
| İzotropik basınç | Sürücü yalnız öne bakar | ❌ Anizotropik: bilgi asla araçtan hızlı ileri gitmez |
| Molekül sayısı ~10²³ | Bir kesitte ~10²–10³ araç | ⚠️ Süreklilik varsayımı kaba; dalgalanma büyük |
| Newtonyen viskozite | Tepki süresi, gevşeme (relaxation) | ❌ Kararsızlık → hayalet sıkışıklık |
| Kapasite sabit | Kuyruktan boşalma %5–20 düşük (kapasite düşüşü, histerezis) | ❌ Saf LWR'de yok; modele eklendi |


**Şok dalgası doğrulaması:** Simülasyonda kuyruk sonlarının hızı doğrudan ölçüldü ve şokun iki yanındaki durumlardan Rankine–Hugoniot bağıntısı `s = (q₂ − q₁)/(ρ₂ − ρ₁)` ile hesaplanan değerle karşılaştırıldı. 10 karşılaştırmada ortalama mutlak fark **0,8 km/h** (tablo, Bölüm 3). Yani sıkışıklıkların başlangıç ve bitişleri akışkanlar mekaniğinin şok kuramıyla nicel olarak öngörülebiliyor.

**Hayalet sıkışıklık deneyi (mikroskobik):** Engelsiz 40 araçlık 800 m halkada (Sugiyama vd. 2008 deneyinin benzeri, Bando optimal hız modeli) homojen akış kendiliğinden bozuldu ve sıkışıklık dalgası **-10,3 km/h** hızla geriye yürüdü. Yoğunluk taramasında kararsız bölgede (ρ ≈ 42–95 araç/km) akış iki faza ayrıştı (serbest akış + durmuş kuyruk), tıpkı sıvı–gaz geçişindeki bir arada bulunma çizgisi gibi; bu doğrunun eğimi **-10,2 km/h** ve doğrudan ölçülen dalga hızıyla örtüşüyor. Bu davranış birinci mertebe LWR'de yoktur: trafiğin 'momentum denklemi' Navier–Stokes değil, gecikmeli bir takip davranışıdır.

![Halka deneyi](halka_hayalet_sikisiklik.png)

![Temel diyagram](temel_diyagram.png)

## 3. Boğum (sıkışma) ve açılma noktaları

Etkin boğum = hemen gerisinde kuyruk, hemen önünde serbest akış olan nokta (Daganzo 1997). Akışkan dilinde bu, akımın kapasiteye kilitlendiği **kısılmış boğazdır** (c = dQ/dρ işaret değiştirir). Kuyruğun sonu bir **şok**, boğazın hemen önü (araçların hızlandığı yer) bir **genleşme fanı**, yani 'açılma noktası'dır.

| # | Yol ve yön | Konum (Kartal'dan km) | En yakın kavşak | Neden | Etkin dönem | Maks. kuyruk | Gecikme [araç·sa/gün] | Kapasite → boşalma [araç/h] | Kuyruk sonu hızı (sim / R–H) [km/h] |
|---|---|---|---|---|---|---|---|---|---|
| B1 | D-100 Gebze yönü | 15,8 | Tuzla İçmeler / Aydınlı kavşağı | şerit azalması (4→3) | 17:20–21:49 | 15,8 km (4.937 araç) | 10.166 | 5.022 → 4.621 (−%8,0) | -9,1 / -10,4 |
| B2 | TEM Gebze yönü | 8,3 | Kurtköy / Sabiha Gökçen / KMO kavşağı | şerit azalması (4→3) | 17:21–21:33 | 8,3 km (2.192 araç) | 5.549 | 5.244 → 4.807 (−%8,3) | -7,8 / -8,1 |
| B3 | TEM İstanbul yönü | 20,6 | Şekerpınar | şerit azalması (4→3) | 07:14–12:00 | 5,8 km (1.695 araç) | 5.152 | 5.130 → 4.720 (−%8,0) | -7,3 / -8,4 |
| B4 | D-100 İstanbul yönü | 18,4 | Tuzla Şifa / Tersaneler kavşağı | kavşak katılımı + örgülenme (weaving) | 07:17–12:01 | 13,5 km (2.849 araç) | 4.990 | 5.130 → 4.720 (−%8,0) | -4,8 / -5,0 |
| B5 | D-100 İstanbul yönü | 22,1 | Çayırova kavşağı | katılım (on-ramp) / çıkış rampası etkileşimi | 10:25–11:52 | 9,9 km (1.583 araç) | 1.486 | 5.400 → 4.653 (−%13,8) | -10,2 / -9,7 |

Kuyruk sonu hızı: negatif = kuyruk büyürken geriye yürüyor. *sim*: uzay–zaman diyagramından ölçülen, *R–H*: Rankine–Hugoniot öngörüsü.

![Uzay-zaman hız alanı](uzay_zaman_hiz.png)

### Boğum bazında yorum ve öneri

- **B1 — Tuzla İçmeler / Aydınlı kavşağı, D-100 Gebze yönü** (17:20–21:49): şerit azalması (4→3). Kuyruğa gelen zirve akım 6.725 araç/h, boğaz kapasitesi 5.022 araç/h (talep/kapasite ≈ 1,34); kuyruk 15,8 km'ye kadar uzuyor. Açılma noktası boğazın hemen önü (≈15,8. km). Öneri: Şerit dengesini bozan şerit azalmasını en az 1–1,5 km aşağı akıma taşımak veya ek şerit; kısa vadede boğazın 0,5–1,75 km gerisinde değişken hız sınırı (VSL) ile ana akım kontrolü.
- **B2 — Kurtköy / Sabiha Gökçen / KMO kavşağı, TEM Gebze yönü** (17:21–21:33): şerit azalması (4→3). Kuyruğa gelen zirve akım 6.324 araç/h, boğaz kapasitesi 5.244 araç/h (talep/kapasite ≈ 1,21); kuyruk 8,3 km'ye kadar uzuyor. Açılma noktası boğazın hemen önü (≈8,3. km). Öneri: Şerit dengesini bozan şerit azalmasını en az 1–1,5 km aşağı akıma taşımak veya ek şerit; kısa vadede boğazın 0,5–1,75 km gerisinde değişken hız sınırı (VSL) ile ana akım kontrolü.
- **B3 — Şekerpınar, TEM İstanbul yönü** (07:14–12:00): şerit azalması (4→3). Kuyruğa gelen zirve akım 6.312 araç/h, boğaz kapasitesi 5.130 araç/h (talep/kapasite ≈ 1,23); kuyruk 5,8 km'ye kadar uzuyor. Açılma noktası boğazın hemen önü (≈20,6. km). Öneri: Şerit dengesini bozan şerit azalmasını en az 1–1,5 km aşağı akıma taşımak veya ek şerit; kısa vadede boğazın 0,5–1,75 km gerisinde değişken hız sınırı (VSL) ile ana akım kontrolü.
- **B4 — Tuzla Şifa / Tersaneler kavşağı, D-100 İstanbul yönü** (07:17–12:01): kavşak katılımı + örgülenme (weaving). Kuyruğa gelen zirve akım 4.752 araç/h, boğaz kapasitesi 5.130 araç/h (talep/kapasite ≈ 0,93); kuyruk 13,5 km'ye kadar uzuyor. Açılma noktası boğazın hemen önü (≈18,4. km). Dikkat: gelen akım nominal kapasitenin altında olduğu hâlde kuyruk sürüyor, çünkü kuyruk bir kez oluşunca boğaz 4.720 araç/h ile boşalıyor (kapasite düşüşü). Bu bir **histerezis**: tıkanmayı başlatan ve sürdüren akımlar farklıdır; önlemek, sonradan çözmekten çok daha kolaydır. Öneri: Kollektör–distribütör (C-D) yolu ile giriş/çıkış örgülenmesini ana akımdan ayırmak, katılım şeridini uzatmak; ardışık rampalarda koordineli rampa ölçümü.
- **B5 — Çayırova kavşağı, D-100 İstanbul yönü** (10:25–11:52): katılım (on-ramp) / çıkış rampası etkileşimi. Kuyruğa gelen zirve akım 4.915 araç/h, boğaz kapasitesi 5.400 araç/h (talep/kapasite ≈ 0,91); kuyruk 9,9 km'ye kadar uzuyor. Açılma noktası boğazın hemen önü (≈22,1. km). Dikkat: gelen akım nominal kapasitenin altında olduğu hâlde kuyruk sürüyor, çünkü kuyruk bir kez oluşunca boğaz 4.653 araç/h ile boşalıyor (kapasite düşüşü). Bu bir **histerezis**: tıkanmayı başlatan ve sürdüren akımlar farklıdır; önlemek, sonradan çözmekten çok daha kolaydır. Öneri: Rampa ölçümü (ALINEA) + rampa depolama alanının büyütülmesi; katılım şeridi uzatma.

## 4. Çözüm önerileri: senaryo karşılaştırması

| Senaryo | Açıklama | Toplam gecikme [araç·sa/gün] | Değişim | Ort. hız [km/h] | Ağ dışı/rampa kuyruğu [araç·sa] | En uzun kuyruk [km] |
|---|---|---|---|---|---|---|
| **Mevcut durum** | Bugünkü altyapı ve talep (kalibrasyon tahmini). | 39.301 | 0,0 % | 69,8 | 11.883 | 15,8 |
| **Rampa ölçümü (ALINEA)** | D-100 ve TEM giriş rampalarında yoğunluk geri beslemeli trafik ışığı. | 38.678 | -1,6 % | 70,5 | 12.554 | 15,8 |
| **Değişken hız sınırı (VSL)** | Ana boğumların 0,5–1,75 km yukarısında boğaz yoğunluğuna göre hız sınırı. | 36.465 | -7,2 % | 70,7 | 10.567 | 15,8 |
| **Dinamik rota bilgilendirme** | Sürücülerin %20'si D-100↔TEM arasında anlık gecikme farkına göre yön değiştirir. | 38.486 | -2,1 % | 71,9 | 14.913 | 13,5 |
| **Raylı sisteme kayış (%12)** | Marmaray, M4 Tuzla uzatması, Gebze–Darıca metrosu: zirve talebin %12'si raya. | 16.439 | -58,2 % | 77,8 | 2.160 | 13,5 |
| **Mesai saatlerinin yayılması** | OSB ve kamu mesai başlangıçlarının 06:30–09:30 arasına kaydırılması. | 22.816 | -41,9 % | 74,5 | 3.346 | 14,2 |
| **Ağır taşıt zirve yönetimi** | Zirvede kamyonların KMO'ya/gece saatlerine kaydırılması → etkin kapasite +%5–7. | 23.881 | -39,2 % | 75,2 | 5.347 | 14,5 |
| **Altyapı: boğumlarda +1 şerit / C-D yolu** | D-100 Tuzla İçmeler / Aydınlı–Tuzla Şifa / Tersaneler +1 şerit; TEM Kurtköy / Sabiha Gökçen / KMO–Orhanlı / Akfırat +1 şerit; TEM Orhanlı / Akfırat–Şekerpınar +1 şerit; Tuzla Şifa / Tersaneler kavşağında C-D yolu (örgülenme giderilir). | 14.603 | -62,8 % | 79,7 | 2.574 | 18,8 |
| **Birleşik paket (kontrol + talep)** | ALINEA + VSL + rota bilgilendirme + raylı sistem + mesai yayma (altyapısız). | 7.736 | -80,3 % | 83,3 | 1.429 | 5,3 |

![Senaryolar](senaryolar.png)

### Bulgular

1. **En etkili tekil önlemler** sırasıyla: Altyapı: boğumlarda +1 şerit / C-D yolu (-62,8 %); Raylı sisteme kayış (%12) (-58,2 %); Mesai saatlerinin yayılması (-41,9 %); Ağır taşıt zirve yönetimi (-39,2 %).
2. **Değişken hız sınırı (-7,2 %)**, boğazı kritik yoğunluğun hemen altında tutarak kapasite düşüşünü önlüyor: akışkan diliyle, kısılmış boğazın 'tıkanıp' verimini kaybetmesini engelliyor. Kazanç, kapasite düşüşü oranı (%8) ile sınırlıdır; talep kapasiteyi aştığı sürece kuyruk yine oluşur ama boğazın gerisine taşınır.
3. **Rampa ölçümü (-1,6 %)** bu koridorda tek başına sınırlı etkili: boğumların çoğu rampa akışından değil, şerit azalmalarında ana akımın kendisinden besleniyor ve rampa depolama alanı (~120 araç) kısa sürede doluyor. Birleşim/örgülenme boğumlarında ve depolama artırılırsa etkisi büyür.
4. **Dinamik rota bilgilendirme (-2,1 %)**: kazanç küçük; D-100 ve TEM zirvede çoğunlukla aynı anda ve aynı yönde doygun olduğundan iki paralel boru arasında aktarılabilecek yedek kapasite az, aktarılan araçlar da bağlantı yollarında ve katılım noktalarında yeni örgülenme yaratıyor. Paralel borulu ağda basınç (gecikme) dengelemesi, ancak alternatifte yedek kapasite varken anlamlı kazanç sağlar (ör. sabah TEM İstanbul yönü tıkalıyken D-100'ün Kartal–Pendik kesiti).
5. **Talep tarafı** (raylı sisteme kayış -58,2 %, mesai yayma -41,9 %) en güçlü kaldıraçlardır, çünkü gecikme talebin kapasiteyi aştığı kısma doğrusal değil, **karesel** bağlıdır (kuyrukta biriken araç ∝ fazlalık × süre; gecikme ∝ fazlalık × süre²). Zirveden alınan küçük bir pay kuyruğu orantısız biçimde kısaltır.
6. **Altyapı (-62,8 %)**: boğazı genişletmek o noktadaki kuyruğu çözüyor fakat darboğaz bir sonraki şerit azalmasına **göç ediyor** (en uzun kuyruk sütununa bakınız). Akışkan benzetmesiyle: lüle boğazını büyütmek, kısılmayı bir sonraki daralmaya taşır. Altyapı yatırımı tüm koridorun şerit dengesiyle birlikte düşünülmelidir.
7. **Birleşik paket (altyapısız) -80,3 %**: kontrol + talep önlemleri birlikte, büyük altyapı yatırımının (-62,8 %) kazancını aşıyor; etkiler toplanabilir değildir, çünkü talep düştükçe kontrolün tuttuğu boğaz daha uzun süre serbest kalır.
8. **Önerilen öncelik sırası:** (i) mesai yayma ve OSB servis/raylı sistem teşviki (düşük maliyet, en büyük kaldıraç); (ii) B1–B3 şerit azalmalarında VSL ile ana akım kontrolü ve şerit azalmasının kavşaktan uzaklaştırılması; (iii) zirvede ağır taşıt yönetimi; (iv) bunlardan sonra kalan boğumlar için hedefli ek şerit/C-D yolu, darboğaz göçü kontrol edilerek.

## 5. Sınırlamalar ve kalibrasyon

- Şerit sayıları, kapasiteler ve talepler tahminidir; kalibrasyon katsayısı (1,2), bilinen günlük sıkışıklık örüntüsünü yeniden üretecek şekilde seçildi. Gerçek kalibrasyon için İBB Açık Veri Portalı'ndaki saatlik trafik yoğunluğu (geohash bazlı hız) verisi ve KGM sayımları kullanılmalıdır (`trafik/demand.py`, `trafik/corridor.py`).
- Dönüş oranları sabittir (varış noktası takibi yok); rota seçimi yalnızca bilgilendirme senaryosunda dinamiktir.
- Sinyalize sahil yolu ortalama kapasiteyle (g/C ≈ 0,5) temsil edildi; tek tek kavşak fazları modellenmedi.
- LWR birinci mertebe modeldir: hayalet sıkışıklıkları ve dur-kalk dalgalarını üretmez (Bölüm 2'deki halka deneyi bunun için).
- Koridor dışı (Maltepe–Kozyatağı, İzmit) tıkanıklıkları sınır koşulu olarak sabit kapasite azaltımıyla verildi.

## 6. Temel metrikler (mevcut durum)

- Ağdaki toplam seyahat süresi: 124.312 araç·saat; ağ dışında bekleme (rampa/sınır kuyrukları): 11.883 araç·saat
- Kat edilen yol: 8.676.851 araç·km; serbest akışta gerekecek süre: 96.894 araç·saat
- Toplam gecikme: **39.301 araç·saat/gün**
