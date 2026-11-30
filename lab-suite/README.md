# LabSuite — Kuantum Metroloji Laboratuvarı Cihaz Arayüzü

Temiz odadan dilution fridge'e kadar laboratuvardaki **ölçüm, karakterizasyon, büyütme, litografi ve fabrikasyon**
cihazları için tek bir Python (PySide6 + matplotlib) masaüstü uygulaması.

- **67 cihaz, 202 ölçüm/proses arayüzü** (bunların 11 tanesi 2B raster harita; liste aşağıda)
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
   Kalınlık & Yüzey Metrolojisi · İnce Film Büyütme · Litografi · Aşındırma/Proses/Paketleme · Vakum/Temiz Oda/Destek (veya arama kutusu)
2. **Cihaz seçimi** — kategoriye göre cihaz kartları
3. **Ölçüm/proses seçimi** — cihazın ölçümleri + cihaz özeti
4. **Çalışma alanı**
   - **Parametreler**: gruplanmış form, sınır denetimi, her parametrede açıklama (üzerine gelin)
   - **Ölçüm dizisi**: `＋ Ölçüm adımı`, `⟳ Parametre döngüsü` (ör. T = 2, 10, 50, 300 K için R(B) eğri ailesi;
     **4 seviyeye kadar iç içe**: her T için her açıda R(B)),
     `⚙ Ortam ayarla` (sonraki ölçümler için T/B/açı sabitle), `⏱ Bekle`, `✎ Not`; sürükle-bırak sıralama,
     çift tıkla düzenleme, JSON olarak kaydet/yükle
   - **Kayıt yeri**: klasör, numune, operatör, yorum; her koşu otomatik **CSV + JSON** (ölçüm sırasında satır satır yazılır)
   - **Grafik**: X / Y1 / Y2 kanal seçimi, log eksenler, koşuları aç/kapat, PNG/PDF/SVG kaydet;
     raster ölçümlerde **2B ısı haritası** (AFM, MFM, KPFM, c-AFM, konfokal PL, Raman, Kerr, RSM, kutup şekli, SEM/EDX)
   - **Canlı okumalar**, **log**, **otomatik analiz** (ör. Hc/Mr/H_EB, Hall n ve µ, RRR, Kittel fit → M_eff, g, α,
     Q_i/Q_c, Kiessig kalınlığı, Scherrer, Laue kalınlığı, elipsometri fiti, RHEED oranı, Stoney gerilmesi…)
   - Sekmeler: **Fizik & Çalışma İlkesi · Bileşenler · Kullanım Kılavuzu · Sorun Giderme · Sınırlar & Güvenlik · Genel Bakış**
5. **Bilgi Bankası** — tüm cihaz metinlerinde arama (ör. "quench", "Kapitza", "lift-off")
6. **Veri Görüntüleyici** — kayıtlı CSV'leri aç, üst üste çiz, fit et (doğrusal, polinom, Lorentz, Gauss, üstel,
   sönümlü sinüs, histerezis analizi, (anti)simetrizasyon, türev, tepe bulma)

## Cihazlar ve ölçümler

