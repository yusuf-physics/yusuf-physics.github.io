---
title: "Bilim Lab 21 · Gaz Yasaları ve Moleküler Dinamik: Basınç Dediğimiz Şey Bir Çarpma Ortalaması"
date: 2026-12-18T00:56:00+03:00
summary: "Pistonlu bir kapta birkaç yüz molekül çarpışıyor; sıcaklık, basınç ve hacim canlı ölçülüyor. Boyle, Charles, Gay-Lussac ve Avogadro yasaları, adyabatik sıkıştırma, Maxwell–Boltzmann hız dağılımı, Lennard-Jones çekimiyle yoğuşma ve kristalleşme; gerçek gazlar için van der Waals denklemi ve kritik nokta."
tags: ["Bilim Lab", "Kimya", "Gaz yasaları", "Simülasyon"]
category: "Uygulama"
math: true
---

Bir gazın basıncı, moleküllerinin duvara çarparken bıraktığı momentumun ortalamasıdır; sıcaklığı da bu moleküllerin ne kadar hızlı hareket ettiğidir. Bu simülasyonda birkaç yüz molekül, pistonlu bir kapta Newton yasalarına göre hareket ediyor. Pistonu itip kabı ısıtınca ya da molekül ekleyince gaz yasaları kendiliğinden ortaya çıkıyor. Kabı yeterince soğutursan gaz önce damlacıklara, sonra kristale dönüşüyor.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/21/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/21.jpg" alt="Pistonlu bir kapta hızlarına göre maviden kırmızıya renklenmiş moleküllerin oluşturduğu yedi sekiz damlacık ve aralarında seyrek buhar; sağda 42 K gösteren termometre, ideal gaz değerinin çok altında kalan basınç çubuğu, sıcaklık, basınç, Z ve yoğun faz oranı okumaları" loading="lazy"><figcaption>“Yoğuşma” senaryosu, 398 ps sonra: 300 molekül 42 K'e soğutuldu, %63'ü damlacıklarda; basınç ideal gaz değerinin beşte biri (Z = 0,22)</figcaption></figure>
</div>

### Neler var

- **Pistonlu kap:** 20–600 molekül, hızlarına göre renkli. Piston fareyle sürüklenebilir, kaydırıcıyla ayarlanabilir ya da serbest bırakılıp sabit bir dış basınçla dengeye gelebilir.
- **İki etkileşim:** yalnız itme (ideal gaza yakın) ya da Lennard-Jones (itme ve çekim). Birimler argona göre: σ = 0,34 nm, ε/k = 119,8 K.
- **Isı alışverişi:** yalıtılmış kap, ısı banyosu duvarları ya da hız ölçekleme termostatı.
- **Sekiz senaryo:** serbest gaz, Boyle, Charles, Gay-Lussac, Avogadro, adyabatik sıkıştırma, yoğuşma ve kristalleşme.
- **Canlı ölçüm ve grafikler:** sıcaklık, duvar basıncı, alan, Z = PA/NkT, yoğun faz oranı; 2B Maxwell–Boltzmann eğrisiyle hız histogramı (Kolmogorov–Smirnov uzaklığıyla), P–A diyagramı ve zaman serileri.
- **Gerçek gazlar:** helyum, argon, azot, oksijen, metan, CO₂ ve su buharı için 3B hız dağılımları, istenen sıcaklıkta en olası, ortalama ve karesel ortalama hızlar.
- **Van der Waals:** gerçek a, b sabitleriyle izotermler, Maxwell eşit alan kuralıyla sıvı–buhar bölgesi, kritik nokta ve NIST'in ölçtüğü değerlerle karşılaştırma.
- CSV ve görüntü indirme.

### Yöntem

Moleküller düzlemde hareket ediyor; denklemler hız Verlet yöntemiyle 0,005 τ'luk adımlarla (τ = 2,16 ps) çözülüyor, komşular hücre listesiyle bulunuyor. Etkileşim Lennard-Jones potansiyeli:

$$u(r) = 4\varepsilon\left[\left(\frac{\sigma}{r}\right)^{12} - \left(\frac{\sigma}{r}\right)^{6}\right]$$

Basınç, duvarlara aktarılan momentumun çevre ve zamana bölünmesiyle ölçülüyor; virial denklemi ayrıca hesaplanıyor. İki boyutta ideal gaz yasası ve hız dağılımı:

$$PA = NkT,\qquad f(v) = \frac{mv}{kT}\,e^{-mv^2/2kT}$$

Gerçek gazlar için van der Waals denklemi ve kritik sabitleri:

$$\left(P + \frac{a}{V_m^2}\right)(V_m - b) = RT,\qquad T_c = \frac{8a}{27Rb},\quad P_c = \frac{a}{27b^2}$$

### Doğrulama

- **Enerji korunumu:** yalıtılmış Lennard-Jones gazında 40 τ boyunca enerji dalgalanması kinetik enerjinin 7,9 × 10⁻⁴'ü; adım yarıya inince 2,7 × 10⁻⁴.
- **Eşbölüşüm:** iki eksenin kinetik enerji payı 0,494 / 0,506 (beklenen 0,5 / 0,5). Isı banyosu duvarları 1,5 ε/k'de tutulan gazı 1,516'ya getiriyor.
- **Maxwell–Boltzmann:** 15 000 hız örneğinde Kolmogorov–Smirnov uzaklığı 0,0061 (%5 eşiği 0,0111).
- **Seyrek gaz basıncı:** PA/NkT duvardan 1,059, virialden 1,050; ikinci virial katsayısıyla beklenen 1,049.
- **Boyle:** alan yarıya inince basınç (sıcaklık farkı düzeltilmiş) 2,077 kat; beklenen 2,073.
- **Adyabatik sıkıştırma:** alan yarıya inince sıcaklık 2,130 kat; ideal 2B gaz için 2, moleküllerin kendi alanı hesaba katılınca 2,134.
- **Yoğuşma:** 0,35 ε/k'de moleküllerin %87'si yoğun fazda, Z = 0,06.
- **Van der Waals, CO₂:** T<sub>c</sub> = 304,1 K ve P<sub>c</sub> = 73,75 bar (NIST: 304,18 K, 73,80 bar). Kritik hacim 0,129 L/mol, ölçülen 0,092: modelin bilinen zayıf yanı. 0,9 T<sub>c</sub>'de eşit alan kuralı P/P<sub>c</sub> = 0,647 veriyor; iki fazın kimyasal potansiyelleri eşit.
- **N₂, 300 K:** karesel ortalama hız 516,8 m/s.

### Basitleştirmeler

Model iki boyutlu: 2B gazda γ = 2'dir ve hız dağılımı 3B'dekinden farklıdır; 3B sonuçlar sayfada ayrıca gösteriliyor. Birkaç yüz molekül kullanıldığı için ölçümler dalgalanıyor. Lennard-Jones kuvveti 2,5σ'da kesiliyor; bu, faz sınırlarını biraz kaydırır. Duvarlar düz ve sert. Van der Waals bir ortalama alan modelidir; kritik nokta civarında ve sıvı yoğunluğunda nicel olarak kaba sonuç verir.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
