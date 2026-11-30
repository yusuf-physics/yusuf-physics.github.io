# LabSuite — Kuantum Metroloji Laboratuvarı Cihaz Arayüzü

Temiz odadan dilution fridge'e kadar laboratuvardaki **ölçüm, karakterizasyon, büyütme, litografi ve fabrikasyon**
cihazları için tek bir Python (PySide6 + matplotlib) masaüstü uygulaması.

- **43 cihaz, 121 ölçüm/proses arayüzü** (liste aşağıda)
- Her cihaz için: **fizik ve çalışma ilkesi**, **bileşenlerin görevleri**, **adım adım kullanım kılavuzu**,
  **sorun giderme** (belirti → neden → çözüm), **sınırlar, güvenlik ve bakım**, kaynaklar
- Şu an **simülasyon modunda** çalışır: veriler gerçek fizik modellerinden üretilir, böylece parametre değiştirdiğinizde
  gerçek deneydeki gibi davranır. Gerçek cihazlara bağlanmak için sürücü katmanı hazırdır (`labsuite/drivers/`).

## Kurulum ve çalıştırma

```bash
cd lab-suite
python -m pip install -r requirements.txt
python run.py            # veya: python -m labsuite
```

Windows'ta Python 3.10+ yeterlidir. Linux'ta Qt için `libegl1 libgl1 libxkbcommon0` sistem paketleri gerekebilir.

## Kullanım akışı

1. **Ne yapmak istiyorsunuz?** — Ölçüm · Kriyojenik · Optik & Lazer · Yapısal/Kimyasal Karakterizasyon ·
   Kalınlık & Yüzey Metrolojisi · İnce Film Büyütme · Litografi · Aşındırma/Proses/Paketleme (veya arama kutusu)
2. **Cihaz seçimi** — kategoriye göre cihaz kartları
3. **Ölçüm/proses seçimi** — cihazın ölçümleri + cihaz özeti
4. **Çalışma alanı**
   - **Parametreler**: gruplanmış form, sınır denetimi, her parametrede açıklama (üzerine gelin)
   - **Ölçüm dizisi**: `＋ Ölçüm adımı`, `⟳ Parametre döngüsü` (ör. T = 2, 10, 50, 300 K için R(B) eğri ailesi),
     `⚙ Ortam ayarla` (sonraki ölçümler için T/B/açı sabitle), `⏱ Bekle`, `✎ Not`; sürükle-bırak sıralama,
     çift tıkla düzenleme, JSON olarak kaydet/yükle
   - **Kayıt yeri**: klasör, numune, operatör, yorum; her koşu otomatik **CSV + JSON** (ölçüm sırasında satır satır yazılır)
   - **Grafik**: X / Y1 / Y2 kanal seçimi, log eksenler, koşuları aç/kapat, PNG/PDF/SVG kaydet
   - **Canlı okumalar**, **log**, **otomatik analiz** (ör. Hc/Mr/H_EB, Hall n ve µ, RRR, Kittel fit → M_eff, g, α,
     Q_i/Q_c, Kiessig kalınlığı, Scherrer, Laue kalınlığı, elipsometri fiti, RHEED oranı, Stoney gerilmesi…)
   - Sekmeler: **Fizik & Çalışma İlkesi · Bileşenler · Kullanım Kılavuzu · Sorun Giderme · Sınırlar & Güvenlik · Genel Bakış**
5. **Bilgi Bankası** — tüm cihaz metinlerinde arama (ör. "quench", "Kapitza", "lift-off")
6. **Veri Görüntüleyici** — kayıtlı CSV'leri aç, üst üste çiz, fit et (doğrusal, polinom, Lorentz, Gauss, üstel,
   sönümlü sinüs, histerezis analizi, (anti)simetrizasyon, türev, tepe bulma)

## Cihazlar ve ölçümler

