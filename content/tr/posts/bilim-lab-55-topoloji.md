---
title: "Bilim Lab 55 · Topoloji: Möbius Şeridi, Klein Şişesi, Düğümler ve Euler Karakteristiği"
date: 2026-12-29T01:30:00+03:00
summary: "Lastikten yapılmış gibi bükülen yüzeyler ve ipler: yırtmadan, yapıştırmadan neyi değiştiremezsin? Möbius şeridinde, Klein şişesinde ve Boy yüzeyinde yürüyen bir karınca ayna görüntüsüne döner. Çokyüzlüleri kesip biçince V − E + F değişmez, delik sayısı χ = 2 − 2g ile okunur. Düğümleri döndür ve gevşet: çizim değişir, Alexander polinomu ve renklendirme sayısı değişmez. Şerit kesme, temel çokgen, Gauss–Bonnet, Königsberg köprüleri ve hesap makinesi. Knot Atlas tablosuyla karşılaştırıldı, 17 testle sınandı."
tags: ["Bilim Lab", "Matematik", "Simülasyon"]
category: "Uygulama"
math: true
---

Topolojide yüzeyler lastikten yapılmış gibidir: çekebilir, bükebilir, şişirebilirsin, ama yırtamaz ve yapıştıramazsın. Bu kadar serbestlikten sonra geriye ne kalır? Şaşırtıcı derecede çok şey. Bir yüzeyin kaç deliği olduğu, iki yüzü olup olmadığı, bir ip halkasının düğümlü olup olmadığı. Her biri hesaplanabilir bir sayıyla ölçülür: $V-E+F$, yönlenebilirlik, Alexander polinomu. Bu laboratuvarda Möbius şeridinde yürüyen bir karıncanın ayna görüntüsüne dönüşünü izliyor, çokyüzlüleri kesip biçerek $V-E+F$'nin neden hep aynı kaldığını görüyor, düğümleri döndürüp gevşetiyorsun: çizim değişir, değişmezler değişmez.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/55/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/55.jpg" alt="Üç boyutlu Möbius şeridi: haritanın ön yüzü yeşil, arka yüzü turuncu; şeridin üstünde kırmızı bayraklı siyah bir karınca ve soluk başlangıç karıncası. Sağda χ = 0, yönlenemez (tek yüzlü), 1 sınır bileşeni, 1 çapraz başlık; karınca ayarları ve kare modeli" loading="lazy"><figcaption>Möbius şeridi: iki renk haritanın iki yüzüdür, ama şeridin tek yüzü vardır</figcaption></figure>
</div>

### Neler var

- **Yüzeyler sahnesi:** disk, küre, silindir, Möbius şeridi, simit, Klein şişesi (şişe ve sekiz biçimli) ve projektif düzlemin Boy yüzeyi; sürükleyerek döndürülür. Her yüzey kenarları eşlenmiş bir kareden yapılır; yapışık kenarlar renkli çizgilerle gösterilir. Bir karınca sol eline kırmızı bir bayrak bağlamış olarak yürür: Möbius şeridinde ya da Klein şişesinde ters yapışık bir kenardan geçince ayna görüntüsüne döner, ikinci geçişte düzelir. Üç boyama: haritanın iki yüzü, Gauss eğriliği (kırmızı küre gibi, mavi eyer gibi) ve karıncanın bulunduğu yerden yayılan boya; tek yüzlü yüzeylerde boya her yeri kaplar. Kare modelinde karıncanın yolu, ızgara inceldikçe V, E, F büyürken $\chi$'nin sabit kalması ve sayısal Gauss–Bonnet toplamı.
- **Euler karakteristiği sahnesi:** dörtyüzlü, küp, sekizyüzlü, onikiyüzlü, yirmiyüzlü, beşgen prizma, küpoktahedron, küplerden bir fincan ve bir, iki, üç delikli cisimler, bir simit ağı. Bir yüze tıklayıp kenarı böl, yüzü böl, piramit ekle ya da köşeyi kes: her işlemde V, E, F değişir, $V-E+F$ değişmez; değişiklikler olay günlüğünde. Başlat'a basınca rastgele işlemler yapılır. Köşelerdeki açı açıkları (kırmızı artı, mavi eksi) ve toplamları; delik sayısına karşı $\chi=2-2g$ grafiği.
- **Düğümler sahnesi:** çözülmez düğüm, iki karışık çözülmez çizim, yonca (3₁), sekiz (4₁), beşköşe (5₁), 5₂, dokumacı (6₁), 7₁, 7₄, T(3,4) = 8₁₉, Hopf bağı, Süleyman bağı, Borromeo halkaları ve iki ayrı halka. Döndürdükçe çizimdeki kesişme sayısı değişir; Alexander polinomu, determinant, 3-, 5- ve 7-renklendirme sayıları, kıvrım ve bağlanma sayısı canlı hesaplanır ve tablodaki düğümle eşleştirilir. 3-renklendirme katmanı yayları boyar, kesişme işaretleri gösterilir. Başlat düğümü gevşetir: ip kendini iter, uzunluğu sabit kalır ve hiçbir adım ipi kendi içinden geçirecek kadar büyük olmaz. Karışık çözülmez gevşeyip çembere döner, yonca açılmaz. 40 rastgele bakışta kesişme sayısının dağılımı.
- **Araçlar:** n yarım dönmeli bir şeridi ortadan ya da üçte birden kesip parçaları ayıran **şerit kesme** (parça sayısı, bağlanma sayısı, düğüm tipi); harflerle yazılan bir kelimeden yüzey kuran **temel çokgen** (abAB simit, abaB Klein şişesi, aa projektif düzlem); simit ve elipsoidin biçimini değiştirip toplam eğriliğin sabit kaldığını gösteren **Gauss–Bonnet**; köprü kapatıp açtığın, yürüyüşü canlandıran **Königsberg köprüleri**; χ, yüzey sınıflandırması, simit düğümü, şerit kesme ve Descartes açı açığı için **hesap makinesi**.
- **Başvuru:** sekiz yüzeyin tablosu (kelime, χ, yönlenebilirlik, sınır, sınıf, örnek); 0₁'den 10₁₂₄'e düğüm tablosu (kesişme, Alexander polinomu, determinant, çözme sayısı, simetri); Descartes'tan (1630 dolayı) Perelman'a (2003) tarihçe ve altı yaygın yanlış.
- **Dokuz bölümlük teori**, sekiz soruluk “Kendin dene”, paylaşım kodu, geri alma, CSV ve görüntü indirme.

