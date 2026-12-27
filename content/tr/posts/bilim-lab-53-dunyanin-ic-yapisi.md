---
title: "Bilim Lab 53 · Dünya'nın İç Yapısı ve Manyetik Alanı: Deprem Dalgaları, Jeodinamo, Terselmeler"
date: 2026-12-28T01:35:00+03:00
summary: "Dünya'nın içini deprem dalgalarıyla oku: PREM modelinde P ve S dalgalarının ışınları, dalga cepheleri, gölge bölgeleri ve on bir sismik evre; yol–zaman eğrileri TauP ile 0,01 saniyeye kadar aynı. IGRF-14 ile 1900–2030 yer manyetik alanı, Kanada'dan Sibirya'ya kayan eğim kutbu ve Güney Atlantik anomalisi; bir terselme senaryosu ve kendiliğinden yön değiştiren Rikitake dinamosu. Okyanus ortası sırtlarda gerçek terselme ölçeğiyle Vine–Matthews manyetik şeritleri. Katman profilleri, üç istasyonla deprem merkezi bulmaca, manyetik alan haritası ve hesap makinesi. 14 testle sınandı."
tags: ["Bilim Lab", "Jeoloji", "Jeofizik", "Simülasyon"]
category: "Uygulama"
math: true
---

Dünya'nın merkezine kimse gitmedi; en derin kuyu bile 12 kilometrede kaldı. Yine de çekirdeğin yarıçapını, iç çekirdeğin katı, dış çekirdeğin sıvı olduğunu ve merkezdeki basıncı oldukça iyi biliyoruz. Bunu deprem dalgaları söyler: yerin içinden geçerken hızlanır, kırılır, yansır ve bazı yerlere hiç ulaşmazlar. Sıvı dış çekirdekte akan demir de yerin manyetik alanını üretir. Bu alan birkaç yüz bin yılda bir kendiliğinden yön değiştirir ve bu değişimlerin izi okyanus tabanında şeritler hâlinde durur. Bu laboratuvarın üç sahnesi bu üç hikâyeyi gerçek verilerle anlatır: sismik dalgalar, manyetik alan ve okyanus tabanı.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/53/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/53.jpg" alt="Dünya'nın kesiti: kabuk, manto, turuncu dış çekirdek ve sarı iç çekirdek. Tepedeki depremden çıkan ışınlar ve 14 dakika sonraki dalga cepheleri görülüyor; mantoda mavi P ve kırmızı S cepheleri, çekirdekte sarı ve mor cepheler. Alt yarıda 98°–145° arası mavi, 103°'ten ötesi kırmızı gölge yayları ve 100°, 120°, 140°'de üç istasyon. Sağda geçen süre 14 dk 0 sn, ilk istasyona ilk varış PP 17 dk 48 sn, senaryo notu ve evre seçimleri" loading="lazy"><figcaption>“Gölge bölgesi” senaryosu: depremden 14 dakika sonra; istasyonlar doğrudan P'nin ulaşamadığı gölgede</figcaption></figure>
</div>

### Neler var

- **Sismik dalgalar sahnesi:** Dünya'nın PREM modeline göre kesiti; katmanlar, P ve S hızı, yoğunluk ya da sıcaklıkla renklendirilebilir. Bir depremden çıkan ışın demeti ve zamanla ilerleyen dalga cepheleri; P gölgesi (98°–145°) ve S gölgesi (103°'ten ötesi) yay olarak işaretli. On bir evre ayrı ayrı açılıp kapanır: P, S, PcP, ScS, PKP, PKiKP, PKIKP, SKS, PP, SS ve iç çekirdekte S dalgası olarak ilerleyen PKJKP. Deprem yıldızını ve üç istasyonu sürükleyerek taşı; odak derinliği 0–700 km. Yol–zaman eğrileri, sentetik sismogramlar ve istasyon başına varış çizelgesi (S − P farkıyla).
- **Altı sismik senaryo:** sığ deprem, gölge bölgesi, Lehmann'ın iç çekirdeği keşfettiği zayıf varışlar, 600 km derin deprem, karşı nokta (180°) ve çekirdekten yansıyan dalgalar.
- **Manyetik alan sahnesi:** meridyen kesitinde alan çizgileri, dönme ve dipol ekseni, yüzeyde pusula iğneleri, çekirdekte şematik akış. Dört kip: IGRF-14 ile 1900'den 2030'a gerçek alan; yalnız dipol; bir terselme senaryosu (dipol birkaç bin yılda işaret değiştirirken alan zayıflar ve karmaşıklaşır); Rikitake dinamosunun kaotik terselmeleri. On iki şehirde toplam alan, eğim, sapma ve yıllık değişim; dipol momentinin 1900'den bu yana azalışı ve Gauss katsayıları.
- **Okyanus tabanı sahnesi:** sırt açılırken yeni kabuk o anki alan yönünde mıknatıslanır. Üstte geminin ölçtüğü manyetik anomali, ortada üstten şeritler, altta kesit. Kutupluluk dizisi gerçek Cande–Kent (1995) zaman ölçeğinden, rastgele ya da Rikitake dinamosundan gelir. Yayılma hızı, enlem, sırtın doğrultusu ve mıknatıslanma ayarlanır. Altı senaryo: Reykjanes sırtı, Orta Atlas, Doğu Pasifik yükselimi, ekvatorda kuzey–güney ve doğu–batı uzanan sırtlar, rastgele terselmeler.
- **Araçlar:** derinliğe göre hız, yoğunluk, kütleçekim, basınç ve sıcaklık **katman profilleri**; gizli bir depremi üç istasyonun S − P farklarından bulduğun **deprem merkezi bulmacası** (dünya haritasında uzaklık çemberleriyle); toplam alan, eğim, sapma ve düşey bileşenin **IGRF haritası** (1900–2030, eğim kutuplarının yolu, Güney Atlantik anomalisi, tıklanan noktada değerler); aralık dağılımını gerçek kronlarla ve Poisson dağılımıyla karşılaştıran **Rikitake dinamosu**; eğimden eski enlem, enlemden alan, şerit genişliğinden yayılma hızı, kabuk yaşından okyanus derinliği, S − P'den uzaklık, merkez basıncı ve dipol momentinden alan için **hesap makinesi**.
- **Başvuru:** PREM'den hesaplanmış on katman çizelgesi (tıklanınca profile gider), derinlik ölçekleri, IGRF'ten bugünkü alan değerleri, Gilbert'ten (1600) IGRF-14'e (2024) tarihçe ve yedi yaygın yanlış.
- **On bölümlük teori**, sekiz soruluk “Kendin dene”, paylaşım kodu, geri alma, CSV ve görüntü indirme.

