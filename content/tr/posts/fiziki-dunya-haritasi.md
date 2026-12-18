---
title: "Fiziki Dünya Haritası: Döndürülebilir 3B Küre ve Projeksiyonlar"
date: 2026-12-08T19:30:00+03:00
summary: "Dağları, okyanus çukurlarını ve kıta sahanlıklarını gösteren topoğrafik ve batimetrik dünya haritası. Küre olarak döndürülür, istenen yere yakınlaşılır, 3B arazi ve yükselti profili çıkarılır; 27 harita projeksiyonu karşılaştırılır."
tags: ["Coğrafya", "Fiziki Coğrafya", "Harita", "Uygulama"]
category: "Uygulama"
simulasyon: "arac"
---

Dünyanın fiziki yüzünü keşfetmek için hazırladığım etkileşimli bir harita. Kara yükseltisi ve deniz derinliği renk kuşaklarıyla (hipsometrik renkler) ve gölgelendirmeyle gösterilir. Harita bir **küre** olarak açılır: fareyle döndürülür, tekerlekle istenen yere yakınlaşılır, sağ tık ile eğilerek dağlar **üç boyutlu** izlenir. Yakınlaştıkça ayrıntı artar; Everest'in buzul vadileri ya da Kapadokya'nın vadileri metre çözünürlüğe yakın yükselti verisiyle görünür.

<div class="app-actions">
<a class="pdf-card" href="/harita/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/></svg></span>
  <span class="pdf-text"><strong>Haritayı aç</strong><small>Tarayıcıda çalışır · "Uygulamayı kur" ile bilgisayara kurulur</small></span>
</a>
<a class="pdf-card" href="/harita/Fiziki-Dunya-Haritasi.zip" download>
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg></span>
  <span class="pdf-text"><strong>Bilgisayar için indir (ZIP)</strong><small>Windows, macOS, Linux · 4,5 MB</small></span>
</a>
</div>

<div class="app-shots">
  <figure><img src="/harita/ekran/1-kure.jpg" alt="Dünya küresi: Avrupa, Afrika ve Asya, okyanus adlarıyla" loading="lazy"><figcaption>Küre</figcaption></figure>
  <figure><img src="/harita/ekran/2-turkiye.jpg" alt="Türkiye'nin fiziki haritası: dağlar, göller, nehirler" loading="lazy"><figcaption>Türkiye</figcaption></figure>
  <figure><img src="/harita/ekran/3-profil.jpg" alt="Everest çevresi 3B arazi ve yükselti profili" loading="lazy"><figcaption>3B arazi ve profil</figcaption></figure>
  <figure><img src="/harita/ekran/4-projeksiyon.jpg" alt="Ortografik projeksiyonda dünya" loading="lazy"><figcaption>Projeksiyonlar</figcaption></figure>
</div>

### Neler var

- **Çembersel küre görünümü:** Dünya gerçek bir küre gibi döner; istenirse kendiliğinden döner. Tek tıkla düz (Mercator) görünüme geçilir.
- **Topoğrafya ve batimetri:** −11.000 m'den +8.849 m'ye kadar renk ölçeği; okyanus ortası sırtları, çukurlar ve kıta sahanlıkları görünür. Güneşin geliş yönü ve gölge şiddeti ayarlanabilir.
- **3B arazi:** Yükselti abartısı 1–5 kat arasında seçilir.
- **Yükselti okuma:** İmlecin altındaki noktanın enlemi, boylamı ve yükseltisi (ya da derinliği) sürekli gösterilir. Haritaya tıklanınca o noktanın bilgisi açılır.
- **Yükselti profili:** İki nokta seçilir, aralarındaki büyük daire boyunca kesit çizilir. Uzunluk, en yüksek ve en alçak nokta, toplam tırmanış ve iniş hesaplanır.
- **Adlar:** 270'e yakın Türkçe fiziki coğrafya adı: okyanuslar, denizler, boğazlar, okyanus çukurları, 8000'likler ve kıta zirveleri, volkanlar, dağ sıraları, platolar, çöller, ovalar, nehirler, göller, adalar, buzullar ve şelaleler. Her ada tıklanınca kısa bir açıklama gelir. Arama kutusu adla ya da koordinatla (ör. `39.9, 32.8`) çalışır.
- **Katmanlar:** Nehirler ve göller, kıyı çizgileri, ülke sınırları, enlem–boylam ağı (dönenceler ve kutup daireleri dahil). Altlık olarak fiziki doku, uydu görüntüsü (Esri) ya da topoğrafik harita (OpenTopoMap) seçilebilir.
- **Projeksiyonlar:** Aynı fiziki doku 27 projeksiyonda gösterilir:
  - azimutal: ortografik, uydu perspektifi, stereografik, gnomonik, azimutal eşit uzaklık, Lambert eşit alan
  - silindirik: Mercator, transvers Mercator, Miller, Gall–Peters, eşdikdörtgen
  - psödosilindirik ve uzlaşma: Mollweide, Robinson, Equal Earth, Winkel Tripel, Natural Earth, Eckert IV, sinüzoidal
  - kesintili: Goode, Waterman kelebek
  - konik: Albers, Lambert
  - diğer: Aitoff, Hammer, Van der Grinten, Bonne, Armadillo

  Her biri sürüklenerek döndürülür. Kısa açıklamalar projeksiyonun neyi koruyup neyi bozduğunu anlatır. **Tissot göstergeleri** alan ve şekil bozulmasını görünür kılar. Görüntü PNG olarak kaydedilebilir.

### Veri kaynakları

- Yükselti ve derinlik: [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/), yani SRTM, GMTED2010, ETOPO1 ve diğer açık veri setlerinin birleşimi.
- Nehirler ve göller: OpenStreetMap ([geo-maps](https://github.com/simonepri/geo-maps), ODbL).
- Kıyılar ve sınırlar: Natural Earth ([world-atlas](https://github.com/topojson/world-atlas)).
- Çizim: [MapLibre GL](https://maplibre.org) (küre) ve [D3](https://d3js.org) (projeksiyonlar).

İnternet yokken ayrıntılı karolar yüklenmez. Bu durumda dünya yükseltisinden üretilmiş 4096×2048 piksellik fiziki doku, projeksiyonlar, nehirler, göller ve adlar çalışmaya devam eder. ZIP sürümünde Windows'ta `Baslat (Windows).bat` dosyasına çift tıklamak yeterlidir: küçük bir yerel sunucu açılır ve harita tarayıcıda gösterilir. macOS ve Linux'ta `baslat.command` kullanılır; bunun için Python 3 gerekir.

Kaynak kodu [GitHub'da](https://github.com/yusuf-physics/yusuf-physics.github.io/tree/main/static/harita) duruyor.
