---
title: "LabSuite: Kuantum Metroloji Laboratuvarı için Cihaz Arayüzü"
date: 2026-11-30
summary: "Temiz odadan dilution refrigerator'a kadar 67 cihaz ve 202 ölçüm/proses için Python ile yazılmış, fizik modelleriyle çalışan açık kaynak kontrol ve bilgi arayüzü."
tags: ["Yazılım", "Deneysel Fizik", "Spintronik", "Kuantum Metroloji"]
category: "Proje"
---

Çalıştığım laboratuvarda ölçüm, karakterizasyon, büyütme, litografi ve fabrikasyon cihazlarının her biri ayrı bir yazılım ve ayrı bir alışkanlık gerektiriyor. **LabSuite**, bu cihazların hepsini tek bir arayüzde toplamak için yazdığım açık kaynak bir Python (PySide6 + matplotlib) masaüstü uygulaması. Şu an **simülasyon modunda** çalışıyor: veriler gerçek fizik modellerinden üretiliyor, böylece parametreleri değiştirdiğinizde eğriler gerçek deneydeki gibi davranıyor. Gerçek cihazlara bağlanmak için sürücü katmanı hazır.

<figure>
  <img src="/labsuite/home.webp" alt="LabSuite ana sayfası: Ne yapmak istiyorsunuz?" loading="lazy">
  <figcaption>Açılış: "Ne yapmak istiyorsunuz?" — kategori → cihaz → ölçüm → çalışma alanı.</figcaption>
</figure>

### Kapsam

