---
title: "Bilim Lab 16 · Olasılık ve Merkezi Limit Teoremi: Rastlantıdan Çan Eğrisi"
date: 2026-12-18T00:50:00+03:00
summary: "Galton tahtasında toplar kutulara dolar, binom dağılımı ve normal eğri üst üste oturur. Altı farklı kaynaktan örnek ortalamaları, rastgele atışlarla π, yazı-tura ile büyük sayılar yasası ve anket hata payı; teoremin işlemediği Cauchy örneği de var."
tags: ["Bilim Lab", "Matematik", "Olasılık", "Simülasyon"]
category: "Uygulama"
math: true
---

Tek bir topun Galton tahtasında hangi kutuya düşeceğini, tek bir zarın kaç geleceğini kimse bilemez. Ama binlerce topun ya da zarın toplamı şaşırtıcı derecede öngörülebilirdir: kaynak ne olursa olsun ortalamalar çan biçimli normal dağılıma uyar ve hata 1/√N ile küçülür. Merkezi limit teoremi denen bu sonuç, ölçüm hatalarından seçim anketlerine kadar istatistiğin büyük kısmının dayanağıdır. Bu simülasyonda onu dört farklı deneyle kendin görebilirsin.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/16/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/16.jpg" alt="24 sıra çivili bir Galton tahtası; mor toplar çivilerden sekerek düşüyor, alttaki 25 kutuda çan biçimli bir histogram, üstünde siyah çizgilerle tam binom beklentisi ve turuncu normal eğri; sağda top sayısı, ortalama, varyans ve ayar kaydırıcıları" loading="lazy"><figcaption>24 sıralı tahta, p = 0,5, yaklaşık 2200 top: ortalama kutu 12,07 (kesin 12), varyans 5,87 (kesin 6)</figcaption></figure>
</div>

### Neler var

- **Galton tahtası:** 2–24 sıra çivi, sağa sekme olasılığı p ayarlanabilir. Toplar canlı düşer; kutuların üstünde tam binom beklentisi ve normal eğri. Ortalama ve varyans np ve np(1−p) ile karşılaştırılır. Beş hazır tahta: klasik, eğik, az sıra, çok sıra, çok eğik.
- **Grafikler:** ortalama kutunun top sayısıyla np'ye yaklaşması (±1,96 σ/√N bandıyla) ve histogramın binomdan uzaklığının 1/√N ile azalması.
- **Merkezi limit teoremi laboratuvarı:** düzgün, üstel, zar, iki tepeli, çok çarpık ve Cauchy kaynaklardan n = 1–100 sayılık ortalamalar. Histogram, normal eğri, Q-Q grafiği; ortalama, standart sapma (σ/√n ile), çarpıklık (γ/√n ile) ve Kolmogorov–Smirnov uzaklığı.
- **Monte Carlo ile π:** birim kareye rastgele noktalar; hatanın log–log grafikte 1/√N çizgisini izlemesi.
- **Büyük sayılar yasası:** altı paralel yazı-tura, zar ya da Cauchy serisinin yürüyen ortalaması; anket hata payı hesaplayıcı.
- CSV ve görüntü indirme; testleri tarayıcıda yeniden çalıştırma.

### Model

Her top her çivide bağımsız olarak p olasılıkla sağa sapar, bu yüzden düştüğü kutu binom dağılır:

$$P(k) = \binom{n}{k} p^k (1-p)^{n-k},\qquad \mu = np,\qquad \sigma^2 = np(1-p)$$

Merkezi limit teoremine göre ortalaması μ, standart sapması σ olan bağımsız sayıların ortalaması için

$$\frac{\bar X_n - \mu}{\sigma/\sqrt{n}} \;\longrightarrow\; N(0,1)$$

Yakınsamanın hızını Berry–Esseen eşitsizliği sınırlar: $\sup|F_n - \Phi| \le C\rho/(\sigma^3\sqrt{n})$, $C \le 0{,}4748$. Monte Carlo π tahmininin hatası $4\sqrt{\tfrac{\pi}{4}(1-\tfrac{\pi}{4})}/\sqrt{N} \approx 1{,}64/\sqrt{N}$, anket hata payı $\pm 1{,}96\sqrt{p(1-p)/n}$. Bütün deneyler tohumlu bir rastgele sayı üreteciyle yapılır.

### Doğrulama

- **Tam binom:** n = 12, p = ½ için P(6) = 0,2255859 = 924/4096.
- **Galton tahtası:** 100 000 topta ortalama 6,0045 (kesin 6), varyans 3,0095 (kesin 3); n = 20, p = 0,3'te 6,001 ve 4,219 (kesin 6 ve 4,2).
- **Normal yaklaşım:** n = 12'de dağılım fonksiyonları arasındaki en büyük fark yarım düzeltmeyle 0,1128'den 0,0024'e iniyor; n = 100'de 0,00027.
- **MLT hızı:** üstel kaynakta kesin Gamma dağılımıyla fark n = 4, 16, 64 için 0,0667, 0,0333, 0,0166: her dört katta tam yarıya iniyor; Berry–Esseen sınırı (n = 16) 0,2866.
- **σ/√n ve çarpıklık:** düzgün kaynakta n = 12 ortalamaların standart sapması 0,0834 (kuram 0,0833); üstelde n = 16 çarpıklık 0,537 (kuram 0,5).
- **Cauchy:** |ortalama| > 1 olasılığı n = 1'de %50,6, n = 1000'de %49,8; ortalama hiç daralmıyor.
- **Monte Carlo π:** 200 bağımsız denemede hatanın log–log eğimi −0,496 (kuram −0,5); N = 10 000'de kök ortalama kare hata 0,0160 (kuram 0,0164).
- **Anket:** 1000 kişilik 5000 benzetim anketinin %94,8'i ± 3,10 puanlık hata payı içinde kaldı.

### Basitleştirmeler

Galton tahtasında toplar birbirine çarpmaz ve her çivide bağımsız karar verir; sekme animasyonu yalnızca görseldir. Gerçek bir tahtada topun hızı bir sonraki sekmeyi etkileyebilir. Normal dağılım fonksiyonu yaklaşık bir formülle (hata < 1,5·10⁻⁷) hesaplanıyor. Anket hesabı yalnızca rastgele örnekleme hatasını kapsar; temsil etmeyen örneklem gibi sistematik hatalar modelde yok.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
