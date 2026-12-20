---
title: "Bilim Lab 34 · Hücresel Otomatlar: Birkaç Kuraldan Planörler, Kaos ve Bir Otoyol"
date: 2026-12-21T00:45:00+03:00
summary: "Her hücre yalnızca komşularına bakarak yaşar ya da ölür. Conway'in Hayat Oyunu'nda planör tabancası kur, Wolfram'ın 256 tek boyutlu kuralını tek tek dene ve Langton'ın karıncasının 10 000 adımlık kaostan sonra nasıl bir otoyol inşa ettiğini izle."
tags: ["Bilim Lab", "Matematik", "Hücresel otomat", "Simülasyon"]
category: "Uygulama"
math: true
---

Bir ızgara düşün: her karesi ya dolu ya boş. Her adımda bütün kareler aynı anda, yalnızca sekiz komşusuna bakarak bir sonraki durumunu seçiyor. Kural birkaç satırdan ibaret, ama ortaya kayan planörler, planör fırlatan tabancalar, yazı tura kadar düzensiz görünen desenler ve hatta tam bir bilgisayar çıkabiliyor. Bu simülasyonda üç ayrı dünya var: Conway'in Hayat Oyunu ve benzeri kurallar, Wolfram'ın tek boyutlu kuralları ve Langton'ın karıncası.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/34/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/34.jpg" alt="Langton karıncası 11 839 adım sonra: ortada düzensiz siyah bir leke, lekeden sol aşağıya doğru uzanan düzenli çapraz bir şerit ve şeridin ucunda kırmızı karınca; sağ panelde otoyolun 9977. adımda başladığı yazıyor" loading="lazy"><figcaption>Langton karıncası yaklaşık 10 000 adım boyunca kaotik bir leke büyütür, sonra 104 adımlık bir döngüye girip çapraz bir otoyol inşa eder. Simülasyon otoyolun başladığı adımı 9977 olarak bulur</figcaption></figure>
</div>

### Neler var

- **Hayat Oyunu:** fareyle hücre çizme; planör, uzay gemisi, Gosper planör tabancası, R-pentomino, diehard, palamut, pulsar ve pentadekatlon desenleri; rastgele çorba; üç ızgara boyu.
- **Altı hayat benzeri kural:** Conway (B3/S23), HighLife, Tohumlar, Gece ve gündüz, Labirent, Ölümsüz; istenen B/S kuralını yazma.
- **Tek boyutlu kurallar:** 0–255 arası kural numarası, sekiz kutulu kural tablosuna tıklayarak kural kurma, tek hücreden ya da rastgele başlangıç; Wolfram sınıfı.
- **Langton karıncası ve turmitler:** RL, RLR, LLRR, LRRRRRLLR ve RRLLLRLLLRRR kuralları; otoyolun başladığı adımı kendiliğinden bulma.
- **Ölçümler:** canlı hücre sayısı, her kuşakta doğan ve ölen hücreler, desenin durağan ya da periyodik hâle geldiği kuşak; Kural 30'un orta sütunundaki 1 oranı; karıncanın başlangıca uzaklığı.
- **Üç grafik:** nüfus, doğum ve ölümler (ya da orta sütun ve uzaklık) ve rastgele çorbanın başlangıç yoğunluğuna göre bıraktığı kül.
- Hazır senaryolar, CSV ve görüntü indirme.

### Model

Hayat Oyunu'nda ölü bir hücre tam 3 canlı komşusu varsa doğar, canlı bir hücre 2 ya da 3 canlı komşusu varsa yaşar; geri kalan her durumda hücre ölür ya da ölü kalır. Bu kural kısaca B3/S23 diye yazılır. Tek boyutlu kurallarda bir hücrenin yeni değeri kendisine ve iki komşusuna bağlıdır. Üç hücrenin 8 durumu olduğundan bir kural 8 bitlik bir sayıdır:

$$a_i^{t+1} = \left\lfloor \frac{R}{2^{\,4a_{i-1}^t + 2a_i^t + a_{i+1}^t}} \right\rfloor \bmod 2,\qquad R = 0,\dots,255$$

Langton'ın karıncası beyaz karede sağa, siyah karede sola döner, karenin rengini değiştirir ve bir kare ilerler. Ekrandaki ızgaraların kenarları birbirine bağlıdır; testler ise sınırsız düzlemde yapılır.

### Doğrulama

- **Temel desenler:** blok durağan, yanıp sönen 2, pulsar 3, pentadekatlon 15 kuşakta bir kendini tekrarlıyor; planör 4 kuşakta çapraz bir hücre kayıyor.
- **Gosper tabancası:** 36 hücreyle başlıyor, 30, 60, 120 ve 240. kuşakta nüfus 41, 46, 56 ve 76: her 30 kuşakta 5 hücrelik bir planör.
- **Uzun ömürlü desenler:** R-pentomino 1103. kuşakta 116 hücreyle duruluyor, diehard 130. kuşakta yok oluyor (LifeWiki'deki değerlerle aynı).
- **Kül yoğunluğu:** 256 × 256'lık ızgarada 0,375 yoğunluklu çorbalar ortalama 0,0301 yoğunlukta duruluyor; çok büyük ızgaralarda ölçülen değer 0,0287.
- **Tek boyutlu kurallar:** Kural 30'un orta sütununun ilk 58 biti OEIS A051023 ile aynı. Kural 90'da her satırdaki 1 sayısı Gould dizisiyle (OEIS A001316) 64 satırın hepsinde aynı. Kural 184'te araç sayısı korunuyor ve akış yoğunluğa eşit çıkıyor (0,322).
- **Langton karıncası:** ilk 40 adımdaki siyah hücre sayıları OEIS A255938 ile aynı; otoyol 9977. adımda başlıyor ve her 104 adımda iki yönde 2 kare kayıyor.

### Basitleştirmeler

Ekrandaki ızgaralar sonlu ve kenarları birbirine bağlı. Sınırsız düzlemde kaçıp gidecek planörler burada geri gelip başka desenlere çarpıyor; bu yüzden R-pentomino ekranda farklı bir kuşakta ve farklı bir nüfusla durulabilir. Wolfram sınıfları kesin bir matematiksel tanım değildir, yalnızca iyi bilinen kuralların sınıfı gösterilir. Kural 184 trafiğin en kaba modelidir: hızlanma ve yavaşlama yoktur.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
