---
title: "Bilim Lab 10 · Fraktallar: Sonsuz Ayrıntının Geometrisi"
date: 2026-12-16T00:45:00+03:00
lastmod: 2026-12-27T02:50:00+03:00
summary: "Altı fraktal üretici: Mandelbrot ve akrabaları, Julia, Newton havzaları, kaos oyunu ve IFS, kendi kurallarını yazabildiğin L-sistemleri, çatallanma diyagramı. Kıyıyı pergelle ölç, Feigenbaum sabitini yakala, periyot haritasını çiz; kesirli boyutu her görüntüde canlı ölç. 26 testle sınandı."
tags: ["Bilim Lab", "Matematik", "Fraktal", "Kaos", "Simülasyon"]
category: "Uygulama"
math: true
---

> **Güncelleme (27 Aralık 2026):** Simülasyon genişletildi. Üretici sayısı 3’ten 6’ya çıktı: Mandelbrot’a z³, z⁴, yanan gemi ve tricorn formülleri; ayrıca Newton havzaları (kökleri sürükle, çift tıklayarak ekle), kaos oyunu ve on IFS fraktalı (köşeleri sürükle, oranı ve seçme kuralını değiştir), kendi aksiyomunu ve kuralını yazabildiğin L-sistemleri ve sürükleyerek büyütülebilen çatallanma diyagramı eklendi. Hazır düzenek sayısı 17’den 51’e çıktı. Beş yeni araç var: kıyı paradoksu (pergel yöntemi), benzerlik boyutu ve Moran denklemi, sonsuz çevre (kar tanesi, halı, Menger süngeri), Feigenbaum hesaplayıcısı ve periyot haritası. Kutu sayma artık her görüntüde canlı yapılıyor. Katmanlar, olay günlüğü, paylaşım kodu, geri alma, boyut kataloğu, zaman çizelgesi ve sık yapılan yanlışlar da eklendi. Doğrulama testleri 14’ten 26’ya çıktı.

Bir kıyı şeridini ne kadar kısa bir cetvelle ölçersen o kadar uzun çıkar. Bir eğrelti yaprağının her yaprakçığı, yaprağın küçük bir kopyasıdır. Fraktallar, yakınlaştıkça ayrıntısı bitmeyen ve boyutu tam sayı olmayan şekillerdir. Bu simülasyonda tek satırlık bir kuraldan ($z \to z^2 + c$) doğan Mandelbrot kümesinde gezebilir, basit yeniden yazma kurallarıyla eğriler ve bitkiler büyütebilir, her birinin kesirli boyutunu ölçebilirsin.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/10/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/10.jpg" alt="Mandelbrot kümesinin deniz atı vadisi: turuncu ve mavi kıvrımlı spiraller; sağ üstte seçili nokta için Julia kümesi, sağda boyut ve seçili nokta paneli" loading="lazy"><figcaption>Deniz atı vadisi: 283 kat yakınlaştırma, sınırın ekrandaki kutu boyutu ve seçili noktanın Julia kümesi</figcaption></figure>
</div>

### Neler var

**Altı üretici**

