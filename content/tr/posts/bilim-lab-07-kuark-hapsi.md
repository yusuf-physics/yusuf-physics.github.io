---
title: "Bilim Lab 07 · Kuark Hapsi: Neden Hiç Kimse Tek Başına Bir Kuark Görmedi?"
date: 2026-12-15T00:45:00+03:00
summary: "Bir kuark ile antikuark arasındaki renk akı tüpünü uzat: Cornell potansiyeli, yaklaşık 15 ton-kuvvetlik sabit çekim ve 1,25 fm'de kopan sicim. Çarmonyum ve bottomonyum seviyeleri Schrödinger denklemiyle hesaplanıp PDG değerleriyle karşılaştırılıyor; akan bağlaşım αs ve Lund sicim modeliyle hadronlaşma."
tags: ["Bilim Lab", "Fizik", "QCD", "Parçacık fiziği", "Simülasyon"]
category: "Uygulama"
math: true
---

Elektronu atomdan koparmak için birkaç elektronvolt yeter. Bir kuarkı protondan koparmak ise imkânsız: ne kadar enerji verirsen ver, elinde tek bir kuark kalmaz. Bunun nedeni kuvvetli kuvveti taşıyan gluonların kendilerinin de renk yükü taşıması. Renk alanı uzaya yayılmak yerine ince bir tüpe sıkışır ve kuarkları uzaklıktan bağımsız, sabit bir kuvvetle geri çeker. Bu simülasyon o tüpü uzatmanı, koptuğu anı görmeni ve aynı potansiyelin ağır kuarkonyum seviyelerini nasıl açıkladığını denemeni sağlıyor.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/07/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/07.jpg" alt="Kırmızı renkli bir kuark ile anti-kırmızı antikuark arasında 1,05 fm uzunluğunda renk akı tüpü" loading="lazy"><figcaption>1,05 fm'de renk akı tüpü: yaklaşık 16,6 ton-kuvvetlik çekim</figcaption></figure>
</div>

### Neler var

- **Akı tüpü:** kuark ile antikuarkı elle ya da kendiliğinden uzat. Kısa mesafede alan çizgileri dipol gibi yayılır, uzaklaştıkça tüpe toplanır. Gluon alışverişiyle kuarkın rengi değişir, antikuarkınki hep karşıt renktir: çift her an renksizdir.
- **Sicimin kopması:** yaklaşık 1,25 fm'de taban durumu sicimden iki mezona geçer; tuhaf (s) deniz kuarkıyla kopma 1,56 fm'ye kayar. Elektrik alanıyla karşılaştırma ve kopmayan sicim (yalnız gluonlar) senaryoları var.
- **Okumalar:** uzaklık, kuvvet (ton ve newton), potansiyel enerji, kopma uzaklığı ve taban durumunun sicim payı.
- **Grafikler:** Cornell potansiyeli ve parçaları; çarmonyum ve bottomonyum seviyeleri dalga fonksiyonlarıyla, deney değerlerinin yanında; MZ'den 1 GeV'e kadar akan bağlaşım αs.
- **Hadronlaşma:** Lund sicim modelinde bir e⁺e⁻ olayının uzay–zaman diyagramı: kopma noktaları, “yo-yo” mezonlar ve dünya çizgileri; olay biriktirdikçe dolan rapidite dağılımı ve çarpışma enerjisi ayarı.

### Yöntem ve doğrulama

Potansiyel $V(r) = -\kappa\hbar c/r + \sigma r$, Eichten ve Quigg'in (1995) derlediği değerlerle: $\kappa = 0{,}52$, $\sigma = 1/a^2$ ($a = 2{,}34$ GeV⁻¹, yani 0,926 GeV/fm), $m_c = 1{,}84$ GeV, $m_b = 5{,}18$ GeV. Radyal Schrödinger denklemi 2400 noktalı sonlu farklarla yazılıyor; özdeğerler Sturm dizisiyle ikiye bölerek, dalga fonksiyonları ters yinelemeyle bulunuyor.

- Saf Coulomb potansiyelinde ilk iki seviye Bohr formülüyle 0,01 MeV içinde, saf doğrusal potansiyelde ilk üç seviye Airy fonksiyonunun sıfırlarıyla $10^{-5}$ bağıl hata içinde örtüşüyor.
- Spin ortalamalı seviye aralıkları (model / deney, MeV): çarmonyumda 1P−1S 428 / 457, 2S−1S 591 / 605; bottomonyumda 1P−1S 498 / 454, 2S−1S 592 / 572, 3S−1S 937 / 910. 2S−1S aralığının kuark kütlesinden neredeyse bağımsız olması da modelde görülüyor.
- J/ψ'nin boyutu 0,38 fm, Υ(1S)'ninki 0,20 fm. Sommer koşulu $r_0^2F(r_0) = 1{,}65$ ile $r_0 = 0{,}491$ fm çıkıyor (örgü QCD'de yaklaşık 0,47–0,50 fm). $\sqrt\sigma$ = 427 MeV, sicim gerilimi 15,1 ton-kuvvet.
- Sicimin kopma uzaklığı ve kopma anındaki enerji aralığı, Bali ve arkadaşlarının (2005) örgü QCD sonucuna ayarlandı: $r_c \approx 1{,}25$ fm, $\Delta E\cdot r_c \approx 0{,}33$.
- İki döngülü akan bağlaşım $\alpha_s(M_Z) = 0{,}1180$'dan başlayarak $\alpha_s(m_\tau) = 0{,}313$ ve $\alpha_s(m_b) = 0{,}224$ veriyor.
- Lund modeli her olayda enerji ve momentumu $10^{-13}$ GeV içinde koruyor. 91,2 GeV'de olay başına 14 birincil hadron ve bozunmalardan sonra yaklaşık 12 yüklü parçacık çıkıyor; LEP'te ölçülen ortalama 21. Fark, modelde gluon ışımasının olmamasından. Hadron sayısı 20 GeV'den 200 GeV'e 9'dan 17'ye, yani yaklaşık $\ln s$ ile artıyor.

Deney değerlerinden h<sub>c</sub>(1P), η<sub>b</sub>(1S) ve h<sub>b</sub>(1P) PDG 2024 ağır kuarkonyum incelemesinin tablosundan okundu. Diğer kütleler PDG özet tablosundaki bilinen değerlerdir ve bu çalışmada kaynaktan tek tek kontrol edilmedi.

### Basitleştirmeler

Kuarkonyumda spin–spin, spin–yörünge ve göreli düzeltmeler yok; potansiyelin sıfır noktası serbest olduğu için mutlak kütleler değil, seviye aralıkları karşılaştırılıyor. Akı tüpünün çizimi şematik. Sicimin kopması iki durumlu bir karışım modeliyle gösteriliyor. Tuhaf kuark kopma eşiğini 0,3 GeV yükseltiyor; bu kaba bir tahmin. Hadronlaşma 1+1 boyutlu: gluon ışıması, baryonlar ve bozunma zincirlerinin ayrıntıları yok.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
