---
title: "Bilim Lab 35 · Hava Cepheleri ve Kasırgalar: Bir Siklon İstasyonun Üstünden Geçerken"
date: 2026-12-21T01:10:00+03:00
summary: "Sıcak ve soğuk cephenin dikey kesitinde bulut ailesini, yağışı ve donma seviyesini izle; bir istasyonun barometresi, termometresi ve rüzgâr gülü cephe geçerken neler kaydediyor gör. Sonra yukarıdan bir kasırgaya bak: Holland rüzgâr profili, Saffir–Simpson kategorisi ve deniz sıcaklığının koyduğu sınır."
tags: ["Bilim Lab", "Meteoroloji", "Cephe", "Kasırga", "Simülasyon"]
category: "Uygulama"
math: true
---

Hava, farklı sıcaklıktaki hava kütleleri karşılaştığında değişir. Sıcak hava soğuk havanın üstüne eğik bir yüzey boyunca tırmanır, soğur, bulut ve yağış yapar. Bir istasyon bunu barometrenin düşmesi, rüzgârın dönmesi ve sıcaklığın sıçraması olarak kaydeder. Sıcak denizin üstünde ise hava kendi kendini besleyen bir girdaba, bir tropik siklona dönüşebilir. Bu simülasyonda iki görünüm var: batıdan doğuya 2000 km'lik bir cephe kesiti ve yukarıdan bakılan bir kasırga.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/35/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/35.jpg" alt="Orta enlem siklonunun dikey kesiti: solda mavi soğuk hava kaması, ortada turuncu sıcak sektör, sağda yeşilimsi serin hava; soğuk cephede kümülonimbus kulesi, sıcak cephenin üstünde nimbostratus ve altostratus; altta yer basıncı eğrisi sıcak sektörde en düşük; sağ panelde istasyonda hafif yağmur ve güneybatı rüzgârı" loading="lazy"><figcaption>Sıcak cephe istasyonun üstünden yeni geçti: rüzgâr güneydoğudan güneybatıya döndü, sıcaklık 10 °C'den 14 °C'ye çıktı, basınç sıcak sektörde en düşük değerinde. Üç saat kadar sonra soğuk cephe ve kümülonimbus gelecek</figcaption></figure>
</div>

### Neler var

- **Cephe kesiti:** üç hava kütlesi (önde serin hava, sıcak sektör, arkada soğuk hava), eğik cephe yüzeyleri, oklüzyon; sirrus, sirrostratus, altostratus, nimbostratus, kümülonimbus ve kümülüs bulutları; yağmur ya da kar; 0 °C düzeyi; kesitin altında yer basıncı.
- **İstasyon:** kesite tıklayarak taşınır; sıcaklık, çiğ noktası, basınç, yağış, rüzgâr yönü ve bulut tabanı kaydı.
- **Sekiz ayar:** üç kütlenin yer sıcaklığı, sıcak sektörün nemi, iki cephenin eğimi ve hızı.
- **Tropik siklon:** yukarıdan bakış; rüzgâr şiddetine göre Saffir–Simpson renkleri, izobarlar, göz ve göz duvarı, sarmal yağış bantları ve rüzgârla taşınan hava parçacıkları; kuzey ve güney yarıküre.
- **Beş ayar:** merkez basıncı, en büyük rüzgâr yarıçapı, Holland B parametresi, enlem, deniz yüzeyi sıcaklığı.
- **Grafikler:** istasyonda sıcaklık ve çiğ noktası, basınç ve yağış, rüzgâr yönü; siklonda uzaklığa göre rüzgâr ve basınç, deniz sıcaklığına göre en büyük olası şiddet.
- Sekiz hazır senaryo (aralarında kış fırtınası, oklüzyon, kategori 5 kasırga ve Akdeniz siklonu), tarayıcıda çalışan testler, CSV ve görüntü indirme.

### Model

Cephe kesitinde her hava kütlesinin sıcaklığı yükseklikle kilometrede 6,5 °C azalır. Yer basıncı, 3 km'deki basınç her yerde aynı (701 hPa) kabul edilip hidrostatik denklemle bulunur: soğuk sütunun altında basınç yüksektir. Cephe eğimleri için Margules'in denge bağıntısı kullanılır:

$$\tan\alpha \approx \frac{f\,\bar T\,\Delta v}{g\,\Delta T}$$

Bulut tabanı Bolton'un (1980) yoğunlaşma sıcaklığı formülünden, yağış türü donma seviyesinin yüksekliğinden gelir. Tropik siklonda basınç ve rüzgâr Holland'ın (1980) profilidir:

$$p(r) = p_c + \Delta p\, e^{-(R/r)^B},\qquad V_g = \sqrt{\frac{B\,\Delta p}{\rho}\Big(\frac{R}{r}\Big)^B e^{-(R/r)^B} + \Big(\frac{rf}{2}\Big)^2} - \frac{rf}{2}$$

Fırtınanın deniz sıcaklığına göre ulaşabileceği en büyük şiddet DeMaria ve Kaplan'ın (1994) Atlantik bağıntısıdır.

### Doğrulama

- **Hipsometrik denklem:** standart atmosferde 1000–500 hPa kalınlığı sayısal integralle de kapalı formülle de 5463,5 m; 5400 m kalınlığın ortalama sıcaklığı −7,0 °C.
- **Bulut tabanı:** Espy kuralı (125 m/°C) ile Bolton formülü dört örnekte en çok %0,8 farklı.
- **Hidrostatik basınç:** sıcak sektörde yer basıncı en düşük (1011,8 hPa), önündeki serin havada 1019,0, arkasındaki soğuk havada 1022,8 hPa.
- **Margules eğimi:** 50° enlemde, 10 m/s rüzgâr ve 5 K sıcaklık farkıyla 1:157; gözlenen sıcak cephe eğimleri 1:150–1:300.
- **Holland profili:** formül ile basınç profilinin sayısal türevinden bulunan gradyan rüzgârı arasındaki fark 0,0000 m/s; Coriolis'siz en büyük rüzgâr 53,66 m/s ve tam R = 40 km'de, √(BΔp/ρe) ile aynı.
- **Coriolis ve şiddet sınırı:** f(5°, 20°, 45°) = 1,27, 4,99, 10,31 × 10⁻⁵ s⁻¹; sınır 26, 28 ve 30 °C'de 55,2, 67,0 ve 84,0 m/s; Saffir–Simpson eşikleri doğru sınıflanıyor.

### Basitleştirmeler

Cephe kesiti iki boyutlu, cepheler düz ve sabit hızlı. Bulutların ve yağışın yeri ders kitaplarındaki Bergen modeli şemasından gelir, nem ve hava hareketi hesaplanmaz; istasyondaki rüzgâr yönleri her hava kütlesi için seçilmiş tipik değerlerdir. Kar ile yağmur yalnızca donma seviyesine göre ayrılır. Siklonda yüzey rüzgârı gradyan rüzgârının 0,8 katı alınır; bu kaba bir kabuldür. Siklonun hareketi, rüzgâr kesmesi ve kara ile etkileşim yoktur; DeMaria–Kaplan bağıntısı Akdeniz için yalnızca kaba bir karşılaştırmadır.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