| Cihaz | Kategoriler | Ölçümler / prosesler |
|---|---|---|
| 📍 **4-Nokta Prob (levha direnci)** (`fourpoint`) | Kalınlık & Yüzey Metrolojisi, Ölçüm | Levha direnci çizgi taraması (wafer) |
| 📐 **AFM / MFM (Atomik Kuvvet Mikroskobu)** (`afm`) | Yapısal & Kimyasal Karakterizasyon, Kalınlık & Yüzey Metrolojisi | Topografi çizgi taraması + pürüzlülük; Kantilever rezonans ayarı (tune); Kuvvet–mesafe eğrisi (yaklaşma/geri çekme); MFM (lift modu) faz taraması |
| 🧪 **ALD — Atomik Katman Biriktirme (termal / plazma)** (`ald`) | İnce Film Büyütme / Biriktirme | ALD döngüleri (QCM kütle adımları); Doyum eğrisi: GPC – öncül darbe süresi; ALD sıcaklık penceresi |
| ✨ **Brillouin Işık Saçılması (BLS) — magnon spektroskopisi** (`bls`) | Optik & Lazer, Ölçüm | BLS spektrumu (magnon Stokes/anti-Stokes) |
| 📏 **Dektak (Bruker DektakXT / Dektak 150)** (`dektak`) | Kalınlık & Yüzey Metrolojisi | Basamak yüksekliği / çukur derinliği (DektakXT); Film gerilmesi (Stoney, wafer eğriliği) (DektakXT) |
| 🪚 **Dicing Saw (wafer kesme)** (`dicing`) | Aşındırma, Proses & Paketleme | Kesim hızı – kenar kırılması (chipping) |
| 🥶 **Dilution Refrigerator (He-3/He-4 seyreltmeli soğutucu)** (`dilution`) | Kriyojenik Sistemler, Ölçüm | Soğuma (cooldown) izleme; Soğutma gücü testi (MXC ısıtıcı); Coulomb blokaj termometrisi (CBT, birincil); Johnson gürültü termometrisi; R(T) — mK süperiletken geçiş; Kuantum Hall (QHR) R(B); Kuantum nokta: Coulomb blokaj salınımları; Shapiro basamakları (Josephson gerilim standardı); Qubit iki-ton spektroskopisi; Rabi salınımı (zaman); T1 enerji relaksasyonu; Ramsey (T2*) saçakları |
| 🧬 **ESR / EPR Spektrometresi** (`esr`) | Ölçüm, Yapısal & Kimyasal Karakterizasyon | CW-ESR spektrumu (alan taraması, alan modülasyonu); Güç doyumu (P½ ve T1T2) |
| ⚡ **Elektron Demeti (E-beam) Buharlaştırıcı** (`ebeam_evap`) | İnce Film Büyütme / Biriktirme | Biriktirme (QCM oran kontrolü, PID) |
| 🎯 **Elektron Demeti Litografisi (EBL)** (`ebl`) | Litografi | Doz testi + yakınlık etkisi (çift-Gauss PSF); Yakınlık etkisi: ızgara enerji profili |
| 🖊️ **Heidelberg Maskesiz Lazer Yazıcı (MLA150 / DWL 66+)** (`heidelberg`) | Litografi | Doz–odak testi (CD vs doz, Bossung); Yazım süresi tahmini |
| 🔋 **Kaynak-Ölçer / Nanovoltmetre (Keithley 2400/2450/6221/2182A)** (`smu`) | Ölçüm | I–V karakteristiği; Delta modu vs DC — termoelektrik ofset iptali |
| 🔍 **Kerr Mikroskobu (domen görüntüleme)** (`kerr_microscope`) | Ölçüm, Optik & Lazer | Yerel (ROI) histerezis döngüsü; Domen duvarı hızı v(H) — creep yasası |
| 🪡 **Kriyojenik Prob İstasyonu** (`probe_station`) | Ölçüm, Kriyojenik Sistemler | I–V karakteristiği; MOS kapasitans–gerilim (C–V); R(T) — direnç–sıcaklık |
| 🔴 **Lazer Kontrolcüleri (diyot akım sürücüsü + TEC)** (`laser`) | Optik & Lazer, Ölçüm | L–I–V karakteristiği; Sıcaklık ayarı ve mod sıçramaları λ(T); TEC PID adım yanıtı; Güç kararlılığı ve Allan sapması |
| 〰️ **Lock-in Yükseltici** (`lockin`) | Ölçüm | Frekans tepkisi (Bode) taraması |
| 🧱 **MBE — Moleküler Demet Epitaksisi** (`mbe`) | İnce Film Büyütme / Biriktirme | Efüzyon hücresi akı kalibrasyonu (BEP–T); Büyütme + RHEED salınımları |
| 🧲 **MOKE Magnetometresi** (`moke`) | Ölçüm, Optik & Lazer | MOKE histerezis döngüsü; Açıya bağlı döngü (anizotropi haritası, SW); Zaman çözümlü MOKE (pump–probe); Akım darbesiyle anahtarlama (SOT) |
| 🌀 **Magnetron Sputter (DC/RF, reaktif, co-sputter)** (`sputter`) | İnce Film Büyütme / Biriktirme | Biriktirme (pre-sputter + shutter açık); Oran kalibrasyonu: oran–güç ve I–V eğrisi; Reaktif sputter histerezisi (O₂/N₂ akışı); Plazma tutuşması: Paschen eğrisi |
| ⚡ **Manyetotransport İstasyonu (PHE, AMR, AHE, Hall, SOT)** (`transport`) | Ölçüm | R(T) — direnç–sıcaklık; R(B) — magnetodirenç ve Hall; Açısal magnetotransport (AMR/PHE/SMR); I–V karakteristiği; Harmonik Hall (SOT etkin alanları); Kapı (gate) taraması — alan etkisi |
| 🖼️ **Maske Hizalayıcı (UV kontakt/yakınlık litografi)** (`mask_aligner`) | Litografi | Kontrast eğrisi (doz testi); Yakınlık baskısı kırınım profili (Fresnel); Çözünürlük – boşluk ilişkisi |
| 🪶 **NanoFrazor (Termal Tarama Probu Litografisi, t-SPL)** (`nanofrazor`) | Litografi | Derinlik–kuvvet kalibrasyonu (PPA); Gri-ton (3B) yazım profili — kapalı döngü |
| 🔭 **Optik Profilometre (beyaz ışık interferometresi)** (`optical_profiler`) | Kalınlık & Yüzey Metrolojisi | Beyaz ışık korelogramı (tek piksel z-taraması); Yüzey profili + basamak yüksekliği + pürüzlülük |
| ☁️ **PECVD — Plazma Destekli Kimyasal Buhar Biriktirme** (`pecvd`) | İnce Film Büyütme / Biriktirme, Aşındırma, Proses & Paketleme | Biriktirme (SiO2 / SiNx) |
| 💥 **PLD — Darbeli Lazer Biriktirme** (`pld`) | İnce Film Büyütme / Biriktirme | Biriktirme + RHEED (darbe-darbe); Ablasyon eşiği: derinlik/darbe – akı |
| 🧊 **PPMS (Quantum Design) — ETO, VSM, ACMS, Isı Sığası, Tork** (`ppms`) | Ölçüm, Kriyojenik Sistemler | R(T) — direnç–sıcaklık; R(B) — magnetodirenç ve Hall; Açısal magnetotransport (AMR/PHE/SMR); VSM M–H döngüsü; M(T) — ZFC / FC / Curie–Weiss; AC alınganlık χ'(T), χ''(T); Isı sığası C(T) (relaksasyon); Tork magnetometrisi τ(θ); I–V karakteristiği |
| 📉 **Profilometre (stilus, genel — KLA Tencor / Alpha-Step)** (`profilometer`) | Kalınlık & Yüzey Metrolojisi | Basamak yüksekliği / çukur derinliği (P-7); Film gerilmesi (Stoney, wafer eğriliği) (P-7) |
| 🔥 **RIE / ICP-RIE Plazma Aşındırma (+ O₂ plazma asher)** (`rie`) | Aşındırma, Proses & Paketleme | Aşındırma + lazer interferometrik bitiş noktası; Oran ve seçicilik – RF gücü |
| 🌡️ **RTA / Tavlama Fırını (alan altında tavlama dahil)** (`rta`) | Aşındırma, Proses & Paketleme | Tavlama profili (rampa–bekleme–soğuma) + difüzyon uzunluğu |
| 🌈 **Raman / PL Mikro-Spektroskopi** (`raman`) | Optik & Lazer, Yapısal & Kimyasal Karakterizasyon | Raman spektrumu (Stokes + anti-Stokes); Sıcaklığa bağlı PL: Varshni ve termal söndürme |
| 🔬 **SEM / EDX (Taramalı Elektron Mikroskobu)** (`sem`) | Yapısal & Kimyasal Karakterizasyon | EDX spektrumu; Etkileşim hacmi ve kV seçimi |
| 🌀 **SQUID Magnetometre (MPMS3)** (`mpms`) | Ölçüm, Kriyojenik Sistemler | M–H (DC/VSM modu); M(T) — ZFC / FC / Curie–Weiss; AC alınganlık χ'(T), χ''(T) |
| 🌊 **ST-FMR / Spin Pompalama İstasyonu** (`stfmr`) | Ölçüm | ST-FMR: karışım gerilimi Vmix(H) |
| 🌗 **Spektroskopik Elipsometre** (`ellipsometer`) | Kalınlık & Yüzey Metrolojisi, Optik & Lazer | Spektroskopik Ψ, Δ + otomatik kalınlık fiti; Değişken açılı ölçüm (VASE) Ψ(θ), Δ(θ) |
| 💿 **Spin Kaplayıcı + Hotplate** (`spincoater`) | Litografi | Kalınlık – dönüş hızı eğrisi; Spin profili ve incelme dinamiği (Emslie–Bonner–Peck) |
| 🔥 **Termal (Direnç) Buharlaştırıcı** (`thermal_evap`) | İnce Film Büyütme / Biriktirme | Biriktirme (QCM oran kontrolü, PID) |
| 🧭 **VSM — Titreşimli Numune Magnetometresi (oda T + düşük T + fırın)** (`vsm`) | Ölçüm, Kriyojenik Sistemler | M–H histerezis döngüsü; M(T) — ZFC / FC / Curie–Weiss; FORC (birinci dereceden dönüş eğrileri); Açısal remanans (vektör VSM) |
| 📡 **Vektör Ağ Analizörü (VNA) — S-parametre, rezonatör, FMR** (`vna`) | Ölçüm, Kriyojenik Sistemler | S-parametre taraması (iletim hattı / DUT); Süperiletken rezonatör (çentik) — Q_i, Q_c, TLS; VNA-FMR: alan taraması (sabit f); VNA-FMR: Kittel & sönüm taraması (f–H_r, ΔH) |
| 🧵 **Wire Bonder (kama/top bağ)** (`wirebonder`) | Aşındırma, Proses & Paketleme | Bağ parametre taraması + çekme (pull) testi |
| ⚛️ **XPS — X-ışını Fotoelektron Spektroskopisi** (`xps`) | Yapısal & Kimyasal Karakterizasyon | XPS spektrumu (genel tarama / yüksek çözünürlük) |
| 💠 **XRD / XRR Difraktometre** (`xrd`) | Yapısal & Kimyasal Karakterizasyon, Kalınlık & Yüzey Metrolojisi | XRR — X-ışını yansıtıcılığı; XRD θ–2θ (dik/out-of-plane); Salınım eğrisi (ω-tarama, rocking curve); φ-tarama (düzlem içi epitaksi) |
| 🧊 **attocube attoDRY2100 (çubuk/insert portları)** (`attodry2100`) | Kriyojenik Sistemler, Ölçüm, Optik & Lazer | [Sistem] Soğuma (cooldown) kaydı; [Transport çubuğu] R(T) — direnç–sıcaklık; [Transport çubuğu] R(B) — magnetodirenç ve Hall; [Transport + atto3DR] Açısal magnetotransport (AMR/PHE/SMR); [Transport çubuğu] I–V karakteristiği; [Konfokal çubuğu] Fotolüminesans spektrumu; [Konfokal çubuğu] Çizgi taraması (PL/yansıma haritası kesiti); [Konfokal çubuğu] Düşük T polar MOKE döngüsü (süperiletken mıknatıs); [AFM/MFM çubuğu] MFM faz çizgi taraması; [Sistem] Piezo pozisyoner adım kalibrasyonu (ANPx/ANPz) |
| 🧨 **İyon Demeti Aşındırma (IBE / ion mill) + SIMS** (`ibe`) | Aşındırma, Proses & Paketleme | İyon demeti aşındırma + SIMS bitiş noktası |