### Model

**İç yapı.** Yoğunluk ve dalga hızları Dziewonski ve Anderson'ın PREM modelindendir (TauP'nin parçalı doğrusal sürümü). Kütle, kütleçekim ve basınç 1 km adımlı integrallerle hesaplanır:

$$M(r)=\int_0^r 4\pi r'^2\rho\,dr',\qquad g(r)=\frac{GM(r)}{r^2},\qquad \frac{dP}{dr}=-\rho g.$$

**Işınlar.** Küresel katmanlı Dünya'da her ışın boyunca ışın parametresi $p = r\sin i / v$ sabittir. Model 40 km'den ince kabuklara bölünür; her kabukta hız $v = A r^b$ biçiminde alındığında uzaklık ve süre integrallerinin kapalı çözümü vardır. Her evre için $p$ taranır, uzaklık $\Delta(p)$ ve süre $T(p)$ bulunur; bir istasyona varışlar, $\Delta(p)$ eğrisinin istasyon uzaklığını kestiği noktalardır. Bir süreksizlikte tam yansımaya uğrayan ışınlar elenir.

**Manyetik alan.** Alan, IGRF-14'ün küresel harmonik katsayılarından (1900–2025 arası 5 yılda bir, 2030 öngörü) sentezlenir:

$$V = a\sum_{n=1}^{N}\sum_{m=0}^{n}\left(\frac{a}{r}\right)^{n+1}\left[g_n^m\cos m\lambda + h_n^m\sin m\lambda\right]P_n^m(\cos\theta),\qquad \mathbf B=-\nabla V.$$

Coğrafi enlemden yer merkezli enleme dönüşüm WGS84 elipsoidiyle yapılır. Eğim kutbu, yatay alanın sıfır olduğu nokta aranarak bulunur.

**Rikitake dinamosu.** İki diskli dinamonun boyutsuz denklemleri $\dot x = -\mu x + yz$, $\dot y = -\mu y + (z-K)x$, $\dot z = 1 - xy$ dördüncü mertebe Runge–Kutta ile çözülür; $x$'in işaret değiştirmesi bir terselmedir.

**Okyanus tabanı.** Yarı hızı $u$ olan sırtta $x$ uzaklıktaki kabuk $|x|/u$ yaşındadır ve o andaki kutuplulukla mıknatıslanmıştır. 0,5 km kalınlıktaki mıknatıslı katman çokgen bloklara bölünür; deniz yüzeyindeki anomali, blok kenarlarındaki manyetik yüklerin iki boyutlu tam integraliyle hesaplanır. Mıknatıslanma ve alan yönü enlemden (eksenel dipol, $\tan I = 2\tan\lambda$) ve sırtın doğrultusundan bulunur. Okyanus derinliği $d \approx 2{,}5 + 0{,}35\sqrt{t}$ km (Parsons ve Sclater).

### Doğrulama