### Model

**Yüzeyler.** Her yüzey birim karenin $[0,1]^2$ üç boyuta bir eşlemesidir; karenin kenar eşlemesi (sol–sağ ve alt–üst, aynı ya da ters yönde) topolojiyi belirler. Karınca karede düz yürür; ters yapışık bir kenardan geçince harita yansır ve karıncanın “sol eli” öbür tarafa geçer. Gauss eğriliği $K=(LN-M^2)/(EG-F^2)$ eşlemenin sayısal türevlerinden hesaplanır, sınırlı yüzeylerde jeodezik eğrilik sınır boyunca toplanır:

$$\iint_S K\,dA+\oint_{\partial S}k_g\,ds=2\pi\chi(S).$$

**Çokyüzlüler.** Ağ köşe, kenar ve yüz listesidir; $\chi=V-E+F$, yönlenebilirlik yüzlerin tutarlı yönlendirilip yönlendirilemediğinden, delik sayısı $g=(2-\chi)/2$'den bulunur. Bir köşenin açı açığı $2\pi$ eksi o köşedeki yüz açılarının toplamıdır; Descartes teoremi toplamın $2\pi\chi$ olduğunu söyler.

**Düğümler.** Kapalı bir uzay eğrisi bir düzleme izdüşürülür; kesişmeler ve üstten/alttan geçişler bulunur, çizim yaylara ayrılır. Alexander polinomu, her kesişmeye bir satır yazılan $n\times n$ matrisin bir küçüğünün determinantıdır ($t$'nin tam sayı katsayılı polinomları üzerinde, büyük tamsayılarla ve kesirsiz Bareiss yöntemiyle):

$$\text{üstteki yay } k,\ \text{alttakiler } i,j:\quad (1-t)\,x_k+t\,x_i-x_j=0.$$

Determinant $\lvert\Delta(-1)\rvert$'dir. $p$-renklendirme sayısı her kesişmede $2x_k\equiv x_i+x_j \pmod p$ denklem sisteminin çözüm sayısı $p^{\,\text{boşluk}}$'tur. Bağlanma sayısı hem işaretli kesişmelerden hem Gauss integralinden hesaplanır. Gevşetme: noktalar arasında $1/d^2$ itme, komşular arası yay ve bükülme direnci; her adım iki ip parçasının en küçük uzaklığının bir kesriyle sınırlıdır, böylece ip kendi içinden geçemez.

### Doğrulama

- **Euler formülü:** sekiz dışbükey çokyüzlünün hepsinde $V-E+F=2$; küplerden yapılan 0, 1, 2, 3 delikli cisimlerde $\chi=2,0,-2,-4$, fincanda 2.
- **Değişmezlik:** küpe arka arkaya beş işlem (kenar böl, yüz böl, piramit, köşe kes): her adımda $\chi=2$; açı açıklarının toplamı 720,000000°.
- **Descartes:** açı açıklarının toplamı $\chi=2$ için $4\pi$, 1, 2, 3 delik için $0$, $-4\pi$, $-8\pi$.
- **Kare modeli:** 10 × 10 ızgarada yedi yüzeyin $\chi$'si ve yönlenebilirliği doğru; eşlenen kenarlar üç boyutta üst üste (en büyük aralık $6\times10^{-4}$, Boy yüzeyinin kutbunda).
- **Gauss–Bonnet:** 160 × 160 hücrede toplam eğrilik / $2\pi$ küre 2,000, disk 1,000, simit 0,000, Boy yüzeyi 1,002, silindir, Möbius ve Klein şişeleri 0.
- **Karınca ve boya:** bir turda Möbius'ta ve Klein şişesinin dikey turunda ayna, simitte ve kürede değil, Möbius'ta iki turda düzelir; boya yönlenebilir yüzeylerin yarısını, tek yüzlülerin tamamını kaplar.
- **Alexander polinomu:** 3₁, 4₁, 5₁, 5₂, 6₁, 7₁, 7₄ ve 8₁₉ düğümlerinin her biri 12 rastgele bakışta tablodaki polinomu verir (Rolfsen tablosu, Knot Atlas'tan doğrulandı).
- **Renklendirme ve simit düğümleri:** determinantlar 3, 5, 9, 15, 5; 3-renklendirme sayıları 9, 3, 9, 9, 3. T(2,3), T(2,5), T(3,4), T(2,7), T(3,5) simit düğümlerinin polinomları $(t^{pq}-1)(t-1)/((t^p-1)(t^q-1))$ formülüyle aynı.
- **Bağlanma sayısı:** Hopf 1, Süleyman 2, Borromeo halkalarının her çifti 0 ama 3-renklendirme sayısı 3 (ayrık üç halka olsaydı 27); kesişme sayımı ile Gauss integrali aynı.
- **Gevşetme:** karışık çözülmez 5 kesişmeden 0'a iner; yonca gevşerken Alexander polinomu hiç değişmez.
- **Şerit kesme:** Möbius ortadan kesilince 1 parça, kenarların bağlanma sayısı 2; üçte birden kesilince iç içe 2 parça; 3 yarım dönmeli şerit ortadan kesilince yonca, 5 yarım dönmeli beşköşe düğümü çıkar.
- **Temel çokgen ve Königsberg:** sekiz kelimenin $\chi$'si ve adı doğru; Königsberg'de dört kara da tek dereceli (5, 3, 3, 3), bir köprü kaldırılınca iki tek dereceli kara kalır ve 6 köprülük yürüyüş bulunur.

17 testin tamamı sayfanın içinden de çalıştırılabilir. Düğüm değişmezleri The Knot Atlas tablosundan tek tek okundu.

Kaynaklar: L. Euler, “Solutio problematis ad geometriam situs pertinentis”, *Comment. Acad. Sci. Petrop.* 8, 128 (1741); L. Euler, “Elementa doctrinae solidorum”, *Novi Comment. Acad. Sci. Petrop.* 4, 109 (1758); A. F. Möbius, *Ber. Sächs. Ges. Wiss.* 17, 31 (1865); J. B. Listing, *Vorstudien zur Topologie* (1847); F. Klein, *Über Riemanns Theorie der algebraischen Funktionen* (1882); K. Reidemeister, *Abh. Math. Sem. Hamburg* 5, 24 (1927); J. W. Alexander, *Trans. AMS* 30, 275 (1928); R. H. Fox, “A quick trip through knot theory” (1962); C. C. Adams, *The Knot Book* (1994); D. Rolfsen, *Knots and Links* (1976); The Knot Atlas, katlas.org; R. Kusner, *Bull. AMS* 17, 291 (1987); M. Bogle ve ark., *J. Knot Theory Ramif.* 3, 121 (1994); J. O'Hara, *Topology* 30, 241 (1991); D. S. Richeson, *Euler's Gem* (2008).

### Basitleştirmeler

Klein şişesi ve Boy yüzeyi üç boyutta kendini keserek çizilir; gerçek yüzeyler kendini kesmez, bu yalnızca bir çizim sınırlamasıdır. Yüzeyler sonlu bir ızgaradır; eğrilik sayısal türevlerle hesaplanır. Düğümler sonlu sayıda noktadan oluşan çokgenlerdir. Alexander polinomu güçlü ama kusursuz değildir: farklı düğümler aynı polinomu verebilir ve ayna görüntüsünü ayırt etmez; laboratuvardaki düğümler arasında böyle bir çakışma yoktur. Gevşetme ipi kendi içinden geçirmez ama en kısa çözülme yolunu aramaz; çok karışık bir çözülmez düğüm takılıp kalabilir.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