## Fizik modelleri (simülasyonun kalbi — `labsuite/core/physics.py`)

Preisach histerezisi (minör döngü ve FORC hafızasıyla) · Stoner–Wohlfarth (yerel enerji minimumu takibi) · Bloch–Grüneisen ·
Kondo · süperiletken geçiş, RSJ ve Shapiro basamakları (Bessel) · Hikami–Larkin–Nagaoka (WAL) · Lifshitz–Kosevich (SdH) ·
kuantum Hall platoları (R_K = h/e²) · Coulomb blokaj termometresi (V½ = 5.439·N·k_BT/e) · Johnson gürültüsü · dilution
soğutma gücü (84·ṅ·T²) · Debye ısı sığası · Kittel/Gilbert FMR · çentik rezonatör S21 + TLS · ESR türev Lorentz + aşırı ince yapı ·
Parratt + Névot–Croce (XRR) · Laue girişim fonksiyonu (XRD) · Shirley arka planlı XPS · Kramers frenleme + Fano çözünürlüklü EDX ·
Airy/Fresnel elipsometri (Cauchy) · beyaz ışık korelogramı · Fresnel kırınımı (yakınlık litografisi) · çift-Gauss PSF yakınlık etkisi (EBL) ·
Emslie–Bonner–Peck spin kaplama · magnetron I–V ve Sigmund verimi · Berg reaktif sputter histerezisi · Paschen yasası ·
Clausius–Clapeyron/Knudsen (MBE) · RHEED salınımları · Sauerbrey (QCM) + PID · ALD doyumu ve penceresi · lazer interferometrik
bitiş noktası · Yamamura açı bağımlılığı · Varshni · Raman Stokes/anti-Stokes termometrisi · Damon–Eshbach magnonları ·
lazer diyot L–I–V (T0), mod sıçramaları, TEC PID, Allan sapması · Hertz/DMT kuvvet eğrileri · Stoney gerilmesi.