- **Mandelbrot ve akrabaları:** $z^2+c$ ile birlikte $z^3+c$, $z^4+c$, yanan gemi ve tricorn (üç boynuz). Sürükle, tekerlekle ya da iki parmakla yakınlaştır, ok tuşlarıyla gez. Bir noktaya tıkla: yörüngesi çizilir, çeken döngünün periyodu bulunur ve sağ üstte o $c$'nin Julia kümesi belirir. On bir hazır görünüm var: deniz atı ve fil vadileri, mini Mandelbrot, periyot-3 tomurcuğu, bir milyar kat derinlikte spiral, gemi direkleri.
- **Julia kümeleri:** $c$'yi küçük Mandelbrot haritasına tıklayarak ya da sürükleyerek seç; $c$ kümenin dışına çıktığı anda Julia kümesinin toza dağıldığını gör. İstersen $c$ kendiliğinden döner. Basilika, Douady tavşanı, dendrit, Siegel diski, San Marco ve Cantor tozu hazır.
- **Newton havzaları:** bir polinomun köklerini sürükle, boş yere çift tıklayarak kök ekle (en çok 8). Renk hangi köke gidildiğini, parlaklık kaç adımda gidildiğini gösterir. Gevşetme katsayısı $a$ ile yöntemi bozabilirsin.
- **IFS ve kaos oyunu:** üçgen, kare, beşgen ve altıgen için kaos oyunu; köşeleri sürükle, köşe ekle, oranı ve “aynı köşe art arda seçilmez” gibi kuralları değiştir. Ayrıca Barnsley eğreltisi, Sierpinski halısı, Vicsek fraktalı, Heighway ejderhası, Lévy C eğrisi, ağaç ve kar kristali.
- **L-sistemleri:** on bir hazır sistem (Gosper, Peano, kare Koch adası ve çalı dahil). Aksiyomu, kuralları ve çizen harfleri kendin yaz; nesli, açıyı ve başlangıç yönünü değiştir, çizimi yavaşlatıp izle.
- **Çatallanma diyagramı:** $x \to x^2+c$ gerçek ekseni. Sürükleyerek bir aralık seç ve büyüt; bir sütuna tıkla, yörüngesini gör ve o $c$ için Julia kümesine geç. Süperkararlı noktalar işaretli.

**Her görüntüde ölçüm:** ekrandaki sınır pikselleri (ya da IFS noktaları, L-sistemi parçaları) üzerinde kutu sayma, log–log doğrusu ve boyut. Yanında yörünge grafiği, kaçış süresi dağılımı, havza payları, dönüşüm kullanım payları ya da nesil başına parça sayısı.

**Beş araç**

- **Kıyı paradoksu:** Koch eğrisini, rastgele Koch kıyısını, kesirli Brown kıyısını (Hurst üsteli $H$ ayarlı), çemberi ve kare Koch eğrisini pergelle ölç. $L(r)$ grafiğinin eğiminden $D = 1 - \text{eğim}$.
- **Benzerlik boyutu:** $N$ kopya, $1/s$ ölçek: $D = \log N/\log s$. Farklı oranlar için Moran denklemi $\sum r_i^D = 1$.
- **Sonsuz çevre:** Koch kar tanesinin çevresi sonsuza giderken alanı ilk üçgenin 8/5'ine yerleşir; Sierpinski halısının alanı sıfıra gider; Menger süngerinin hacmi sıfıra, yüzeyi sonsuza gider. Nesil nesil tablo.
- **Feigenbaum:** süperkararlı $c_k$ noktalarını Newton yöntemiyle bul, oranların 4,6692'ye yakınsamasını ve $c_\infty = -1{,}401155$'i izle.
- **Periyot haritası:** Mandelbrot kümesinin her tomurcuğunu çeken döngünün periyoduna göre boya; kümenin alanını piksel sayarak ölç.

Ayrıca: boyut kataloğu (Cantor tozundan Menger süngerine 17 fraktal, satıra tıklayınca simülasyonda açılır), doğadaki fraktallar tablosu (kıyılar, akciğer, brokoli), 1872'den bugüne zaman çizelgesi, sık yapılan yanlışlar, katmanlar, olay günlüğü, geri alma, paylaşım kodu, CSV ve PNG indirme, sekiz “Kendin dene” sorusu.

### Yöntem ve doğrulama

Kaçış sayısı yumuşatılmış olarak hesaplanıyor. Çeken döngünün periyodu, yörünge uzun süre ısıtıldıktan sonra başa dönüş aranarak bulunuyor. Newton havzaları $z \leftarrow z - a\,f/f'$ ile, $f'/f = \sum 1/(z-r_i)$ kullanılarak hesaplanıyor. Eğri boyutları Richardson'ın pergel yöntemiyle ($L(r) \propto r^{1-D}$), Julia sınırı, IFS ve bitkiler kutu sayma ile ($N(\varepsilon) \propto \varepsilon^{-D}$) ölçülüyor. 26 testin hepsi geçiyor:

- **Koch eğrisi:** 1,263 (tam $\log 4/\log 3 = 1{,}262$); 30° ve 80° açılarda $\log 4/\log(2+2\cos\theta)$ formülüyle 1,053 ve 1,644 (beklenen 1,053 ve 1,625). Sierpinski üçgeni 1,564 (1,585).
- **Kar tanesi alanı:** 12. nesilde 0,69280; tam değer $\tfrac{8}{5}\cdot\tfrac{\sqrt3}{4} = 0{,}69282$.
- **Basilika Julia kümesi:** kutu sayma 1,255 (yayımlanan 1,26835). Mandelbrot kümesinin alanı ızgara sayımıyla 1,5080 (en iyi tahmin 1,50659).
- **Periyotlar:** ana kardiyoid 1, disk 2, iki tomurcuk 3; Douady tavşanının merkezi Newton yöntemiyle $-0{,}122561 + 0{,}744862i$.
- **Newton havzaları:** $z^3-1$ için $|z|<2$ diskinde üç havzanın her biri %33,3.
- **Moran denklemi** 1,357019; **kaos oyunu** üçgende 1,600 (tam 1,585); IFS Sierpinski halısı 1,895 (1,893); kurallı kare 1,618 (altın oran: $\log \varphi$ büyümesi).
- **Kesirli Brown grafiği:** $H = 0{,}5$ için 1,452, $H = 0{,}8$ için 1,162 (beklenen $2-H$: 1,5 ve 1,2).
- **Feigenbaum:** oranlar 4,6691'e, kaosun başladığı nokta −1,401155'e yakınsıyor; lojistik haritayla bağ $r = 2{,}9900$ doğru. $z^3+c$ kümesi 400 noktanın 400'ünde simetrik.

### Kaynaklar

- B. B. Mandelbrot, [“How long is the coast of Britain?”](https://doi.org/10.1126/science.156.3775.636), *Science* 156, 636 (1967); *The Fractal Geometry of Nature* (1982).
- K. Falconer, *Fractal Geometry: Mathematical Foundations and Applications* (2014). H.-O. Peitgen, H. Jürgens, D. Saupe, *Chaos and Fractals* (2004).
- M. F. Barnsley, *Fractals Everywhere* (1988). J. E. Hutchinson, [“Fractals and self-similarity”](https://doi.org/10.1512/iumj.1981.30.30055), *Indiana Univ. Math. J.* 30, 713 (1981).
- P. Prusinkiewicz, A. Lindenmayer, [*The Algorithmic Beauty of Plants*](http://algorithmicbotany.org/papers/#abop) (1990).
- M. Shishikura, [“The Hausdorff dimension of the boundary of the Mandelbrot set and Julia sets”](https://doi.org/10.2307/120987), *Ann. Math.* 147, 225 (1998).
- M. J. Feigenbaum, [“Quantitative universality for a class of nonlinear transformations”](https://doi.org/10.1007/BF01020332), *J. Stat. Phys.* 19, 25 (1978).

### Basitleştirmeler

Hesaplar 64 bit kayan noktalı sayılarla yapıldığı için yaklaşık $10^{13}$ kattan sonra görüntü bozulur. Ekranda ölçülen boyut, ekranın çözünürlüğüyle sınırlı bir tahmindir: yakınlaştırdıkça ve görüntü değiştikçe değişir. Kaos oyununda kural koyunca boyut kesin bir formülle değil, sayısal olarak bulunur. Ölçülen boyutlar sonlu nesil ve sonlu çözünürlükten dolayı tam değerden yüzde birkaç sapabilir. Bitkideki dallanma kuralı doğadaki bir bitkinin modeli değil, kendine benzerliğin bir örneğidir.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
