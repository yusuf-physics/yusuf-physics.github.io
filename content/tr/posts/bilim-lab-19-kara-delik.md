---
title: "Bilim Lab 19 · Kara Delik Işın İzleme: Diskin Arkası Neden Üstte Görünür?"
date: 2026-12-18T00:53:00+03:00
summary: "Schwarzschild kara deliğinin çevresindeki ince birikim diskini her pikselden ışın göndererek hesaplayan bir simülasyon. Foton küresi, 3√3 M'lik gölge, Doppler ışınlaması, kütleçekimsel kırmızıya kayma, Einstein halkası ve ISCO; M87* ve Sgr A* gölge büyüklükleri EHT ölçümleriyle karşılaştırmalı."
tags: ["Bilim Lab", "Fizik", "Kara delik", "Simülasyon"]
category: "Uygulama"
math: true
---

Bir kara deliğin yanından geçen ışık düz gitmez. Bu yüzden ince bir birikim diski, kara deliğin yanında tuhaf görünür: diskin arkada kalan kısmı kara deliğin üstünde ve altında bir yay olarak belirir, gölgenin çevresinde ince bir ışık halkası oluşur, bize doğru dönen taraf öbür taraftan onlarca kat parlaktır. Bu simülasyon her pikselden geriye bir ışık ışını gönderip genel göreliliğin denklemlerine göre büker; ekranda gördüğün şey çizilmiş bir resim değil, hesaplanmış bir görüntüdür.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/19/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/19.jpg" alt="Yıldızlı siyah arka planda ışın izlemeyle hesaplanmış kara delik: ortada siyah gölge ve kesikli gölge sınırı, önden geçen kahverengi-beyaz ince disk, diskin arka tarafı gölgenin üstünde büyük bir yay ve altında daha küçük bir yay olarak görünüyor; sol taraf daha parlak. Sağda gölge çapı 10,38 M, ışınlama oranı 72 kat, g aralığı 0,48–1,39 ve ayar kaydırıcıları" loading="lazy"><figcaption>“Luminet 1979” senaryosu: 80° eğim, gözlemci 1000 M uzakta, disk 6–20 M. Bize doğru dönen sol taraf mavimsi beyaz, uzaklaşan sağ taraf koyu turuncu; gölgenin görünen çapı 10,38 M</figcaption></figure>
</div>

### Neler var

- **Işın izlenmiş görüntü:** siyah gölge, ince disk, diskin kütleçekimle bükülmüş arka yüzü ve gölgeyi saran ince foton halkaları. Önce kaba, sonra tam çözünürlükte tamamlanır; disk dönerken akıcı kalır.
- **Ayarlar:** eğim (0–90°), gözlemci uzaklığı, görüş alanı, diskin iç ve dış kenarı, iç diskin sıcaklığı, pozlama ve dönme hızı. Renk kayması için üç seçenek: Doppler + kütleçekim, yalnız kütleçekim, kayma yok. Işık bükülmesini kapatıp “düz uzay”la karşılaştırma.
- **Gökyüzü:** bükülen yıldız alanı, gök ızgarası ve kara deliğin tam arkasında bir Einstein halkası oluşturan parlak kaynak.
- **Altı hazır senaryo:** Luminet 1979 (80°), neredeyse yandan (88°), tepeden, M87* yönelimi (17°), Einstein halkası, düz uzay karşılaştırması.
- **Gerçek ölçek:** M87*, Sgr A*, Cygnus X-1 ya da bir Güneş kütlesi için M'nin uzunluğu, iç kenar yörünge süresi ve Dünya'dan görülen gölge büyüklüğü.
- **Foton ve parçacık paneli:** ışınları seçilen etki parametresiyle fırlat; yakalanma, foton küresinde dolanma ve sapma açısı. Kütleli parçacıkta günberi kayması, ISCO ve içe dalış.
- **Grafikler:** görüntünün orta çizgisi boyunca ölçülen g ve parlaklık, sapma açısı ve etki parametresi (zayıf alan formülüyle), etkin potansiyel.
- **EHT tablosu:** M87* ve Sgr A* için öngörülen gölge çapı ve ölçülen halka.
- CSV ve görüntü indirme.

### Model

Birimler $G = c = M = 1$. Işık merkezden geçen bir düzlemde kalır; $u = 1/r$ için yörünge denklemi

$$\frac{d^2u}{d\varphi^2} + u = 3Mu^2$$

Bu denklem, kritik değer çevresinde sıklaşan 1200 etki parametresi için RK4 ile bir kez çözülüp tabloya yazılıyor. Her pikselde ışının disk düzlemini kestiği açılar bulunup tablodan yarıçap okunuyor. Diskten gelen ışığın frekans oranı, foton enerjisi ve açısal momentumu korunduğu için kesin:

$$g = \frac{\nu_\mathrm{göz}}{\nu_\mathrm{yay}} = \frac{\sqrt{1-3M/r}}{1-\Omega\lambda},\qquad \Omega = \sqrt{M/r^3},\qquad I_\mathrm{göz} = g^4 I_\mathrm{yay}$$

Disk akısı Page ve Thorne (1974) formülüyle, renk Planck eğrisinin CIE renk eşleme fonksiyonlarıyla çarpılmasıyla hesaplanıyor.

### Doğrulama

- **Kritik etki parametresi:** yakalanma sınırı 5,19615 M ($3\sqrt3$). Foton küresi 3,00000 M.
- **Zayıf alan:** b = 1000 M'de $\delta\,b/4M$ = 1,00296 (ikinci mertebe formül 1,00295). Güneş kenarında sapma 1,7512″.
- **Güçlü alan:** b = 6 M'de RK4 ve bağımsız integral aynı sonucu veriyor: 98,5137°.
- **ISCO:** 6,00000 M, L = 3,4641 M; birikim verimi %5,719 ($1-\sqrt{8/9}$).
- **Page–Thorne akısı:** sayısal integral ile kapalı biçim 1,00000 oranında örtüşüyor; tepe 9,55 M.
- **Einstein halkası:** 10⁴ M uzaktaki gözlemci için 0,02015 rad, zayıf alan tahminiyle aynı.
- **Merkür:** RK4 ile günberi kayması yüzyılda 42,98″.
- **Gölgeler:** M87* için 39,7 µas (EHT halkası 42 ± 3 µas), Sgr A* için 53,3 µas (EHT gölgesi 48,7 ± 7,0, halkası 51,8 ± 2,3 µas).
- Işın tablosundaki en büyük bağıl yarıçap hatası 1,9·10⁻⁴; integratörün korunan büyüklükteki kayması 10⁻¹³.

### Basitleştirmeler

Kara delik dönmüyor (Schwarzschild, Kerr değil). Disk geometrik olarak ince ve opak, akısı kara cisim kabul ediliyor; sarmal doku yalnızca görsel. Gerçek M87* ve Sgr A* çevresindeki madde ince bir disk değil, radyo dalgalarında görülen sıcak ve seyrek plazma; bu yüzden görüntü EHT fotoğraflarıyla birebir karşılaştırılamaz. Işığın yol süresi (zaman gecikmesi) hesaba katılmıyor; yıldızlar sonsuzda kabul ediliyor.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
