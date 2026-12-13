---
title: "Bilim Lab 01 · Kuantum Tünelleme: Bir Elektron Duvarın İçinden Nasıl Geçer?"
date: 2026-12-11T09:00:00+03:00
summary: "Zamana bağlı Schrödinger denklemi tarayıcıda gerçek zamanlı çözülüyor. Bir elektron dalga paketi engele çarpıyor, bir kısmı yansıyor, bir kısmı tünelliyor. Potansiyel fareyle çizilebiliyor; sonuçlar transfer matrisi yöntemiyle %0,4 içinde doğrulanıyor."
tags: ["Bilim Lab", "Kuantum Mekaniği", "Fizik", "Simülasyon"]
category: "Uygulama"
math: true
---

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
  <figure><img src="/bilim-lab/ekran/01.jpg" alt="Elektron dalga paketi ince bir engelden kısmen yansıyor, kısmen geçiyor" loading="lazy"><figcaption>Tünelleme: %67 yansıma, %33 geçme</figcaption></figure>
</div>

### Neler var

- **Hazır senaryolar:** tünelleme, engel üstü yansıma, kalın engel, çift engel rezonansı, basamak, kuyu, harmonik osilatör ve serbest paket.
- **Kendi potansiyelini çiz:** Fareyle ya da parmakla istediğin engeli çizip paketi üzerine gönderebilirsin.
- **Canlı ölçüm:** Yansıyan, engelde kalan ve geçen olasılık zamanla izlenir. Durağan çözümden hesaplanan T(E) eğrisi ve paketin enerji dağılımı aynı grafikte gösterilir.
- **Faz rengi:** ψ'nin karmaşık fazı renklerle gösterilir; ayrıca Re ψ ve Im ψ eğrileri açılabilir.
- **Birimler:** nm, eV ve attosaniye. Hesap atomik birimlerde yapılır.

### Yöntem ve doğrulama

Denklem bölünmüş adımlı Fourier yöntemiyle (2048 nokta, Δt ≈ 0,12 as) çözülür. Kenarlarda karmaşık soğurucu potansiyel vardır. Sonuçlar bağımsız bir transfer matrisi hesabıyla karşılaştırılır:

- toplam olasılığın korunumu 10⁻¹³ düzeyinde, enerji korunumu 10⁻⁶ düzeyinde;
- tünelleme senaryosunda sayısal T = %33,24, durağan hesap %33,36 (fark %0,35);
- altı farklı senaryoda fark %0,15–1,3;
- harmonik osilatörde koherent durum periyodu analitik değerle aynı.

### Basitleştirmeler

Tek boyut ve tek parçacık söz konusu. Spin, görelilik ve elektron–elektron etkileşimi yok.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