## Proje yapısı

```
lab-suite/
├── run.py                      # GUI başlatıcı
├── requirements.txt
├── labsuite/
│   ├── app.py                  # QApplication, tema
│   ├── cli.py                  # komut satırı (GUI'siz ölçüm/simülasyon)
│   ├── core/
│   │   ├── model.py            # P (parametre), Ch (kanal), Measurement, Instrument, CATEGORIES
│   │   ├── registry.py         # instruments/ klasörünü otomatik yükler
│   │   ├── engine.py           # ölçüm dizisi motoru (Step: measure/loop/set/wait/note)
│   │   ├── driver.py           # Driver arayüzü + SimulatedDriver + DRIVERS kaydı
│   │   ├── storage.py          # CSV + JSON yazımı / okuması
│   │   └── physics.py          # fizik modelleri
│   ├── instruments/            # her dosya birkaç cihaz tanımlar (bilgi metinleri + ölçümler)
│   │   ├── common.py           # ortak ölçüm fabrikaları (R(T), R(B), açı, I–V, M–H, zaman prosesi)
│   │   └── _template.py        # YENİ CİHAZ ŞABLONU
│   ├── gui/                    # PySide6 arayüzü (sayfalar, çalışma alanı, diyaloglar, tema)
│   └── drivers/                # gerçek donanım şablonları (PyVISA: Keithley, SR830, LakeShore, Kepco…)
└── tests/                      # tüm ölçümler + 1262 sınır-değer varyantı + GUI duman testi
```

