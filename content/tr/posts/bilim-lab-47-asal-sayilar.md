---
title: "Bilim Lab 47 · Asal Sayılar: Tek Tek Rastgele, Toplu Hâlde Kurallı"
date: 2026-12-25T01:40:00+03:00
summary: "10 milyona kadar kalburlanmış asallar: Eratosthenes kalburu, Ulam ve Sacks sarmalları, kutup grafiği ve Gauss tamsayıları. π(x) ile li(x) ve R(x), asal aralıkları, Chebyshev yarışı. Riemann'ın açık formülüyle 1000 zeta sıfırından asal merdiveni, Fermat ve Miller–Rabin testleri, Pollard ro ile çarpanlara ayırma, RSA oyuncağı, Goldbach kuyrukluyıldızı ve ikiz asallar. 21 testle sınandı."
tags: ["Bilim Lab", "Matematik", "Sayılar kuramı", "Simülasyon"]
category: "Uygulama"
math: true
---

Asallar, 1'den ve kendisinden başka böleni olmayan sayılardır; her tam sayı onların çarpımıdır. Tek tek bakınca düzensiz görünürler: bir sonraki asalın nerede olduğunu söyleyen basit bir formül yok. Ama milyonlarcasını birlikte sayınca şaşırtıcı derecede kesin yasalar ortaya çıkar: x civarındaki bir sayının asal olma olasılığı yaklaşık 1/ln x'tir, asallar her uygun kalan sınıfına eşit dağılır ve bütün sapmalar Riemann zeta fonksiyonunun sıfırlarından gelen dalgalarla açıklanır. Bu laboratuvarda asalları kalburla ayıklayabilir, sarmallara dizebilir, sayıp tahmin edebilir, Riemann'ın formülüyle yeniden kurabilir, büyük sayıları çarpanlarına ayırabilir ve bir RSA anahtarı üretip kırmayı deneyebilirsin.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/47/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/47.jpg" alt="Ulam sarmalı: 40 000 sayı ortadan başlayarak sarmal biçimde dizilmiş, asallar mor noktalar; köşegen çizgiler belirgin. Yan panelde 4203 asal, yüzde 10,51 asal yoğunluğu ve çarpanlara ayırma kutusu" loading="lazy"><figcaption>Ulam sarmalı (1963): asallar, bazı ikinci dereceden polinomlara karşılık gelen köşegenlerde toplanıyor</figcaption></figure>
</div>

### Neler var

- **Sayı alanı:** ızgara (sütun sayısı ayarlanabilir: 6 ve 30 sütunda asallar yalnız birkaç sütunda), Ulam sarmalı, Sacks sarmalı, kutup grafiği (44 ve 280 kollu sarmallar) ve Gauss tamsayıları. Vurgular: asallar, ikiz asallar, 4k+1 ve 4k+3, Euler'in n² + n + 41 polinomu, seçilen sayının katları ve bölen sayısı. Eratosthenes kalburu adım adım oynatılır.
- **Sayı bilgisi:** üzerine gelince çarpanlar; tıklayınca bölen sayısı, σ(n), φ(n), μ(n), mükemmel, bolluk ya da eksik sayı, önceki ve sonraki asal, iki kare toplamı.
- **Çarpanlara ayırıcı:** 80 basamağa kadar sayılar (2^67-1 biçimi de olur), Miller–Rabin ve Pollard ro ile; Cole'un 2⁶⁷ − 1'i ve Euler'in 2³² + 1'i.
- **Asal mı oyunu:** iki, üç ve dört basamaklı sayılar, bölünebilme ipuçlarıyla.
- **Grafikler:** π(x) ile x/ln x, li(x) ve R(x); ardışık asallar arası boşluklar ve rekorlar; Chebyshev yarışı.
- **Araçlar:** Riemann'ın açık formülü (0–1000 zeta sıfırıyla ψ(x) ve π(x)); Fermat ve Miller–Rabin testleri, Carmichael sayıları ve 10⁵'e kadar sözde asallar; deneme bölmesi ile Pollard ro yarışı; 32–1024 bitlik RSA oyuncağı ve kırma denemesi; Goldbach kuyrukluyıldızı Hardy–Littlewood eğrileriyle, ikiz asal sayımı ve Brun toplamı; mod 3, 4 ve 10 yarışları ve rekor aralıklar tablosu.
- **Başvuru:** 10²⁴'e kadar π(10ⁿ) tablosu, li ve R hatalarıyla; bölünebilme kuralları; Mersenne asalları; asal aileleri ve rekorlar; tarihçe; sık yapılan yanlışlar. 11 bölümlük teori, 9 “Kendin dene” sorusu, paylaşım kodu, CSV ve görüntü indirme.

