---
title: "Bilim Lab 52 · Galaksi Çarpışması: Kuyruklar, Köprüler, Birleşmeler"
date: 2026-12-28T01:05:00+03:00
summary: "Toomre yöntemiyle galaksi çarpışmaları: her galaksi bir çekirdek, bir disk ve bir karanlık madde halesinden oluşur; binlerce yıldız bu alanda hareket eder. Gelgit kuyruklarının, köprülerin, halkaların ve kabukların oluşumunu üç boyutta izle. On iki senaryo (Toomre geçişleri, Anten, Fareler, M51, Araba tekerleği, İribaş, Samanyolu–Andromeda, kabuklu eliptik, küme içi geçiş, uydu yutma, sıkı grup); altı galaksiye kadar kendi kurulumun, yörünge kurucu ve dinamik sürtünme. Dönme eğrisi, öz-kütleçekimli N-cisim, parametre tarayıcı ve hesap makinesi. 15 testle sınandı."
tags: ["Bilim Lab", "Fizik", "Astrofizik", "Simülasyon"]
category: "Uygulama"
math: true
---

İki galaksi çarpıştığında yıldızları neredeyse hiç birbirine değmez, ama galaksilerin biçimi tanınmaz hâle gelir: yüz binlerce ışık yılı uzunluğunda kuyruklar, iki galaksi arasında köprüler, genişleyen halkalar, iç içe kabuklar. 1972'de Alar ve Juri Toomre bunların patlama değil, yalnızca kütleçekiminin gelgit etkisi olduğunu basit bir hesapla gösterdi. Bu laboratuvarda aynı yöntemle galaksileri kendin çarpıştırabilirsin: kütleleri, disklerin eğimini ve dönüş yönünü, en yakın geçiş mesafesini ve hızı değiştir; kuyrukların hangi koşullarda uzadığını, galaksilerin ne zaman birleştiğini izle.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/52/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/52.jpg" alt="Koyu arka planlı üç boyutlu görünümde iki sarmal galaksi, NGC 4038 (mavi) ve NGC 4039 (turuncu), ilk yakın geçişlerinden 400 milyon yıl sonra: her birinden uzun, kavisli bir yıldız kuyruğu uzanıyor ve merkezlerin geçtiği yollar çizili. Üstte senaryo, görünüm ve renk düğmeleri; sağda zaman 820 milyon yıl, uzaklık 93 kpc, göreli hız 85 km/s, kuyruk ve köprüdeki yıldızlar yüzde 10,7, senaryo notu ve galaksi listesi" loading="lazy"><figcaption>“Anten” senaryosu: ilk yakın geçişten 400 milyon yıl sonra iki galaksinin arkasında uzun gelgit kuyrukları</figcaption></figure>
</div>

### Neler var

