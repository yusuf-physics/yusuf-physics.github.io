---
title: "Bilim Lab 61 · Özel Görelilik: Uzay-Zaman Çizgesi, İkizler, Müonlar ve GPS"
date: 2027-01-01T01:20:00+03:00
summary: "Minkowski uzay-zaman çizgesinde olaylar, dünya çizgileri ve ışık konileri kur, çerçeveyi değiştir ve Lorentz dönüşümünü canlı izle: eşzamanlılık değişir, saatler yavaşlar, cetveller kısalır, aralık hiç değişmez. On iki hazır düzen (trendeki lamba, ikiz paradoksu, garaj paradoksu, Bell’in uzay gemileri, Rindler ufku, müonun yolculuğu…) ve altı araç: göreli gökyüzü, Doppler ve ışıktan hızlı görünen jetler, 1 g ile yıldızlararası yolculuk, parçacık enerjileri, kozmik müonlar ve uydu saatleri. 17 testle sınandı."
tags: ["Bilim Lab", "Fizik", "Simülasyon"]
category: "Uygulama"
math: true
---

Işık hızına yakın giden birinin saati bizim için yavaş işler, onun için de bizimki. İkisi de doğrudur, çünkü iki gözlemci “şimdi”yi farklı yerden keser. Özel görelilik bu tür paradoksları tek bir çizgeyle çözer: uzay ve zamanı birlikte çizen Minkowski çizgesi. Bu laboratuvarda olayları ve dünya çizgilerini bu çizgeye yerleştiriyor, sonra çerçeveyi bir kaydırıcıyla değiştiriyorsun. Olaylar kendi hiperbolleri üzerinde kayar; ışık 45° çizgisinde kalır.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/61/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · kurulum gerekmez</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/61.jpg" alt="Minkowski çizgesinde ikiz paradoksu: dikey mavi çizgi Dünya’daki ikiz, kırık kırmızı çizgi 0,8c ile gidip dönen ikiz; aralarında yıllık ışık sinyalleri" loading="lazy"><figcaption>İkiz paradoksu: Dünya’da 10 yıl, gezgin için 6 yıl</figcaption></figure>
</div>

### Neler var

- **Uzay-zaman çizgesi:** olaylar, dünya çizgileri, ışık konisi, eş aralık hiperbolleri, ikinci çerçevenin eğik eksenleri ve ızgarası, eşzamanlılık çizgileri, saat çentikleri, ışık sinyalleri ve Rindler ufku. Çerçeve kaydırıcıyla değişir ya da “yavaşça değiştir” düğmesi çerçeveyi hızlılığa göre yumuşakça döndürür.
- **Fareyle kur:** olay ekle ve sürükle, iki yöne ışık atımı yolla, boş yere tıklayıp yeni cisim ekle; kaydır, Ctrl + tekerlekle yakınlaş. Cisimler sabit hızlı, sabit öz ivmeli ya da gidip dönen olabilir; boyu olan cisimler şerit olarak çizilir.
- **Canlı göstergeler:** seçili çerçevede o anki “dünya” şeridi (cisimlerin konumu ve saatleri), öz zaman ve hız grafikleri, olay tablosu (iki çerçevede t, x) ve seçili iki olayın aralığı, öz uzaklığı ya da öz zamanı, sıraları ve ikisini aynı anda gören çerçeve.
- **On iki hazır düzen:** olaylar ve ışık konisi, trendeki lamba, zaman genişlemesi, uzunluk kısalması, garaj (merdiven–ahır) paradoksu, ikiz paradoksu, sabit ivme ve Rindler ufku, Bell’in uzay gemileri, hızların toplanması, müonun yolculuğu, nedensellik ve boş çizge. Birimler ışık yılı, ışık saniyesi, km ya da metre.
- **Altı araç:** **göreli gökyüzü** (3000 yıldızın sapınması, Doppler rengi ve parlaklığı; kozmik mikrodalga ardalanın önde ve arkada sıcaklığı); **Doppler ve jetler** (boyuna ve enine Doppler, kayan Balmer ve sodyum çizgileri, M87 ile GRS 1915+105’in ışıktan hızlı görünen jetleri); **yıldızlararası yolculuk** (Proxima’dan Andromeda’ya 1 g ile; gemi ve Dünya zamanı, fotonlu roketin kütle oranı, alınan sinyaller); **enerji ve momentum** (elektrondan “Oh-My-God” kozmik ışınına hız–enerji eğrisi, çarpıştırıcı ile sabit hedefin √s’si, bozunma uzunlukları); **müonlar** (atmosferde hayatta kalma, Frisch–Smith düzeni); **uydu saatleri** (ISS, GPS, Galileo, yerdurağan, Ay; Hafele–Keating sonuçları).
- **Başvuru:** formüller, gündelik hızlarda γ − 1 ve günlük zaman farkı, Fizeau’dan optik atom saatlerine on bir deney, sözlük, Galileo’dan GPS’e tarihçe, altı yaygın yanlış ve gündelik hayatta görelilik (GPS, altının rengi, elektron mikroskobu).
- **Sekiz bölümlük teori**, sekiz “kendin dene” sorusu, paylaşım kodu, geri alma, CSV ve görüntü indirme.

### Model

**Lorentz dönüşümü.** $c = 1$ birimlerinde, $x$ yönünde $\beta$ hızıyla giden çerçeve için

$$t' = \gamma(t - \beta x),\qquad x' = \gamma(x - \beta t),\qquad \gamma = \frac{1}{\sqrt{1-\beta^2}} .$$

