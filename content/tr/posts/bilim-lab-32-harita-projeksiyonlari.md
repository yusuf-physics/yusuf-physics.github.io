---
title: "Bilim Lab 32 · Harita Projeksiyonları: Küreyi Düzleme Açmanın Bedeli"
date: 2026-12-20T02:00:00+03:00
lastmod: 2026-12-29T01:50:00+03:00
summary: "Bir küre, yırtılmadan ya da gerilmeden düzleme açılamaz; her dünya haritası açıları, alanları ya da uzaklıkları feda eder. Yirmi beş projeksiyon (konikler dahil), haritaya çokgen çizip gerçek alanını ölçme, Türkiye için en iyi koniği bulma, UTM ve elipsoit hesapları, yan yana karşılaştırma ve tahmin oyunu. Grönland’ı ekvatora taşı ve uçağın neden kuzeye kavis yaptığını keşfet. PROJ ile karşılaştırıldı, 18 testle sınandı."
tags: ["Bilim Lab", "Coğrafya", "Haritacılık", "Simülasyon"]
category: "Uygulama"
math: true
---

> **Güncelleme (29 Aralık 2026):** Simülasyon genişletildi. On yeni projeksiyon (Lambert konform konik, Albers eşalan konik, eşuzaklık konik, Bonne, Eckert IV, Natural Earth, Kavrayskiy VII, Hammer, Aitoff, Van der Grinten), haritaya işaret koyup yol ve çokgen ölçme, 46 şehirlik katalog, dokuz yeni hazır senaryo, beş araç (yan yana karşılaştırma, konik ayarı, tahmin oyunu, UTM ve elipsoit uzaklığı, hesap makinesi), başvuru bölümü, olay günlüğü, geri alma ve paylaşım kodu eklendi. Testler 13’ten 18’e çıktı.


Bir portakal kabuğunu yırtmadan ya da germeden masaya düz yayamazsın. Dünya için de durum aynı: Gauss 1827'de, bir kürenin hiçbir parçasının açıları ve alanları birlikte koruyarak düzleme açılamayacağını kanıtladı. Bu yüzden her dünya haritası bir seçimdir. Mercator açıları korur, alanları şişirir; Gall–Peters alanları korur, şekilleri ezer; Robinson ve Winkel üçlü ikisini de biraz bozar. Bu simülasyonda yirmi beş projeksiyon arasında geçiş yapabilir, küreyi döndürebilir, bozulmayı renklerle görebilir, ülkeleri sürükleyip gerçek boyutlarını karşılaştırabilirsin.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/32/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/32.jpg" alt="Bonne projeksiyonunda kalp biçimli dünya haritası: açı bozulması mor tonlarla, kenarlara doğru koyulaşıyor; Tissot daireleri ortada yuvarlak, kenarlarda uzun elipsler; kuzeyde turuncu Grönland; sağ sütunda Grönland’ın haritada 1,000 kat göründüğü, merkez boylamı ve standart ayarlar" loading="lazy"><figcaption>Bonne projeksiyonu: alanlar her yerde doğru (Grönland × 1,000), ama açılar kenarlara doğru hızla bozulur</figcaption></figure>
</div>

### Neler var