- **Üç boyutlu ana görünüm:** binlerce yıldız ve gaz parçacığı; sürükleyerek döndür, kaydır, yakınlaştır. Üstten, eğik ve yandan bakış; kamerayı kütle merkezine ya da bir galaksiye kilitle. Dört renk kipi: kaynak galaksi, yıldız ve gaz, bağlılık (diskte, kuyrukta, öbür galaksiye geçmiş, serbest) ve hız.
- **On iki senaryo:** Toomre'nin aynı ve ters yönde dönen geçişleri, Anten (NGC 4038/39), Fareler (NGC 4676), Girdap (M51 ve NGC 5195), Araba tekerleği halkası, İribaş (UGC 10214), Samanyolu–Andromeda, kabuklu eliptik (radyal düşüş), küme içi hızlı geçiş, uydu yutma ve dört galaksili sıkı grup. Her biri gerçek sistemin ayrıntılı modeli değil, aynı fiziksel durumu gösteren bir benzerdir.
- **Kendi kurulumun:** altı galaksiye kadar ekle (Samanyolu ve Andromeda benzeri sarmal, M33 benzeri küçük sarmal, LMC benzeri cüce, dev ve cüce eliptik); kütlesini, yıldız sayısını, disk eğimini, konumunu ve hızını değiştir. Bir galaksinin merkezini sürükleyerek taşı, hız okunu sürükleyerek yönünü değiştir; çift tıklayarak yeni galaksi ekle. Yörünge kurucu, iki galaksiyi istenen en yakın geçiş mesafesi ve hızla karşılaştırır.
- **Fizik ayarları:** dinamik sürtünme (açık/kapalı, çarpanı), zaman adımı; gelgit yarıçapı, kestirilen yörünge, hız okları ve iz katmanları. Bir yıldıza tıklayınca nereden geldiği, şu an hangi galaksiye bağlı olduğu ve hızı gösterilir.
- **Dört grafik:** merkezler arası uzaklık (yakın geçişler işaretli), yörünge enerjisi ve sürtünmeyle harcanan enerji (toplamları sabit kalır), yıldızların nerede olduğu (diskte, kuyrukta, öbür galaksiye geçmiş, serbest) ve gazın sıkışmasından türetilen bir yıldız oluşumu göstergesi. Olay günlüğü yakın geçişleri, birleşmeleri ve kuyruk oluşumunu kaydeder.
- **Araçlar:** Eilers ve ark. (2019) ölçümüyle karşılaştırılan **dönme eğrisi** ve karanlık madde payı; yıldızların birbirini gerçekten çektiği küçük bir **öz-kütleçekimli N-cisim** sistemi (Plummer küresi, soğuk çöküş, sıcak ve ılık küreler, kafa kafaya ve kayık birleşme; viryel oranı ve Lagrange yarıçapları); tek bir parametreyi tarayıp kuyruktaki yıldız oranını ölçen **parametre tarayıcı**; gelgit yarıçapı, dürtü yaklaşımı, dinamik sürtünme süresi, yıldız çarpışma olasılığı, dönme hızından kütle ve birim çevirisi için **hesap makinesi**.
- **Başvuru:** tıklanınca ilgili senaryoyu yükleyen on gerçek etkileşen galaksi, model galaksilerin gerçek karşılıklarıyla karşılaştırması, “yıldızlar neden çarpışmaz” ölçek tablosu, Holmberg'in 1941 ampul deneyinden Gaia–Enceladus'a ve 2025 Andromeda tahminine tarihçe, yedi yaygın yanlış.
- **On bölümlük teori**, yedi soruluk “Kendin dene”, paylaşım kodu, geri alma, CSV ve görüntü indirme.

### Model

Her galaksi üç bileşenli sabit biçimli bir potansiyeldir: Hernquist çekirdeği, Miyamoto–Nagai diski ve Hernquist karanlık madde halesi,

$$\Phi(R,z) = -\frac{GM_b}{r+a_b} - \frac{GM_d}{\sqrt{R^2 + \left(a_d + \sqrt{z^2+b_d^2}\right)^2}} - \frac{GM_h}{r+a_h}.$$

