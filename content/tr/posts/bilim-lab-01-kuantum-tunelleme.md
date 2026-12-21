---
title: "Bilim Lab 01 · Kuantum Tünelleme: Bir Elektron Duvarın İçinden Nasıl Geçer?"
date: 2026-12-11T09:00:00+03:00
summary: "Zamana bağlı Schrödinger denklemi tarayıcıda gerçek zamanlı çözülüyor. Engelleri, kuyuları, Coulomb duvarlarını ve kristal örgüleri sürükleyip bırakarak kendi kuantum manzaranı kur. Alfa bozunması, STM, bağlı durumlar ve enerji bantları için ayrı araçlar var; on iki test bağımsız kesin sonuçlarla karşılaştırıyor."
tags: ["Bilim Lab", "Kuantum Mekaniği", "Fizik", "Simülasyon"]
category: "Uygulama"
math: true
lastmod: 2026-12-22T01:30:00+03:00
---

> **Güncelleme (22 Aralık 2026):** Simülasyon baştan genişletildi. Potansiyel artık sürükle-bırak nesnelerden kuruluyor; 15 hazır senaryo, bağlı durum çözücüsü, uzay-zaman şeridi, momentum dağılımı ve beş araç (engel tarayıcı, bağlı durumlar, alfa bozunması, STM ve alan emisyonu, enerji bantları) eklendi. Doğrulama testleri 5'ten 12'ye çıktı.

Klasik bir top, tepeyi aşacak enerjisi yoksa geri döner. Bir elektron ise engelin içinden **tünelleyebilir**. Bu simülasyon, bir boyutlu zamana bağlı Schrödinger denklemini

$$i\hbar\,\frac{\partial \psi}{\partial t} = -\frac{\hbar^2}{2m}\frac{\partial^2\psi}{\partial x^2} + V(x)\,\psi$$

tarayıcıda gerçek zamanlı çözer. Dalga paketinin engele çarpıp ikiye ayrılması, faz renkleriyle birlikte izlenir.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/01/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/01.jpg" alt="Elektron dalga paketi ince bir engelden kısmen yansıyor, kısmen geçiyor" loading="lazy"><figcaption>Tünelleme: paket ikiye ayrılıyor (%72 yansıma, %28 geçme). Siyah nokta aynı enerjideki klasik parçacık.</figcaption></figure>
</div>

### Neler var

- **Kendi kuantum manzaranı kur.** Dikdörtgen engel, kuyu, basamak, Gauss tepe, üçgen engel (alan emisyonu), Coulomb engeli, kristal örgü ve parabol nesneleri sahneye eklenir. Gövdesini sürükleyince yer değiştirir; tutamaçlarla yüksekliği ve genişliği ayarlanır. Ok tuşları, kopyalama, silme ve geri alma da var. İstersen potansiyeli elle de çizebilirsin.
- **Paketi istediğin yere bırak.** "Paketi bırak" kipinde tıkladığın nokta paketin konumu, yüksekliği ise enerjisi olur. Paketi sağdan sola da gönderebilirsin.
- **15 hazır senaryo:** tünelleme, kalın engel, engel üstü yansıma, rezonans diyotu, basamak, uçurumdan kuantum yansıma, Ramsauer kuyusu, yumuşak tepe, alan emisyonu, kristal örgüde Bragg yansıması, alfa bozunması, amonyak çift kuyusu, harmonik osilatör, serbest paket ve boş sahne.
- **Katmanlar:** faz rengi, Re ψ ve Im ψ, klasik yasak bölge, olasılık akımı j(x), bağlı durum düzeyleri ve aynı enerjideki klasik parçacık.
- **Dört grafik:** olasılığın zaman içindeki dağılımı (senaryoya göre R/T, sol/sağ kuyu, kuyuda kalan ya da ⟨x⟩ ve Δx), T(E) eğrisi (tam çözüm ile WKB, doğrusal ya da logaritmik), uzay-zaman şeridi |ψ(x,t)|² ve momentum dağılımı |φ(k)|².
- **Çift kuyu ve bozunma.** Amonyak senaryosunda olasılık iki kuyu arasında sin²(ΔE t/2ħ) yasasıyla gidip gelir; günlük, her tepeyi kuramsal zamanla karşılaştırır. Alfa senaryosu yarı-bağlı bir düzeyden başlar; kuyuda kalan olasılığın üstel azalışına uydurulan ömür canlı gösterilir.
- **Beş araç:**
  - *Engel tarayıcı:* T'nin engel genişliğiyle üstel düşüşü; tam çözüm, WKB ve kalın engel yaklaşımı karşılaştırılır.
  - *Bağlı durumlar:* laboratuvardaki potansiyelin özdurumları, düğüm sayıları ve paketin bu durumlara ayrışımı. Bir düzey ya da iki düzeyin toplamı tek tıkla başlatılır.
  - *Alfa bozunması:* 20 gerçek çekirdek (²³²Th'den ²¹²Po'ya), Gamow modeli ve Geiger–Nuttall grafiği.
  - *STM ve alan emisyonu:* 12 malzemenin iş fonksiyonu, sabit akım ve sabit yükseklik kipinde tarama animasyonu ve Fowler–Nordheim eğrisi.
  - *Enerji bantları:* Kronig–Penney bant yapısı. Örgü tek tıkla laboratuvara gönderilir.