## Komut satırı

```bash
python -m labsuite.cli list                                   # cihaz ve ölçümler
python -m labsuite.cli info dilution --section physics         # cihaz metni
python -m labsuite.cli run moke loop --set Hmax=800 Hc=45 --out veriler/
python -m labsuite.cli run ppms rh --loop T=2,10,50,300 --out veriler/
python -m labsuite.cli run-seq dizi.json --out veriler/        # GUI'de kaydedilen dizi
```

## Yeni cihaz ekleme

`labsuite/instruments/_template.py` dosyasını kopyalayın (adının başındaki `_` olmadan), `Instrument(...)` içine
bilgileri ve ölçümleri yazın, en altta `register(...)` çağırın. Program açılışta otomatik yükler. Ortak ölçümler için
`common.py` fabrikaları (`rt_sweep`, `rh_sweep`, `angle_sweep`, `iv_sweep`, `mh_loop`, `time_process`) hazırdır.

## Gerçek cihazlara bağlama (sonraki aşama)

Ölçüm motoru cihazla yalnızca dört çağrıyla konuşur: `configure(ölçüm, parametreler)`, `set_x(değer)`, `read() → {kanal: değer}`,
`shutdown()`. Simülasyonda bunları `SimulatedDriver` fizik modeliyle doldurur. Gerçek cihaz için aynı dört metodu
PyVISA/seri port/üretici SDK'sı ile dolduran bir sınıf yazıp `DRIVERS["cihaz_anahtarı"] = Sınıf` ile kaydetmek yeterli;
GUI, dizi editörü, kayıt ve grafik hiç değişmez. Örnek: `labsuite/drivers/transport_hw.py` (6221 + 2182A + LakeShore 336 ile R(T)).
**Sürücü şablonları henüz gerçek cihazla test edilmemiştir** — kılavuzla doğrulayıp düşük güvenli değerlerle deneyin.

## Testler

```bash
python tests/test_all_measurements.py     # her ölçüm + otomatik analiz
python tests/test_fuzz.py                 # tüm seçenekler ve sınır değerler (1262 varyant)
QT_QPA_PLATFORM=offscreen python tests/gui_smoke.py   # GUI gezinme + ölçüm + ekran görüntüleri
```

## Önemli not

Bilgi metinleri (fizik, kılavuz, sınırlar) genel literatür ve üretici dokümantasyonuna dayalı eğitim/rehber amaçlıdır.
Cihaza özgü kesin değerler (maksimum akım, rampa hızı, güvenlik prosedürleri) için **her zaman** üreticinin kılavuzunu ve
laboratuvarınızın SOP'lerini esas alın.