### Model

Sayfa açılırken 10⁷'ye kadar tek sayıları tutan bir Eratosthenes kalburu çalışır (yaklaşık 0,1 saniye). Asal Sayı Teoremi'nin yaklaşımları logaritmik integral ve Riemann'ın R fonksiyonudur:

$$\pi(x)\sim\frac{x}{\ln x},\qquad \mathrm{li}(x)=\int_0^x\frac{dt}{\ln t},\qquad R(x)=\sum_{n\ge1}\frac{\mu(n)}{n}\,\mathrm{li}\!\left(x^{1/n}\right).$$

li Ramanujan serisiyle, R Gram serisiyle hesaplanır. Riemann–von Mangoldt açık formülünde ilk 1000 zeta sıfırı (mpmath ile 6 ondalığa önceden hesaplandı) kullanılır:

$$\psi(x)=x-\sum_{\rho}\frac{x^{\rho}}{\rho}-\ln 2\pi-\tfrac12\ln\!\left(1-x^{-2}\right),\qquad \rho=\tfrac12+i\gamma.$$

Büyük sayılar JavaScript BigInt ile işlenir. Asallık için Miller–Rabin testi ilk 13 asal tabanla 3,3 × 10²⁴'e kadar kesindir, ötesinde 20 rastgele tabanla olasılıklıdır. Çarpanlar deneme bölmesi ve Brent'in Pollard ro sürümüyle bulunur. RSA'da $c=m^e \bmod n$, $m=c^d \bmod n$, $ed\equiv1 \pmod{(p-1)(q-1)}$.

### Doğrulama

- **Asal sayma:** π(10ᵏ) k = 1…7 için OEIS A006880 ile aynı (π(10⁷) = 664 579); li(10⁶) = 78 627,549; R(10⁶) = 78 527,40; ζ(2) = π²/6 on basamak.
- **Açık formül:** 1000 sıfırla ψ(100,5) = 94,17 (asallardan 94,05); π(1000,5) = 167,99 (gerçek 168).
- **Testler ve çarpanlar:** 3 215 031 751, 2, 3, 5 ve 7 tabanlarında Miller–Rabin'i geçer, 11 tabanı yakalar (Jaeschke 1993); 561 Fermat'yı kandırır; Lucas–Lehmer p ≤ 127'deki 12 Mersenne asalını bulur; 2⁶⁷ − 1 = 193 707 721 · 761 838 257 287 (Cole 1903); 2³² + 1 = 641 · 6 700 417 (Euler); 256 bitlik RSA gidiş dönüşü.
- **Dağılım:** g(100) = 6, g(1000) = 28 Goldbach yazılışı; 10⁶'ya kadar 8169 ikiz çift (OEIS A007508); en büyük aralık 114, 492 113'ten sonra (A002386); 4k+1 asalları ilk kez 26 861'de öne geçer (Leech 1957); n² + n + 41 ilk kez n = 40'ta bileşik; Mertens sabitleri 0,26151 ve 0,56145; Dirichlet: 10⁷'ye kadar son basamak 1, 3, 7, 9 payları %24,98–25,01; 10⁵'e kadar 4k+1 asallarının hepsi iki karenin toplamı. 21 testin hepsi sayfanın içinden de çalıştırılabilir.

Kaynaklar: [OEIS A006880](https://oeis.org/A006880), [LMFDB zeta sıfırları](https://www.lmfdb.org/zeros/zeta/), [GIMPS: 2¹³⁶²⁷⁹⁸⁴¹ − 1 duyurusu](https://www.mersenne.org/primes/press/M136279841.html), [The Prime Pages](https://t5k.org/).

### Basitleştirmeler

Kalbur 10⁷'de durur; daha büyük π(x) değerleri yayımlanmış tablolardan alınır. 3,3 × 10²⁴'ün üstünde asallık sonucu olasılıklıdır (yanılma olasılığı 4⁻²⁰'den küçük). Pollard ro yaklaşık 3 milyon adımda vazgeçer: iki büyük asal çarpanı olan 40 basamaktan uzun sayılar ayrılamayabilir. Açık formül 1000 sıfırla sınırlı olduğundan basamaklar yaklaşık x < 2000 için keskindir. RSA oyuncağında dolgu yoktur, rastgele sayılar kriptografik değildir ve anahtarlar en çok 1024 bittir: gerçek gizli bilgi için kullanılmamalıdır.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