- **Başvuru:** tünelleme ölçekleri tablosu, birimler ve sabitler, 1926'dan 2025 Nobel'ine tarihçe, sık yapılan hatalar.
- **Kuram:** sekiz bölüm, "Simülasyonun içi" ve sekiz soruluk "Kendin dene".
- **Kaydet ve paylaş:** paylaşım kodu, CSV ve PNG indirme, olay günlüğü.

### Model

Denklem bölünmüş adımlı Fourier yöntemiyle çözülür (2048 nokta, Δx ≈ 0,0052 nm, Δt ≈ 0,12 as). Kenarlarda karmaşık soğurucu potansiyel vardır. Durağan geçme olasılığı aynı ızgarada transfer matrisiyle tam hesaplanır. Bağlı durumlar sonlu farklarla bulunur (Sturm dizisi ve ters yineleme). Alfa aracında Gamow integralinin kapalı biçimi kullanılır:

$$G = \frac{\sqrt{2\mu Q}}{\hbar}\, b\left[\arccos\sqrt{R/b} - \sqrt{(R/b)(1-R/b)}\right]$$

### Doğrulama

On iki test, sayfadaki "Testleri tarayıcıda çalıştır" düğmesiyle yeniden çalıştırılabilir:

- toplam olasılık 5×10⁻¹⁴, enerji 10⁻⁶ düzeyinde korunuyor;
- tünelleme: sayısal T %33,24, durağan hesap %33,36 (fark %0,35);
- harmonik osilatör: ilk altı özdeğerde en büyük hata 7×10⁻⁴; sonlu kare kuyu: fark %0,05;
- çift kuyu: πħ/ΔE sonra olasılığın %99,4'ü öbür kuyuda;
- Gamow modeli 16 çift-çift çekirdeğin 24 mertebeye yayılan yarı ömürlerini tek bir ön çarpanla 0,36 mertebe ortalama sapmayla veriyor;
- Kronig–Penney: 12 hücrelik örgüde bant aralığı ortasında T = 9×10⁻⁸, ikinci bantta ortalama 0,84;
- STM üstel yasası: sayısal −d ln T/da, 2κ ile %0,4 içinde aynı.

### Basitleştirmeler

Tek boyut ve tek parçacık söz konusu. Spin, görelilik ve elektron–elektron etkileşimi yok. Engeller ızgara adımının katlarına yuvarlanıyor. STM aracı tek boyutlu bir üstel model kullanıyor ve uç ile yüzeyin elektronik yapısını hesaba katmıyor. Alan emisyonu eğrisi sıfır sıcaklık içindir. Alfa modelinde çekirdek içindeki kuyu derinliği sabit (35 MeV) alınıyor.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