| Cihaz | Kategoriler | Ölçümler / prosesler |
|---|---|---|
| 🪄 **2B Malzeme Transfer İstasyonu** (`transfer_station`) | Aşındırma, Proses & Paketleme | PC/PDMS damga ile toplama ve bırakma (sıcaklık profili) |
| 📍 **4-Nokta Prob (levha direnci)** (`fourpoint`) | Kalınlık & Yüzey Metrolojisi, Ölçüm | Levha direnci çizgi taraması (wafer) |
| 📐 **AFM / MFM (Atomik Kuvvet Mikroskobu)** (`afm`) | Yapısal & Kimyasal Karakterizasyon, Kalınlık & Yüzey Metrolojisi | Topografi çizgi taraması + pürüzlülük; Kantilever rezonans ayarı (tune); Kuvvet–mesafe eğrisi (yaklaşma/geri çekme); MFM (lift modu) faz taraması; Topografi görüntüsü (2B) + faz (2B); KPFM — yüzey potansiyeli / iş fonksiyonu haritası (2B); İletken AFM (c-AFM) — tünel akımı haritası (2B); MFM domen görüntüsü (2B) (2B) |
| 🧪 **ALD — Atomik Katman Biriktirme (termal / plazma)** (`ald`) | İnce Film Büyütme / Biriktirme | ALD döngüleri (QCM kütle adımları); Doyum eğrisi: GPC – öncül darbe süresi; ALD sıcaklık penceresi |
| ✨ **Brillouin Işık Saçılması (BLS) — magnon spektroskopisi** (`bls`) | Optik & Lazer, Ölçüm | BLS spektrumu (magnon Stokes/anti-Stokes) |
| 📏 **Dektak (Bruker DektakXT / Dektak 150)** (`dektak`) | Kalınlık & Yüzey Metrolojisi | Basamak yüksekliği / çukur derinliği (DektakXT); Film gerilmesi (Stoney, wafer eğriliği) (DektakXT) |
| 🪚 **Dicing Saw (wafer kesme)** (`dicing`) | Aşındırma, Proses & Paketleme | Kesim hızı – kenar kırılması (chipping) |
| 🥶 **Dilution Refrigerator (He-3/He-4 seyreltmeli soğutucu)** (`dilution`) | Kriyojenik Sistemler, Ölçüm | Soğuma (cooldown) izleme; Soğutma gücü testi (MXC ısıtıcı); Coulomb blokaj termometrisi (CBT, birincil); Johnson gürültü termometrisi; R(T) — mK süperiletken geçiş; Kuantum Hall (QHR) R(B); Kuantum nokta: Coulomb blokaj salınımları; Shapiro basamakları (Josephson gerilim standardı); Qubit iki-ton spektroskopisi; Rabi salınımı (zaman); T1 enerji relaksasyonu; Ramsey (T2*) saçakları; Hahn eko (T2E); Tek atış okuma doğruluğu (IQ histogramı); Josephson anahtarlama akımı dağılımı (kaçış / MQT); Rezonatör f_r(T) ve Q_i(T) — kinetik endüktans, kuasiparçacıklar |
| 🧬 **ESR / EPR Spektrometresi** (`esr`) | Ölçüm, Yapısal & Kimyasal Karakterizasyon | CW-ESR spektrumu (alan taraması, alan modülasyonu); Güç doyumu (P½ ve T1T2); Darbeli ESR: Hahn eko zayıflaması (T_m) + ESEEM; Darbeli ESR: inversion recovery (T1); g-tensörü: rezonans alanı – kristal açısı |
| ⚡ **Elektron Demeti (E-beam) Buharlaştırıcı** (`ebeam_evap`) | İnce Film Büyütme / Biriktirme | Biriktirme (QCM oran kontrolü, PID) |
| 🎯 **Elektron Demeti Litografisi (EBL)** (`ebl`) | Litografi | Doz testi + yakınlık etkisi (çift-Gauss PSF); Yakınlık etkisi: ızgara enerji profili; Yazım alanı dikiş (stitching) testi |
| 🔪 **FIB-SEM (Odaklanmış İyon Demeti)** (`fib`) | Aşındırma, Proses & Paketleme, Yapısal & Kimyasal Karakterizasyon | Frezeleme derinliği – iyon dozu; TEM lameli inceltme (kademeli kV/akım) |
| 🧲 **Gaussmetre / Mıknatıs Kalibrasyonu** (`gaussmeter`) | Ölçüm, Kalınlık & Yüzey Metrolojisi | Mıknatıs kalibrasyonu: B–I eğrisi (histerezis, doyum); Alan homojenliği (eksen boyunca tarama) |
| 🧤 **Glovebox (inert atmosfer)** (`glovebox`) | Vakum, Temiz Oda & Destek, Aşındırma, Proses & Paketleme | O2 / H2O izleme ve saflaştırma dinamiği |
| 🧲 **Hall Etkisi Ölçüm Sistemi (vdP + Hall, sıcaklıklı)** (`hall_system`) | Ölçüm, Kalınlık & Yüzey Metrolojisi | Hall + van der Pauw sıcaklık taraması n(T), µ(T), ρ(T) |
| 🎈 **He Sızıntı Dedektörü** (`leak_detector`) | Vakum, Temiz Oda & Destek | Püskürtme testi (He sinyali – zaman) |
| 🖊️ **Heidelberg Maskesiz Lazer Yazıcı (MLA150 / DWL 66+)** (`heidelberg`) | Litografi | Doz–odak testi (CD vs doz, Bossung); Yazım süresi tahmini; Gri-ton kalibrasyonu (gri seviye – derinlik) |
| 🧫 **Islak Kimya Tezgâhı (aşındırma, temizlik, lift-off)** (`wet_bench`) | Aşındırma, Proses & Paketleme | Islak aşındırma oranı – sıcaklık (Arrhenius); Lift-off verimi – bekletme süresi |
| 🔋 **Kaynak-Ölçer / Nanovoltmetre (Keithley 2400/2450/6221/2182A)** (`smu`) | Ölçüm | I–V karakteristiği; Delta modu vs DC — termoelektrik ofset iptali |
| 🔍 **Kerr Mikroskobu (domen görüntüleme)** (`kerr_microscope`) | Ölçüm, Optik & Lazer | Yerel (ROI) histerezis döngüsü; Domen duvarı hızı v(H) — creep yasası; Domen görüntüsü (2B fark görüntüsü) (2B) |
| 🫧 **Kritik Nokta Kurutucu (CPD)** (`cpd`) | Vakum, Temiz Oda & Destek, Aşındırma, Proses & Paketleme | CPD döngüsü (P–T yolu, faz kontrolü) |
| 🪡 **Kriyojenik Prob İstasyonu** (`probe_station`) | Ölçüm, Kriyojenik Sistemler | I–V karakteristiği; MOS kapasitans–gerilim (C–V); R(T) — direnç–sıcaklık |
| 🎯 **Lazer Işın Profilleyici + Güç Ölçer** (`beam_profiler`) | Optik & Lazer, Kalınlık & Yüzey Metrolojisi | Bıçak kenarı (knife-edge) ışın boyutu; Işın kalite faktörü M² (odak boyunca kaustik) |
| 🔴 **Lazer Kontrolcüleri (diyot akım sürücüsü + TEC)** (`laser`) | Optik & Lazer, Ölçüm | L–I–V karakteristiği; Sıcaklık ayarı ve mod sıçramaları λ(T); TEC PID adım yanıtı; Güç kararlılığı ve Allan sapması; Pound–Drever–Hall (PDH) hata sinyali; Darbe otokorelasyonu (fs lazer) |
| 〰️ **Lock-in Yükseltici** (`lockin`) | Ölçüm | Frekans tepkisi (Bode) taraması |
| 🧱 **MBE — Moleküler Demet Epitaksisi** (`mbe`) | İnce Film Büyütme / Biriktirme | Efüzyon hücresi akı kalibrasyonu (BEP–T); Büyütme + RHEED salınımları |
| 🧲 **MOKE Magnetometresi** (`moke`) | Ölçüm, Optik & Lazer | MOKE histerezis döngüsü; Açıya bağlı döngü (anizotropi haritası, SW); Zaman çözümlü MOKE (pump–probe); Akım darbesiyle anahtarlama (SOT); Vektör MOKE: m∥(H) ve m⟂(H); Kerr spektroskopisi θK(E), εK(E) |
| 🌀 **Magnetron Sputter (DC/RF, reaktif, co-sputter)** (`sputter`) | İnce Film Büyütme / Biriktirme | Biriktirme (pre-sputter + shutter açık); Oran kalibrasyonu: oran–güç ve I–V eğrisi; Reaktif sputter histerezisi (O₂/N₂ akışı); Plazma tutuşması: Paschen eğrisi; Co-sputter bileşim kalibrasyonu (iki hedef); Çok katmanlı yığın reçetesi (otomatik shutter dizisi) |
| ⚡ **Manyetotransport İstasyonu (PHE, AMR, AHE, Hall, SOT)** (`transport`) | Ölçüm | R(T) — direnç–sıcaklık; R(B) — magnetodirenç ve Hall; Açısal magnetotransport (AMR/PHE/SMR); I–V karakteristiği; Harmonik Hall (SOT etkin alanları); Kapı (gate) taraması — alan etkisi; van der Pauw levha direnci (8 konfigürasyon); Anomal Nernst / spin Seebeck gerilimi V(H); Seebeck katsayısı (ΔT taraması); Tek yönlü spin Hall magnetodirenci (USMR); Gerilim gürültü spektrumu (1/f, Hooge, Johnson) |
| 🖼️ **Maske Hizalayıcı (UV kontakt/yakınlık litografi)** (`mask_aligner`) | Litografi | Kontrast eğrisi (doz testi); Yakınlık baskısı kırınım profili (Fresnel); Çözünürlük – boşluk ilişkisi; Geliştirme süresi testi (çözünme hızı) |
| 🪶 **NanoFrazor (Termal Tarama Probu Litografisi, t-SPL)** (`nanofrazor`) | Litografi | Derinlik–kuvvet kalibrasyonu (PPA); Gri-ton (3B) yazım profili — kapalı döngü |
| 🫧 **O2 Plazma Temizleyici** (`plasma_cleaner`) | Aşındırma, Proses & Paketleme, Vakum, Temiz Oda & Destek | Plazma temizlik: temas açısı ve organik kalıntı – süre; Hidrofobik geri dönüş (plazma sonrası bekleme) |
| 🫁 **Oksidasyon Odası (tünel bariyeri) + Termal Oksidasyon Fırını** (`oxidation`) | İnce Film Büyütme / Biriktirme, Aşındırma, Proses & Paketleme | Tünel bariyeri oksidasyonu: maruziyet (p·t) – kalınlık, RA, Jc; Termal SiO2 büyütme (Deal–Grove, kuru/ıslak) |
| 🔎 **Optik Mikroskop (parlak/karanlık alan, DIC, 2B malzeme)** (`optical_microscope`) | Yapısal & Kimyasal Karakterizasyon, Optik & Lazer | 2B malzeme optik kontrastı C(λ); Kontrast – katman sayısı (kalibrasyon) |
| 🔭 **Optik Profilometre (beyaz ışık interferometresi)** (`optical_profiler`) | Kalınlık & Yüzey Metrolojisi | Beyaz ışık korelogramı (tek piksel z-taraması); Yüzey profili + basamak yüksekliği + pürüzlülük |
| 📺 **Osiloskop + Fonksiyon/Sinyal Jeneratörü** (`oscilloscope`) | Ölçüm | Dalga biçimi yakalama + FFT (fonksiyon jeneratörü kaynaklı) |
| ☁️ **PECVD — Plazma Destekli Kimyasal Buhar Biriktirme** (`pecvd`) | İnce Film Büyütme / Biriktirme, Aşındırma, Proses & Paketleme | Biriktirme (SiO2 / SiNx) |
| 💥 **PLD — Darbeli Lazer Biriktirme** (`pld`) | İnce Film Büyütme / Biriktirme | Biriktirme + RHEED (darbe-darbe); Ablasyon eşiği: derinlik/darbe – akı |
| 🧊 **PPMS (Quantum Design) — ETO, VSM, ACMS, Isı Sığası, Tork** (`ppms`) | Ölçüm, Kriyojenik Sistemler | R(T) — direnç–sıcaklık; R(B) — magnetodirenç ve Hall; Açısal magnetotransport (AMR/PHE/SMR); VSM M–H döngüsü; M(T) — ZFC / FC / Curie–Weiss; AC alınganlık χ'(T), χ''(T); Isı sığası C(T) (relaksasyon); Tork magnetometrisi τ(θ); I–V karakteristiği; Termal transport (TTO): κ(T), S(T), ρ(T), ZT; He-3 opsiyonu: R(T) 0.35–10 K |
| 💨 **Plazma Asher / Descum** (`asher`) | Aşındırma, Proses & Paketleme | Rezist kaldırma (O2 plazma) + OES bitiş noktası |
| 📉 **Profilometre (stilus, genel — KLA Tencor / Alpha-Step)** (`profilometer`) | Kalınlık & Yüzey Metrolojisi | Basamak yüksekliği / çukur derinliği (P-7); Film gerilmesi (Stoney, wafer eğriliği) (P-7) |
| 📶 **RF Spektrum Analizörü** (`spectrum_analyzer`) | Ölçüm | Spektrum: taşıyıcı, harmonikler, faz gürültüsü, gürültü tabanı |
| ⚗️ **RGA (Artık Gaz Analizörü)** (`rga`) | Vakum, Temiz Oda & Destek | Kütle spektrumu (analog tarama) + teşhis |
| 🔥 **RIE / ICP-RIE Plazma Aşındırma (+ O₂ plazma asher)** (`rie`) | Aşındırma, Proses & Paketleme | Aşındırma + lazer interferometrik bitiş noktası; Oran ve seçicilik – RF gücü |
| 🌡️ **RTA / Tavlama Fırını (alan altında tavlama dahil)** (`rta`) | Aşındırma, Proses & Paketleme | Tavlama profili (rampa–bekleme–soğuma) + difüzyon uzunluğu |
| 🌈 **Raman / PL Mikro-Spektroskopi** (`raman`) | Optik & Lazer, Yapısal & Kimyasal Karakterizasyon | Raman spektrumu (Stokes + anti-Stokes); Sıcaklığa bağlı PL: Varshni ve termal söndürme; Raman haritası (grafen: G, 2D, D, Si) (2B); PL haritası (2B, oda sıcaklığı) (2B) |
| 🧴 **Rezist İşleme: HMDS, Pişirme, Geliştirme, Sökme** (`resist_processing`) | Litografi, Aşındırma, Proses & Paketleme | HMDS astarı: temas açısı – süre; Pişirme (soft bake / PEB / hard bake): çözücü ve PAC; Geliştirme (developer seçimi, sıcaklık, derişim); Rezist sökme (remover) — sökücü, sıcaklık, sertleşme |
| 🔬 **SEM / EDX (Taramalı Elektron Mikroskobu)** (`sem`) | Yapısal & Kimyasal Karakterizasyon | EDX spektrumu; Etkileşim hacmi ve kV seçimi; SEM görüntüsü (SE/BSE) + EDX element haritası (2B) |
| 🪙 **SEM Numune Kaplayıcı (sputter coater / karbon kaplayıcı)** (`sem_coater`) | Yapısal & Kimyasal Karakterizasyon, İnce Film Büyütme / Biriktirme | İletken kaplama (Au/Pd, Pt, Cr, C): kalınlık – süre |
| 🌀 **SQUID Magnetometre (MPMS3)** (`mpms`) | Ölçüm, Kriyojenik Sistemler | M–H (DC/VSM modu); M(T) — ZFC / FC / Curie–Weiss; AC alınganlık χ'(T), χ''(T) |
| 🌊 **ST-FMR / Spin Pompalama İstasyonu** (`stfmr`) | Ölçüm | ST-FMR: karışım gerilimi Vmix(H) |
| 🌗 **Spektroskopik Elipsometre** (`ellipsometer`) | Kalınlık & Yüzey Metrolojisi, Optik & Lazer | Spektroskopik Ψ, Δ + otomatik kalınlık fiti; Değişken açılı ölçüm (VASE) Ψ(θ), Δ(θ) |
| 💿 **Spin Kaplayıcı + Hotplate** (`spincoater`) | Litografi | Kalınlık – dönüş hızı eğrisi; Spin profili ve incelme dinamiği (Emslie–Bonner–Peck) |
| 🌡️ **Sıcaklık Kontrolcüsü + Akışlı Kriyostat (LN2/LHe)** (`temp_controller`) | Kriyojenik Sistemler, Ölçüm | Kriyojenik PID adım yanıtı (zone ayarı); Termometre kalibrasyon eğrisi R(T) ve duyarlılık |
| 🔭 **TEM / STEM (geçirimli elektron mikroskobu)** (`tem`) | Yapısal & Kimyasal Karakterizasyon | SAED halka deseni (polikristal kırınım); EELS spektrumu (sıfır kayıp, plazmon, çekirdek kenarı) |
| 💧 **Temas Açısı Goniometresi** (`contact_angle`) | Yapısal & Kimyasal Karakterizasyon, Kalınlık & Yüzey Metrolojisi | Temas açısı (çok sıvılı) → yüzey enerjisi (Owens–Wendt) |
| 🌫️ **Temiz Oda Partikül Sayacı** (`particle_counter`) | Vakum, Temiz Oda & Destek | Kümülatif partikül sayımı – boyut (ISO 14644-1) |
| 🔥 **Termal (Direnç) Buharlaştırıcı** (`thermal_evap`) | İnce Film Büyütme / Biriktirme | Biriktirme (QCM oran kontrolü, PID) |
| 🌈 **UV-Vis-NIR Spektrofotometre ve FTIR** (`uvvis_ftir`) | Optik & Lazer, Yapısal & Kimyasal Karakterizasyon | Geçirgenlik/soğurma spektrumu + Tauc analizi; FTIR soğurma spektrumu |
| 🧭 **VSM — Titreşimli Numune Magnetometresi (oda T + düşük T + fırın)** (`vsm`) | Ölçüm, Kriyojenik Sistemler | M–H histerezis döngüsü; M(T) — ZFC / FC / Curie–Weiss; FORC (birinci dereceden dönüş eğrileri); Açısal remanans (vektör VSM); IRM / DCD remanans eğrileri ve Henkel (ΔM) grafiği |
| 🌀 **Vakum Sistemi: Pompalar ve Vakum Ölçerler** (`vacuum`) | Vakum, Temiz Oda & Destek | Pompalama eğrisi (atmosferden UHV'ye) + ölçer okumaları; Basınç artış testi (rate-of-rise): sızıntı mı gaz çıkışı mı? |
| 📡 **Vektör Ağ Analizörü (VNA) — S-parametre, rezonatör, FMR** (`vna`) | Ölçüm, Kriyojenik Sistemler | S-parametre taraması (iletim hattı / DUT); Süperiletken rezonatör (çentik) — Q_i, Q_c, TLS; VNA-FMR: alan taraması (sabit f); VNA-FMR: Kittel & sönüm taraması (f–H_r, ΔH); Zaman alanı reflektometri (TDR); VNA-FMR: frekans taraması (sabit alan) |
| 🧵 **Wire Bonder (kama/top bağ)** (`wirebonder`) | Aşındırma, Proses & Paketleme | Bağ parametre taraması + çekme (pull) testi |
| ⚛️ **XPS — X-ışını Fotoelektron Spektroskopisi** (`xps`) | Yapısal & Kimyasal Karakterizasyon | XPS spektrumu (genel tarama / yüksek çözünürlük); Derinlik profili (Ar⁺ aşındırma + XPS); Açı çözümlü XPS (ARXPS): üst katman kalınlığı; UPS: iş fonksiyonu ve değerlik bandı |
| 💠 **XRD / XRR Difraktometre** (`xrd`) | Yapısal & Kimyasal Karakterizasyon, Kalınlık & Yüzey Metrolojisi | XRR — X-ışını yansıtıcılığı; XRD θ–2θ (dik/out-of-plane); Salınım eğrisi (ω-tarama, rocking curve); φ-tarama (düzlem içi epitaksi); GIXRD (sabit küçük geliş açısı, 2θ taraması); Ters uzay haritası (RSM, asimetrik yansıma) (2B); Kutup şekli (χ/ψ – φ haritası) (2B) |
| 🧊 **attocube attoDRY2100 (çubuk/insert portları)** (`attodry2100`) | Kriyojenik Sistemler, Ölçüm, Optik & Lazer | [Sistem] Soğuma (cooldown) kaydı; [Transport çubuğu] R(T) — direnç–sıcaklık; [Transport çubuğu] R(B) — magnetodirenç ve Hall; [Transport + atto3DR] Açısal magnetotransport (AMR/PHE/SMR); [Transport çubuğu] I–V karakteristiği; [Konfokal çubuğu] Fotolüminesans spektrumu; [Konfokal çubuğu] Çizgi taraması (PL/yansıma haritası kesiti); [Konfokal çubuğu] Düşük T polar MOKE döngüsü (süperiletken mıknatıs); [AFM/MFM çubuğu] MFM faz çizgi taraması; [Sistem] Piezo pozisyoner adım kalibrasyonu (ANPx/ANPz); [RF çubuğu] FMR alan taraması (düşük T, süperiletken mıknatıs); [RF çubuğu] Süperiletken rezonatör S21 (1.65 K); [Konfokal çubuğu] PL haritası (2B) (2B) |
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
│   │   ├── common.py           # ortak ölçüm fabrikaları (R(T), R(B), açı, I–V, M–H, zaman prosesi, 2B raster)
│   │   ├── maps_2d.py          # 2B haritalar (registry.extend ile mevcut cihazlara eklenir)
│   │   ├── extra_measurements.py  # mevcut cihazlara eklenen ölçümler (ROADMAP C10–C22)
│   │   ├── new_instruments.py  # optik mikroskop, Hall sistemi, UV-Vis/FTIR, FIB, TEM, transfer, ıslak kimya, RGA…
│   │   ├── resist_ox_plasma.py # rezist işleme (HMDS, pişirme, geliştirici, sökücü), oksidasyon odası, O2 plazma temizleyici
│   │   ├── basic_instruments.py # vakum, sıcaklık kontrolcüsü, osiloskop, spektrum analizörü, gaussmetre, temas açısı, ışın profilleyici, SEM kaplayıcı
│   │   └── _template.py        # YENİ CİHAZ ŞABLONU
│   ├── gui/                    # PySide6 arayüzü (sayfalar, çalışma alanı, diyaloglar, tema)
│   └── drivers/                # gerçek donanım şablonları (PyVISA: Keithley, SR830, LakeShore, Kepco…)
├── ROADMAP.md                  # eksiklerin önem sırası ve durumu
└── tests/                      # tüm ölçümler + 1689 sınır-değer varyantı + GUI duman testi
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
bilgileri ve ölçümleri yazın, en altta `register(...)` çağırın. Var olan bir cihaza ölçüm eklemek için
`registry.extend("cihaz_anahtarı", [ölçüm], physics="...")` kullanın (yükleme sırasından bağımsız). Program açılışta otomatik yükler. Ortak ölçümler için
`common.py` fabrikaları (`rt_sweep`, `rh_sweep`, `angle_sweep`, `iv_sweep`, `mh_loop`, `time_process`) hazırdır.

## Gerçek cihazlara bağlama (sonraki aşama)

Ölçüm motoru cihazla yalnızca dört çağrıyla konuşur: `configure(ölçüm, parametreler)`, `set_x(değer)`, `read() → {kanal: değer}`,
`shutdown()`. Simülasyonda bunları `SimulatedDriver` fizik modeliyle doldurur. Gerçek cihaz için aynı dört metodu
PyVISA/seri port/üretici SDK'sı ile dolduran bir sınıf yazıp `DRIVERS["cihaz_anahtarı"] = Sınıf` ile kaydetmek yeterli;
GUI, dizi editörü, kayıt ve grafik hiç değişmez. Örnekler: `labsuite/drivers/transport_hw.py` (6221 + 2182A + LakeShore 336 ile R(T)), `labsuite/drivers/magnet_hw.py` (Kepco + LakeShore 425 + SR830 ile R(B)/MOKE döngüsü).
**Sürücü şablonları henüz gerçek cihazla test edilmemiştir** — kılavuzla doğrulayıp düşük güvenli değerlerle deneyin.

## Testler

```bash
python tests/test_all_measurements.py     # her ölçüm + otomatik analiz
python tests/test_fuzz.py                 # tüm seçenekler ve sınır değerler (1689 varyant)
QT_QPA_PLATFORM=offscreen python tests/gui_smoke.py   # GUI gezinme + ölçüm + ekran görüntüleri
```

## Önemli not

Bilgi metinleri (fizik, kılavuz, sınırlar) genel literatür ve üretici dokümantasyonuna dayalı eğitim/rehber amaçlıdır.
Cihaza özgü kesin değerler (maksimum akım, rampa hızı, güvenlik prosedürleri) için **her zaman** üreticinin kılavuzunu ve
laboratuvarınızın SOP'lerini esas alın.