Samanyolu modelinin dönme hızı Güneş'in yarıçapında 229,6 km/s'dir; 6–25 kpc arasında Eilers ve ark. (2019) ölçümünden en çok 1,2 km/s sapar. Galaksi merkezleri, küçük galaksinin büyüğün genişlemiş potansiyelinde bir kütle gibi çekildiği tek bir karşılıklı potansiyel enerjiyle hareket eder; bu yüzden kuvvetler eşit ve zıttır, enerji ve momentum korunur. Yıldızlar birbirini çekmez, yalnız bütün galaksilerin alanında hareket eder (Toomre'lerin “kısıtlı N-cisim” yöntemi). Birleşmeyi sağlayan dinamik sürtünme küçük galaksiye Chandrasekhar formülüyle uygulanır ve tepkisi büyük galaksiye verilir; harcanan enerji ayrıca kaydedilir. Galaksiler yeterince yakın ve kaçış hızının altında kaldığında birleşir. Zaman adımı 1 milyon yıllık simplektik leapfrog (vuruş–sürüklenme–vuruş) yöntemidir. Her yıldızın hangi galaksiye bağlı olduğu, o galaksiye göre enerjisinden bulunur.

### Doğrulama

- **Korunum:** sürtünmesiz iki galaksi 3 milyar yıl boyunca çalıştırıldığında enerjideki göreli değişim 0,23 × 10⁻⁶, momentum değişimi sıfır. Potansiyel ile kuvvet arasındaki tutarsızlık 10⁻⁸'in altında. Dinamik sürtünme açıkken yörünge enerjisi ile harcanan enerjinin toplamı 1,7 × 10⁻³ içinde sabit kalır.
- **Yörüngeler:** nokta kütlelerin dolanım süresi 3084,8 milyon yıl, Kepler yasasına göre 3078,6. Yörünge kurucuda istenen 10 kpc'lik en yakın geçiş ölçümde 10,00 kpc ve 403 milyon yıl sonra.
- **Galaksi:** yalnız bırakılan Samanyolu benzeri disk 2 milyar yılda (≈ 8 dolanım) yarıçapını ortalama %3,7 değiştirir ve yıldızların hepsi bağlı kalır.
- **Gelgit fiziği:** 10 kpc uzaktan 3000 km/s ile geçen 10¹¹ M☉'lik kütlenin bir yıldıza verdiği hız 28,57 km/s; dürtü yaklaşımı 2GM/(bV) = 28,67 km/s. Toomre geçişinde (eşit kütle, parabolik, en yakın 22 kpc) aynı yönde dönen diskte yıldızların %14,5'i öbür galaksiye ya da boşluğa geçer, ters yönde dönen diskte %0,0. Gelgit yarıçapı 50 × (1/300)^⅓ = 7,47 kpc.
- **Samanyolu–Andromeda:** 770 kpc uzaklık, 109,3 km/s yaklaşma ve 17 km/s yanal hızla ilk yakın geçiş 3,95 milyar yıl sonra 19 kpc'den, birleşme 6,1 milyar yıl sonra; van der Marel ve ark. (2012): 3,87 ve 5,86 milyar yıl. Yanal hız 60 km/s olsaydı en yakın mesafe 120 kpc olur ve 12 milyar yılda birleşme olmazdı.
- **Öz-kütleçekimli N-cisim:** Plummer küresinin viryel oranı 2K/|W| baştan sona 0,99 → 1,01; soğuk çöküşte 1,72'ye fırlar ve 1,15'e oturur. Yıldızlar arası çarpışma olasılığı 2,0 × 10⁻¹². 15 testin hepsi sayfanın içinden de çalıştırılabilir.

Kaynaklar: A. Toomre ve J. Toomre, “Galactic Bridges and Tails”, *ApJ* 178, 623 (1972); E. Holmberg, *ApJ* 94, 385 (1941); S. Chandrasekhar, *ApJ* 97, 255 (1943); J. Binney ve S. Tremaine, *Galactic Dynamics* (2. baskı, 2008); L. Hernquist, *ApJ* 356, 359 (1990); M. Miyamoto ve R. Nagai, *PASJ* 27, 533 (1975); J. E. Barnes ve L. Hernquist, *ARA&A* 30, 705 (1992); A.-C. Eilers ve ark., *ApJ* 871, 120 (2019); T. C. Licquia ve J. A. Newman, *ApJ* 806, 96 (2015); R. P. van der Marel ve ark., *ApJ* 753, 8 ve 9 (2012); T. Sawala ve ark., [“No certainty of a Milky Way–Andromeda collision”](https://doi.org/10.1038/s41550-025-02563-1), *Nature Astronomy* (2025); F. Schweizer ve ark., *AJ* 136, 1482 (2008); K. B. W. McQuinn ve ark., *ApJ* 826, 21 (2016); P. J. Quinn, *ApJ* 279, 596 (1984); A. Helmi ve ark., *Nature* 563, 85 (2018).

### Basitleştirmeler

Büyük laboratuvarda yıldızlar birbirini çekmez: kuyruklar, köprüler, halkalar ve kabuklar doğru çıkar, ama diskin kendi çekimiyle oluşan sarmal kollar, çubuklar ve birleşme sonrası galaksinin iç yapısı doğru değildir; öz-kütleçekimli N-cisim aracı bu eksiği küçük ölçekte gösterir. Haleler birbirinden kütle koparmaz ve biçimleri değişmez; birleşmenin hızı yalnızca Chandrasekhar formülüyle, yaklaşık olarak verilir; gerçek benzetimlerde de birleşme zamanı yörünge ayarına çok duyarlıdır. Gaz yıldızlar gibi çarpışmasız hareket eder: basınç, soğuma, şoklar ve gerçek yıldız oluşumu yoktur; yıldız oluşumu göstergesi yalnız gaz parçacıklarının sıkışmasının bir ölçüsüdür. Kara delikler ve geri besleme modellenmez. Samanyolu–Andromeda senaryosunda M33 ile Büyük Macellan Bulutu'nun etkisi ve kütle belirsizlikleri yoktur; sonuç tek bir olası geleceği gösterir. Senaryolardaki kütleler, boyutlar ve yörüngeler gerçek sistemlerin ayrıntılı modellerinden değil, aynı fiziksel durumu gösteren sade seçimlerden gelir.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
