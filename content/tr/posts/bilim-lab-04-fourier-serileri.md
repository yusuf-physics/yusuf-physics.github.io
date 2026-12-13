---
title: "Bilim Lab 04 · Fourier Serileri: Her Kapalı Şekil Dönen Çemberlerden Yapılır"
date: 2026-12-14T00:30:00+03:00
summary: "Birbirinin ucunda dönen çemberlerden oluşan bir zincir; en uçtaki kalem kalbi, yıldızı, Türkiye'nin kıyı çizgisini ya da senin çizdiğin şekli yeniden çiziyor. İkinci bölümde kare, testere ve üçgen dalgalar harmoniklerine ayrılıyor, Gibbs olayı izleniyor ve harmoniklerin sesi dinleniyor."
tags: ["Bilim Lab", "Matematik", "Fourier analizi", "Sinyal işleme", "Simülasyon"]
category: "Uygulama"
math: true
---

Kapalı bir eğri üzerinde dolaşan bir noktayı karmaşık sayı $z(t)$ olarak yazarsak, eğri farklı hızlarda dönen okların toplamına ayrılır: $z(t)=\sum_k c_k\,e^{2\pi i k t}$. Her $c_k$ bir çemberdir. Yarıçapı $|c_k|$, başlangıç açısı $\arg c_k$, bir turdaki dönüş sayısı $k$'dır. Bu simülasyonda o çemberler gerçekten birbirinin ucunda dönüyor ve en uçtaki kalem şekli çiziyor.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/04/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/04.jpg" alt="60 epiçemberin Türkiye kıyı çizgisini çizmesi" loading="lazy"><figcaption>60 çemberle Türkiye: şekle rms uzaklık %1,35</figcaption></figure>
</div>

### Neler var

- **Epiçember çizimi:** Kalp, Türkiye (Natural Earth sınırları), yıldız, kare, üç yapraklı gül ve sekiz şekli. Gül eğrisi yalnızca iki çemberle tam çizilir.
- **Kendin çiz:** Fareyle ya da parmakla kapalı bir şekil çiz; ayrık Fourier dönüşümü hesaplanır ve çember zinciri onu yeniden çizer.
- **Ayarlar:** çember sayısı, bir tur süresi, büyükten küçüğe ya da yavaştan hızlıya sıralama, çemberleri ve asıl şekli gösterme.
- **Grafikler:** $|c_k|$ spektrumu (log ölçek), çember sayısına göre hata (log–log) ve $x(t)$, $y(t)$ bileşenleri.
- **Sinyal ayrıştırma:** Kare, testere, üçgen, yarım dalga doğrultucu ve darbe dizisi. Kısmi toplam, tek tek harmonikler, genlik çubukları, Gibbs taşması. "Dinle" düğmesi aynı harmonikleri 220 Hz'de ses olarak çalar.
- CSV olarak katsayılar ve görüntü kaydetme.

### Yöntem ve doğrulama

Şekil yay uzunluğu boyunca eşit aralıklı 512 (Türkiye'de 1024) noktaya örneklenir ve $c_k=\frac1M\sum_n z_n e^{-2\pi i k n/M}$ doğrudan hesaplanır. Atılan çemberlerin hatası Parseval özdeşliğiyle tam bulunur. Yayın öncesi testler:

- tüm katsayılarla örnek noktalar $3.8\times10^{-15}$ hatayla geri elde edildi; Parseval oranı 1,000;
- 10 çemberle kalpte büyükten küçüğe sıralama rms %2,9, frekans sırası %3,9 hata verdi;
- beş sinyalin analitik katsayıları sayısal integralle $10^{-4}$'ten iyi uyuştu;
- kare dalganın kısmi toplamının tepesi N = 101 ve 401'de 1,1790; kuramsal değer $\frac{2}{\pi}\mathrm{Si}(\pi)=1{,}1790$ (Gibbs olayı);
- rms hatanın N'ye göre eğimi kare dalgada −0,500, üçgen dalgada −1,500 (kuram: −1/2 ve −3/2);
- Türkiye kıyı çizgisinde rms hata 20, 60 ve 200 çemberde %4,0, %1,4 ve %0,3.

### Basitleştirmeler

Şekil tek bir kapalı eğri olmalı: Türkiye'de Anadolu ve Trakya Boğaz'da birleştirildi, adalar dahil değil. Elle çizimin başı ile sonu düz bir çizgiyle kapatılır. Tarayıcının ses motoru dalga biçimini normalize ettiği için ses yüksekliği harmonik sayısıyla değişmez.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