Çizge her an seçili çerçevede çizilir; aralık $s^2 = \Delta t^2 - \Delta x^2$ bütün çerçevelerde aynıdır.

**Sabit öz ivme.** Öz ivmesi $a$ olan cisim hiperbol izler: $t = \sinh(a\tau)/a$, $x = (\cosh(a\tau) - 1)/a$. Yolculuklar hızlanma, isteğe bağlı sabit hız ve yavaşlama evrelerinden kurulur; gidip dönen yolculukta bu dizinin tersi eklenir.

**Doppler ve sapınma.** Alınan frekans $f = f_0/[\gamma(1-\beta\cos\theta)]$; hareket eden gözlemcinin gördüğü yön $\cos\theta' = (\cos\theta + \beta)/(1+\beta\cos\theta)$. Yıldız renkleri kara cisim tayfının CIE renk eşleme fonksiyonlarıyla sRGB’ye çevrilmesinden gelir; parlaklık $D$ kaymış tayfın görünür ışıkta toplanmasıyla hesaplanır.

**Saatler.** Yerden uzaktaki bir saatin günlük kayması zayıf alan yaklaşımıyla $\Delta f/f \approx -v^2/2c^2 + (GM/R_⊕ - GM/r)/c^2$; dairesel yörüngede $v^2 = GM/r$.

### Doğrulama

- **Aralık:** 2000 rastgele olay çiftinde dönüşümden sonra $s^2$ en çok $2{,}4\times10^{-13}$ oranında değişiyor; iki dönüşümün bileşimi, hızları göreli toplanan tek dönüşümle $2\times10^{-12}$ içinde aynı.
- **Eşzamanlılık:** (0, 0) ile (1, 3) olaylarının sırası tam $\beta = 1/3$’te değişiyor.
- **Doppler:** $\beta = 0{,}6$’da yaklaşan kaynak için çarpan 2, enine 0,8 ($1/\gamma$). $\beta = 0{,}9$’da yıldızların %95,05’i ileri yarıküreye toplanıyor (kesin değer %95).
- **Yolculuk:** 1 g ile Andromeda’ya tek yön gemi zamanı 28,63 yıl, analitik formülle aynı. Proxima’ya gidiş-dönüş gemide 7,08, Dünya’da 11,75 yıl. Dünya çizgisi boyunca sayısal $\int d\tau$ hatası $4\times10^{-8}$.
- **İkiz paradoksu** (0,8c, 4 ışık yılı): Dünya’da 10, gezginde 6 yıl; gezgin Dünya’dan tam 10 sinyal alıyor.
- **CERN müon halkası (1977):** $\gamma = 29{,}33$ ve ölçülen 64,419 ile 64,368 µs’den öz ömür 2,1964 ve 2,1946 µs (durgun müon 2,1970 µs).
- **Müonlar:** $\beta = 0{,}995$ ile 1917 m yol alan müonların %74,7’si hayatta kalıyor; görelilik olmasaydı %5,4.
- **GPS:** hız etkisi −7,21, kütleçekim +45,72, toplam +38,51 µs/gün. İki etkinin dengelendiği yörünge tam $r = 1{,}5\,R_⊕$.
- **Enerji:** 1 MeV’lik elektronun hızı 0,9411c; $E^2 - p^2$’den kütle bütün çerçevelerde $2\times10^{-15}$ içinde aynı. 6,8 TeV’lik proton duran protona çarpınca $\sqrt s = 113$ GeV, karşı demetle 13,6 TeV.
- **Fizeau:** göreli hız toplamından sürüklenme katsayısı 0,4372 ($1-1/n^2$; Michelson–Morley 1886 ölçümü 0,434 ± 0,02). **Jetler:** $\beta = 0{,}99$ için en büyük görünür hız 7,018c, 8,11°’de.

17 testin tamamı sayfanın içinden de çalıştırılabilir.

Kaynaklar: A. Einstein, *Ann. Phys.* 17, 891 (1905); H. Minkowski, “Raum und Zeit” (1908); A. A. Michelson, E. W. Morley, *Am. J. Sci.* 31, 377 (1886) ve 34, 333 (1887); H. E. Ives, G. R. Stilwell, *J. Opt. Soc. Am.* 28, 215 (1938); B. Rossi, D. B. Hall, *Phys. Rev.* 59, 223 (1941); D. H. Frisch, J. H. Smith, *Am. J. Phys.* 31, 342 (1963); W. Bertozzi, *Am. J. Phys.* 32, 551 (1964); J. C. Hafele, R. E. Keating, *Science* 177, 166 ve 168 (1972); J. Bailey ve ark., *Nature* 268, 301 (1977); N. Ashby, *Living Rev. Relativ.* 6, 1 (2003); C. W. Chou ve ark., *Science* 329, 1630 (2010); E. F. Taylor, J. A. Wheeler, *Spacetime Physics* (1992).

### Basitleştirmeler

Çizge tek uzay boyutludur; bütün hareketler aynı doğru üzerindedir, Thomas–Wigner dönmesi yoktur. Gökyüzündeki yıldızlar rastgele üretilmiştir (sıcaklıklar ve parlaklıklar gerçekçi dağılımdan) ve kara cisim olarak ışır. Saat kaymaları zayıf alan yaklaşımıyla, Dünya’nın dönüşü ve basıklığı olmadan hesaplanır. Müonlar tek enerjili ve dikey iner; enerji kaybı ve atmosferin yoğunluk profili yoktur. Fotonlu roket kusursuz ve kütlesinin tamamını ışığa çevirir.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