- **25 projeksiyon, dört aile:** silindirik (Mercator, eşdikdörtgen, Miller, Lambert silindirik eşalan, Gall–Peters); yalancı silindirik ve uzlaşma (sinüzoidal, Mollweide, Robinson, Eşit Dünya, Winkel üçlü, Eckert IV, Natural Earth, Kavrayskiy VII); konik (Lambert konform, Albers eşalan, eşuzaklık konik, Bonne); azimutal ve diğerleri (azimutal eşuzaklık, Lambert azimutal, stereografik, gnomonik, ortografik, Hammer, Aitoff, Van der Grinten).
- **Döndürme ve konikler:** merkez boylamı, merkez enlemi ve eksen açısı; konik projeksiyonlarda iki standart paralel kaydırıcısı. Her projeksiyonun eğik ve enine konumları (örneğin UTM’nin temeli olan enine Mercator).
- **Bozulma:** Tissot daireleri, alan ve açı bozulması ısı haritaları; imlecin altındaki noktada kuzey–güney ve doğu–batı ölçekleri, alan çarpanı ve en büyük açı bozulması.
- **Gerçek boyut:** bir ülkeye tıklayıp küre üzerinde başka bir yere sürüklemek; alanı ve biçimi küre üzerinde aynı kalır, haritadaki boyutu değişir.
- **İşaret ve ölçüm:** haritaya istediğin kadar işaret koy, sürükle, sil. İki işaret bir yol (büyük çember uzunluğu), üç ve daha fazlası bir çokgen olur: kürede gerçek alanı, haritada göründüğü alan ve Türkiye’nin kaç katı olduğu. Seçili işaretin bozulması ve UTM koordinatı.
- **Rotalar:** büyük çember ve sabit pusula rotası; uçlar haritadan sürüklenir ya da 46 şehirlik katalogdan (15’i Türkiye’den) seçilir.
- **19 hazır senaryo:** Grönland ve Afrika, İstanbul–New York uçuşu, gnomonik, enine Mercator, Türkiye için Lambert konik, ABD’nin Albers haritası, Avrupa istatistik haritası (LAEA), BM amblemi, kalp biçimli Bonne, Van der Grinten, Bermuda Üçgeni’nin gerçek alanı, New York–Tokyo kutup rotası ve diğerleri.
- **Beş araç:** iki projeksiyonu aynı merkez ve Tissot daireleriyle **yan yana** karşılaştırma; bir ülkenin enlem bandı için en iyi standart paralelleri bulan **konik ayarı** (Türkiye, ABD, Avrupa, Rusya, Çin, Arjantin); adı gizlenmiş haritadan projeksiyonu bulduğun **tahmin oyunu**; bir noktanın UTM ve Türkiye 3°’lik TM koordinatlarını ve iki şehir arası elipsoit uzaklığını veren **UTM ve uzaklık**; harita ölçeği, Mercator büyümesi, bir noktada bozulma ve büyük çember için **hesap makinesi**.
- **Grafikler ve tablo:** merkez meridyen boyunca ölçekler, bütün projeksiyonların Goldberg–Gott bozulma ölçütleri, seçili ülkenin enleme göre görünen boyutu; büyük ülkelerin gerçek ve haritadaki boyutu.
- **Başvuru:** 25 projeksiyonun yılı, yaratıcısı, ailesi ve bugün nerede kullanıldığı; MÖ 550’den 2018’e tarihçe; Türkiye’deki koordinat sistemleri (TUREF, 3°’lik TM, UTM, ED50); altı yaygın yanlış.
- Olay günlüğü, geri alma, paylaşım kodu, sekiz soruluk “Kendin dene”, CSV ve görüntü indirme.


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

- **Sürüm 2 projeksiyonları:** on yeni projeksiyonun hepsi PROJ 9.8 (pyproj 3.8) değerleriyle 10⁻⁹ düzeyinde aynı (konikler φ₁ = 30°, φ₂ = 60°). 25 projeksiyonun ileri ve geri dönüşümü 10 000 noktada 10⁻¹¹’den küçük hatayla tutarlı.
- **Konikler:** Lambert konform konikte açı bozulması sıfır; Albers, Eckert IV, Hammer ve Bonne’de alan çarpanı 1,000000; üç koniğin ölçeği standart paralellerde tam 1.
- **En iyi paraleller:** Türkiye bandı (36°–42°) için en büyük ölçek hatasını en küçük yapan paraleller 36,89° ve 41,13°; hata ±%0,069. Altıda bir kuralının verdiği 37° ve 41°’ye çok yakın.
- **UTM ve TM:** Galata, Ankara, Van, Hatay, Sidney ve Reykjavik için UTM ve Türkiye 3° TM koordinatları PROJ ile 0,05 mm içinde, ölçek k 3·10⁻⁹ içinde aynı.
- **Elipsoit uzaklığı:** Vincenty yöntemiyle beş şehir çifti PROJ’un Geod hesabıyla 0,05 mm içinde aynı. İstanbul–New York kürede elipsoittekinden 20,27 km kısa.
- **Çokgen alanı:** sekizde bir küre tam 0,125; İstanbul–Ankara–İzmir üçgeni iki farklı yöntemle 56 429 km².

### Basitleştirmeler

Dünya bir küre kabul edilir; gerçekte kutuplarda basık bir elipsoittir ve uzaklıklar %0,5 kadar farklı olabilir (İstanbul–New York WGS84 elipsoidinde 8090 km). Sınırlar kaba ölçeklidir: küçük adalar yoktur ve alanlar resmi değerlerden %1–2 farklı olabilir. Göller kara sayılır, Hazar Denizi hariç. Kesintili projeksiyonlar (Goode, Dymaxion) yoktur. UTM, TM ve Vincenty hesapları elipsoit üzerindedir; çizim, alanlar ve diğer uzaklıklar küre üzerinde. Datum dönüşümü (ED50 → TUREF) yapılmaz.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
