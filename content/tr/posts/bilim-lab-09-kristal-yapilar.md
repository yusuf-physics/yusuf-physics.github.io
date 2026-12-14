---
title: "Bilim Lab 09 · Kristal Yapılar: Atomlar Nasıl İstiflenir?"
date: 2026-12-15T01:05:00+03:00
summary: "Dokuz yapı tipinde 13 kristali döndürülebilir 3B birim hücre olarak incele: doluluk oranı, koordinasyon sayısı, Miller düzlemleri, ABC ve ABAB katmanları, kafes sabitinden yoğunluk ve X-ışını toz kırınım deseni."
tags: ["Bilim Lab", "Kimya", "Kristalografi", "X-ışını kırınımı", "Simülasyon"]
category: "Uygulama"
math: true
---

Bir tuz tanesi, bir bakır tel ya da bir elmas, aynı küçük atom kutusunun her yönde milyarlarca kez tekrarlanmasıdır. Bu simülasyonda o kutuyu, yani birim hücreyi, elinde döndürebilir, atomları büyütüp küçültebilir, kristal düzlemlerini kesebilirsin. Atomların istiflenme biçiminin yoğunluğu ve sertliği nasıl belirlediğini, X-ışınlarının çizdiği parmak izine nasıl yansıdığını görürsün.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/09/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/09.jpg" alt="Mor sodyum ve yeşil klor iyonlarından oluşan kübik NaCl birim hücresi; içinden geçen kırmızı üçgen bir (111) düzlemi" loading="lazy"><figcaption>Kaya tuzu (NaCl): (111) düzlemi yalnız Na⁺ iyonlarından geçiyor</figcaption></figure>
</div>

### Neler var

- **13 kristal, 9 yapı tipi:** polonyum (basit kübik), demir ve tungsten (HMK), bakır, alüminyum ve altın (YMK), magnezyum (sıkı paketli altıgen), NaCl, CsCl, elmas, silisyum, ZnS ve grafit.
- **3B birim hücre:** sürükleyerek döndür, 1–3 hücreye büyüt, atom boyutunu “birbirine değen kürelere” kadar artır. Bir atoma tıklayınca en yakın komşuları ve komşu kabukları görünür.
- **Miller düzlemleri:** (100), (110), (111) ve altıgen yapılarda bazal düzlem; düzlem aralığı ve Bragg açısı birlikte.
- **Sıkı paket katmanları:** bakırda [111] boyunca ABCABC, magnezyumda ABAB dizilişi renklerle.
- **Grafikler:** 13 kristalin doluluk oranı, seçili atomun komşu kabukları, hesaplanan ve ölçülen yoğunluk.
- **X-ışını toz kırınımı:** Cu Kα, Mo Kα ya da istediğin dalga boyunda desen; tepe tablosu (hkl, d, 2θ, şiddet, çokluk), sönen yansımalar ve iki kristali üst üste karşılaştırma.

### Yöntem ve doğrulama

Her yapı birim hücre vektörleri ve atomların hücre içindeki kesirli konumlarıyla tanımlı. Doluluk oranı $\varphi = Z\cdot\tfrac{4}{3}\pi r^3/V$, kırınım tepeleri Bragg yasası $n\lambda = 2d\sin\theta$ ve yapı faktörü $F_{hkl}=\sum_j f_j\,e^{2\pi i(hx_j+ky_j+lz_j)}$ ile hesaplanıyor.

- **Doluluk oranı:** genel kod basit kübik, HMK, YMK ve elmas için 0,5236 / 0,6802 / 0,7405 / 0,3401 veriyor; formüller π/6, √3π/8, π/(3√2) ve √3π/16 ile dört basamakta aynı. İdeal c/a oranlı sıkı paketli altıgen de 0,7405 ve 12 eşit komşu veriyor.
- **Koordinasyon:** komşu sayımı dokuz yapının hepsinde ders kitabı değerini buluyor (6, 8, 12, 12, 6, 8, 4, 4, 3).
- **Yoğunluk:** yalnız kafes sabitinden hesaplanan yoğunluk, 12 kristalin ölçülen yoğunluğuyla %1 içinde uyuşuyor: demir 7,874 / 7,874, bakır 8,935 / 8,935, tungsten 19,254 / 19,25, NaCl 2,164 / 2,17 g/cm³. En büyük fark ZnS'de (%0,9).
- **Avogadro sayısı:** demirin kafes sabiti ve yoğunluğundan 6,0223×10²³ çıkıyor (tanım 6,0221×10²³).
- **Kırınım:** Cu Kα ile bakırın (111) tepesi 43,32°, demirin (110) tepesi 44,67°, silisyumun (111) tepesi 28,44°, grafitin (002) tepesi 26,55°'de. YMK'de karışık indisli, HMK'de h+k+l'si tek ve elmasta (200) yansımaları sönüyor. Hesaplanan bakır şiddetleri (111):(200):(220) = 100:46:21.

Kafes sabitleri AMCSD, WebElements, Wikipedia'daki kafes sabiti tablosu ve yayımlanmış tablolardan alındı; kaynakları simülasyonun “Yöntem” bölümünde tek tek listelendi. Magnezyumun kafes sabitleri, Cs⁺ ve Zn²⁺ iyon yarıçapları, ZnS yoğunluğu ve Cu dışındaki beklenen 2θ değerleri kaynaktan doğrudan kontrol edilmedi.

### Basitleştirmeler

Atomlar sert küreler. Metallerde yarıçap en yakın komşu uzaklığının yarısı, iyonik kristallerde Shannon iyon yarıçapları. Kırınımda atom saçılma çarpanı nitel bir üstel yaklaşım (f ≈ Z·e^(−3,5 s²)), sıcaklık titreşimi tek bir Debye–Waller çarpanı (B = 0,5 Å²). Bu yüzden tepe konumları kesin, şiddetler yaklaşıktır. Kristal kusurları, ısıl genleşme ve tane boyutundan gelen tepe genişlemesi modelde yok.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