- **67 cihaz, 202 ölçüm/proses arayüzü** (11'i 2B raster harita)
- **Ölçüm:** MOKE (zaman çözümlü, SOT dahil), manyetotransport (Hall, AMR, PHE, AHE, SMR, USMR, harmonik Hall, termal transport, gürültü), PPMS, VSM, SQUID, VNA, ESR, ST-FMR
- **Kriyojenik:** dilution refrigerator (kuantum Hall, Shapiro basamakları, Coulomb blokaj termometrisi, qubit Rabi/T1/Ramsey/eko), attoDRY2100 (farklı çubuk portları), akışlı kriyostat
- **Karakterizasyon:** XRD/XRR/RSM, XPS/UPS, SEM/EDX, TEM, FIB, AFM/KPFM/MFM, Raman/PL, UV-Vis/FTIR, elipsometri, profilometreler
- **Büyütme ve litografi:** sputter, MBE, PLD, e-beam/termal buharlaştırma, ALD, PECVD, oksidasyon odası; spin kaplama, rezist işleme (geliştirici/sökücü), mask aligner, Heidelberg, EBL, NanoFrazor
- **Fabrikasyon ve destek:** RIE/ICP, iyon aşındırma + SIMS, RTA, wire bonder, plazma temizleyici, vakum sistemi, RGA, He sızıntı dedektörü, glovebox, partikül sayacı

### Çalışma alanı

Her ölçüm için parametre formu (sınır denetimli), **ölçüm dizisi** (ölçüm adımı, iç içe parametre döngüleri, ortam ayarı, bekleme), kayıt yeri (her koşu CSV + JSON), canlı grafik ve **otomatik analiz** var.

<figure>
  <img src="/labsuite/moke.webp" alt="MOKE histerezis ölçümü" loading="lazy">
  <figcaption>MOKE: koersivite döngüsüyle eğri ailesi; analiz Hc, Mr/Ms ve exchange bias'ı otomatik hesaplıyor.</figcaption>
</figure>

<div class="shot-grid">
  <figure><img src="/labsuite/nested.webp" alt="İç içe döngü" loading="lazy"><figcaption>PPMS: her sıcaklıkta her açı için R(B)</figcaption></figure>
  <figure><img src="/labsuite/afm.webp" alt="AFM haritası" loading="lazy"><figcaption>AFM topografi haritası</figcaption></figure>
  <figure><img src="/labsuite/rsm.webp" alt="XRD RSM" loading="lazy"><figcaption>XRD ters uzay haritası: gerinim gevşemesi</figcaption></figure>
  <figure><img src="/labsuite/rabi.webp" alt="Rabi" loading="lazy"><figcaption>Dilution fridge: qubit Rabi salınımı</figcaption></figure>
  <figure><img src="/labsuite/raman.webp" alt="Raman haritası" loading="lazy"><figcaption>Grafen Raman haritası: katman sayısı</figcaption></figure>
  <figure><img src="/labsuite/develop.webp" alt="Geliştirme" loading="lazy"><figcaption>Rezist geliştirme: temizleme süresi</figcaption></figure>
</div>

### Fizik modelleri

Simülasyon "rastgele eğri" üretmiyor; her cihaz kendi fiziğiyle çalışıyor ve analizler modelin girdilerini geri buluyor. Kullanılan modellerden bazıları:

| Alan | Modeller |
|---|---|
| Manyetizma | Preisach histerezisi (minör döngü, FORC), Stoner–Wohlfarth, Kittel + Gilbert sönümü, LLG presesyonu |
| Transport | Bloch–Grüneisen, Kondo, HLN zayıf antilokalizasyon, Lifshitz–Kosevich, kuantum Hall, RSJ ve Shapiro basamakları |
| Kriyojenik / kuantum | Seyreltmeli soğutma gücü 84·ṅ·T², Coulomb blokaj termometrisi, Josephson kaçışı/MQT, transmon dinamiği |
| X-ışını ve optik | Parratt + Névot–Croce (XRR), Laue fonksiyonu, Fresnel/Airy elipsometri, transfer matrisi optik kontrast |
| Proses | Sigmund verimi, Berg reaktif sputter histerezisi, Deal–Grove, Cabrera–Mott, Mack çözünme modeli, çift-Gauss EBL yakınlık etkisi |

### Bilgi bankası

Her cihaz için **çalışma ilkesi ve fizik**, **bileşenlerin görevleri**, **adım adım kullanım kılavuzu**, **sorun giderme** (belirti → neden → çözüm) ve **sınırlar/güvenlik** sekmeleri var; tümü aranabilir.

<div class="shot-grid">
  <figure><img src="/labsuite/physics.webp" alt="Fizik sekmesi" loading="lazy"><figcaption>Fizik ve çalışma ilkesi sekmesi</figcaption></figure>
  <figure><img src="/labsuite/knowledge.webp" alt="Bilgi bankası" loading="lazy"><figcaption>Tüm cihazlarda arama yapılabilen bilgi bankası</figcaption></figure>
  <figure><img src="/labsuite/viewer.webp" alt="Veri görüntüleyici" loading="lazy"><figcaption>Kayıtlı verileri açma ve fit</figcaption></figure>
  <figure><img src="/labsuite/measurements.webp" alt="Ölçüm seçimi" loading="lazy"><figcaption>Cihaz başına ölçüm seçimi</figcaption></figure>
</div>

### Kurulum

Masaüstü uygulamasıdır (Windows, macOS, Linux; Python 3.10+):

```bash
git clone https://github.com/yusuf-physics/yusuf-physics.github.io
cd yusuf-physics.github.io/lab-suite
pip install -r requirements.txt
python run.py
```

Komut satırından da çalışır: `python -m labsuite.cli list`, `python -m labsuite.cli run ppms rh --loop T=2,10,50,300`.

### Gerçek cihazlara bağlantı

Ölçüm motoru cihazla yalnızca dört çağrıyla konuşuyor (`configure`, `set_x`, `read`, `shutdown`). Bir cihazı bağlamak için bu dört metodu PyVISA ile dolduran bir sürücü yazmak yeterli; arayüz, dizi editörü, kayıt ve grafik değişmiyor. Keithley 2400/6221/2182A, SR830/SR860, Lake Shore 336/425 ve Kepco için şablonlar hazır, ancak **henüz gerçek cihazlarla doğrulanmadı**.

> Bilgi metinleri literatür ve üretici dokümantasyonuna dayalı rehber niteliğindedir; cihaza özgü kesin sınırlar ve güvenlik prosedürleri için her zaman üreticinin kılavuzu ve laboratuvarın kendi prosedürleri esas alınmalıdır.

Kaynak kod ve ayrıntılı belgeler: [github.com/yusuf-physics/yusuf-physics.github.io/tree/main/lab-suite](https://github.com/yusuf-physics/yusuf-physics.github.io/tree/main/lab-suite)