- **Kütle ve yapı:** PREM yoğunluğunun integrali 5,9755 × 10²⁴ kg (GM/G'den 5,9722; fark < %0,2). Eylemsizlik momenti I/(MR²) = 0,3309 (ölçülen 0,3307; düzgün küre 0,4). Kütleçekim yüzeyde 9,825, çekirdek–manto sınırında 10,69 m/s². Basınç merkezde 364,1, çekirdek–manto sınırında 135,9 GPa (PREM 363,9 ve 135,8).
- **Varış süreleri:** aynı model ve yüzey kaynağıyla TauP'nin verdiği 15 varışla karşılaştırıldı: P 30°, 60°, 90° (369,6; 607,2; 779,7 s), S (671,0; 1102,2; 1434,6 s), PcP, ScS ve PKiKP 0°'de, PKIKP 120° ve 180°'de, SKS 90° ve 120°'de, PP 120°'de, PKP 150°'de. En büyük fark 0,01 s.
- **Gölge ve ışın parametresi:** doğrudan P'nin son uzaklığı 98,4°, PKP'nin ilk uzaklığı 145,0° (TauP 98,3° ve 145,1°). Yol–zaman eğrisinin eğimi Snell yasasındaki $p$ ile %0,14 içinde aynı.
- **IGRF-14:** altı nokta ve yılda (İstanbul 1900 ve 2025, Ankara 1960, Gine Körfezi, Güney Atlantik, Arktik) bileşenler bağımsız ppigrf kütüphanesiyle en çok 0,05 nT farklı. İstanbul 2025: F = 48.034 nT, I = 58,91°, D = 5,99°. Dipol momenti 1900'de 8,32, 2025'te 7,69 × 10²² A·m² (%7,6 azalma). Kuzey eğim kutbu 2025'te 85,73° K, 138,6° D.
- **Rikitake:** denge noktası (x = K, y = 1/K, z = μK²) artığı sıfır; μ = 1, K = 2 ile 1000 birim zamanda 89 terselme.
- **Mıknatıslı bloklar:** uzaktaki bir blokun alanı iki boyutlu dipol formülüyle %0,00 farklı; çok geniş bir levhanın dışındaki alan 0,2 nT (sonsuz levhada sıfır).
- **Vine–Matthews:** kutupta, 20 mm/yıl yarı hızda anomalinin sıfır geçişi sırttan 15,28 km uzakta (Brunhes–Matuyama sınırı 20 × 0,78 = 15,6 km) ve profil sırta göre tam simetrik.
- **S − P:** 8 dakikalık fark 57,5° uzaklık verir (TauP'de 60°'de fark 495 s). 14 testin tamamı sayfanın içinden de çalıştırılabilir.

Kaynaklar: A. M. Dziewonski ve D. L. Anderson, “Preliminary reference Earth model”, *Phys. Earth Planet. Inter.* 25, 297 (1981); H. P. Crotwell, T. J. Owens ve J. Ritsema, “The TauP Toolkit”, *Seismol. Res. Lett.* 70, 154 (1999); IAGA V-MOD, [IGRF-14 katsayıları](https://doi.org/10.5281/zenodo.14012302) (2024); S. C. Cande ve D. V. Kent, *J. Geophys. Res.* 100, 6093 (1995); F. J. Vine ve D. H. Matthews, *Nature* 199, 947 (1963); B. Parsons ve J. G. Sclater, *J. Geophys. Res.* 82, 803 (1977); T. Rikitake, *Proc. Camb. Phil. Soc.* 54, 89 (1958); G. A. Glatzmaier ve P. H. Roberts, *Nature* 377, 203 (1995); I. Lehmann, “P′”, *Publ. Bur. Centr. Séism. Internat.* A14, 87 (1936); J. G. Williams, *Astron. J.* 108, 711 (1994); B. S. Singer ve ark., *Science Advances* 5, eaaw4621 (2019); Y. Cao, B. Romanowicz ve N. Takeuchi, *Science* 308, 1453 (2005); F. D. Stacey ve P. M. Davis, *Physics of the Earth* (4. baskı, 2008); kıyı çizgileri: Natural Earth.

### Basitleştirmeler

Dünya küresel ve katmanlıdır: hız yalnız derinliğe bağlıdır; basıklık, dalan levhalar, manto sorguçları ve iç çekirdeğin yöne bağlı hızı yoktur. Yalnız varış süreleri hesaplanır; dalgaların genliği, sönümü, kırınımı (gölge kenarındaki Pdiff) ve yüzey dalgaları yoktur. Sıcaklık profili ölçülmez, deney ve modellerden tahmin edilen yaklaşık bir eğridir. Kesitteki alan çizgileri yalnız eksenel terimlerle çizilir; çekirdekteki akış şematiktir. Terselme filmi gözlem değil bir senaryodur, Rikitake dinamosu da gerçek çekirdeğin modeli değil kaotik terselmenin en sade örneğidir. Okyanus tabanında mıknatıslanma her blokta düzgün, kalınlık sabit, sırt düzdür; dönüşüm fayları ve gürültü yoktur.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
