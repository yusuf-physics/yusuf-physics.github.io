---
title: "Bilim Lab 32 · Harita Projeksiyonları: Küreyi Düzleme Açmanın Bedeli"
date: 2026-12-20T02:00:00+03:00
summary: "Bir küre, yırtılmadan ya da gerilmeden düzleme açılamaz; her dünya haritası açıları, alanları ya da uzaklıkları feda eder. On beş projeksiyon arasında geçiş yap, bozulmayı renklerle gör, Grönland'ı ekvatora taşı ve uçağın neden kuzeye kavis yaptığını keşfet."
tags: ["Bilim Lab", "Coğrafya", "Haritacılık", "Simülasyon"]
category: "Uygulama"
math: true
---

Bir portakal kabuğunu yırtmadan ya da germeden masaya düz yayamazsın. Dünya için de durum aynı: Gauss 1827'de, bir kürenin hiçbir parçasının açıları ve alanları birlikte koruyarak düzleme açılamayacağını kanıtladı. Bu yüzden her dünya haritası bir seçimdir. Mercator açıları korur, alanları şişirir; Gall–Peters alanları korur, şekilleri ezer; Robinson ve Winkel üçlü ikisini de biraz bozar. Bu simülasyonda on beş projeksiyon arasında geçiş yapabilir, küreyi döndürebilir, bozulmayı renklerle görebilir, ülkeleri sürükleyip gerçek boyutlarını karşılaştırabilirsin.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/32/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/32.jpg" alt="Mercator dünya haritası: kuzeyde turuncu renkte Grönland Afrika büyüklüğünde görünüyor; aynı Grönland'ın ekvatora taşınmış kopyası Afrika'nın batısında, Brezilya kıyısında küçük kırmızı bir leke; sağ sütunda kopyanın haritada 1,02 kat, kendi yerindeyken 16,5 kat büyük göründüğü yazıyor" loading="lazy"><figcaption>Mercator'da Grönland (turuncu) Afrika kadar büyük görünür. Aynı Grönland ekvatora taşınınca (kırmızı) gerçek boyutuna iner: kendi yerinde 16,5 kat, ekvatorda 1,02 kat</figcaption></figure>
</div>

### Neler var

- **15 projeksiyon:** Mercator, eşdikdörtgen, Miller, Lambert silindirik eşalan, Gall–Peters, sinüzoidal, Mollweide, Robinson, Eşit Dünya (Equal Earth), Winkel üçlü, azimutal eşuzaklık, Lambert azimutal eşalan, stereografik, gnomonik ve ortografik.
- **Döndürme:** haritayı sürükleyerek ya da sürgülerle merkez boylamı, merkez enlemi ve ekseni değiştirmek; her projeksiyonun eğik ve enine konumları (örneğin UTM'nin temeli olan enine Mercator).
- **Bozulma:** Tissot daireleri (küre üzerindeki eşit dairelerin haritadaki görüntüsü), alan ve açı bozulması ısı haritaları; imlecin altındaki noktada kuzey–güney ve doğu–batı ölçekleri, alan çarpanı ve en büyük açı bozulması.
- **Gerçek boyut:** herhangi bir ülkeye tıklayıp küre üzerinde başka bir yere sürüklemek. Ülkenin alanı ve biçimi küre üzerinde aynı kalır; haritadaki boyutunun nasıl değiştiği görülür.
- **Rotalar:** iki nokta arasında büyük çember (en kısa yol) ve sabit pusula rotası (loksodrom); uzaklıklar ve yönler.
- **Üç grafik:** merkez meridyen boyunca ölçekler; bütün projeksiyonların küre üzerindeki ortalama açı ve alan bozulması (Goldberg–Gott ölçütleri); seçili ülkenin enleme göre haritada görünen boyutu.
- **Gerçek boyutlar tablosu:** büyük ülkeler ve Afrika'nın gerçek alanı ve seçili haritada göründüğü kat.
- Hazır senaryolar, CSV ve görüntü indirme.

### Model

Her projeksiyon birim küre için kapalı formüllerle yazıldı; örneğin Mercator ve Mollweide:

$$x = \lambda,\quad y = \ln\tan\left(\frac{\pi}{4} + \frac{\varphi}{2}\right);\qquad x = \frac{2\sqrt2}{\pi}\lambda\cos\theta,\quad y = \sqrt2\sin\theta,\quad 2\theta + \sin 2\theta = \pi\sin\varphi$$

Bir noktadaki bozulma, projeksiyonun sayısal türevlerinden bulunur:

$$h = \left|\frac{\partial(x,y)}{\partial\varphi}\right|,\quad k = \frac{1}{\cos\varphi}\left|\frac{\partial(x,y)}{\partial\lambda}\right|,\quad s = ab,\quad \sin\frac{\omega}{2} = \frac{a-b}{a+b}$$

Harita, her piksel için ters dönüşüm yapılıp ülkelerin 0,2°'lik maskesine bakılarak boyanır; kıyılar, rotalar ve Tissot daireleri vektör olarak çizilir. Ülke sınırları Natural Earth'ün 1:110 milyon ölçekli verisidir.

### Doğrulama

- **PROJ ile karşılaştırma:** 15 projeksiyonun hepsi, PROJ 9.8 kütüphanesinin aynı noktalar için verdiği değerlerle 10⁻⁹ düzeyinde aynı (Robinson'da tablonun ara değerlemesi yüzünden 2,5·10⁻⁷). İstanbul merkezli azimutal eşuzaklık ve enine Mercator da PROJ ile aynı.
- **Ters dönüşüm:** 6000 rastgele noktada ileri ve geri dönüşümün hatası 10⁻¹¹'den küçük (Winkel üçlüde Newton yöntemiyle).
- **Açı ve alan:** Mercator ve stereografikte açı bozulması sıfır, altı eşalan projeksiyonda alan çarpanı 1 (fark 10⁻⁶'dan küçük). Mercator'da 60° enleminde ölçek 2, alan 4.
- **Küresel bozulma ölçütleri:** sekiz projeksiyonun açı (I) ve alan (A) bozulması Goldberg ve Gott'un (2007) tablosuyla iki basamakta aynı; örneğin Winkel üçlü 0,49 / 0,22, Mollweide 0,77 / 0 (tabloda 0,76 / 0).
- **Uzaklıklar:** İstanbul–New York büyük çember uzaklığı 8069,80 km, İstanbul–Tokyo 8944,49 km; PROJ'un aynı küre üzerindeki hesabıyla aynı. Sabit pusula rotası 8660,76 km; formül ve yolu 20 000 parçaya bölerek toplama aynı sonucu veriyor.
- **Alanlar:** Türkiye 795 136, Grönland 2 186 624, Rusya 16 926 386 km²; PROJ'un aynı çokgenler için verdiği alanlarla birebir aynı.
- **Grönland ve Afrika:** Afrika gerçekte 13,7 kat büyük; Mercator'da Grönland'ın 0,93 katı görünüyor.

### Basitleştirmeler

Dünya bir küre kabul edilir; gerçekte kutuplarda basık bir elipsoittir ve uzaklıklar %0,5 kadar farklı olabilir (İstanbul–New York WGS84 elipsoidinde 8090 km). Sınırlar kaba ölçeklidir: küçük adalar yoktur ve alanlar resmi değerlerden %1–2 farklı olabilir. Göller kara sayılır, Hazar Denizi hariç. Konik ve kesintili projeksiyonlar yoktur.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
