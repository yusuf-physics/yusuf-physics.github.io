# M4 — Lineer Cebir: Doğrusallığın Hikâyesi — plan

Başlangıç: 30 Aralık 2026 (zamanlanmış görev). Hedef: ≥ 200 A4 sayfa (11 pt); başvuru düzeyi M1/M2/M3 (≈ 350+ s.).
Kısım 0 (ortak/kuram-kurma*.tex) ≈ 40 s., ön kısım ≈ 8 s., 15 bölüm × 18–20 s., ekler + kaynakça ≈ 25 s. → ≈ 340–370 s.

Ad: "Doğrusallığın Hikâyesi", çünkü kitap, Çinli hesapçıların sayma çubuklarıyla dizdiği doğrusal denklemlerden (Dokuz Bölüm,
Fangcheng) başlayıp doğrusallığın soyut yapısına (Grassmann, Peano), özdeğerlerin göklere ve atomlara uzanan öyküsüne (Euler,
Cauchy, Heisenberg) ve bugünün arama motorlarına, görüntü sıkıştırmaya ve sayısal hesaba (PageRank, SVD, Wilkinson) uzanır.
Doğrusal olan her şey "parçalara ayrılıp yeniden toplanabilir"; kitabın ana fikri budur.

## Ortak kurallar (bütün bölümler)
- Biçim M3 ile aynı: `\chapter` + `\label{bNN:ch}`, epigraf, `hikaye`, `\section`'lar, tanım/teorem + **eksiksiz kanıt**,
  ≥6 `ornek`, `etki`/`felsefe`/`sasirtan`/`kuramnotu` kutuları (≥4, `derinlik` de sayılır), ≥2 TikZ/pgfplots şekli (`figure`),
  `ozet`, `\alistirmalar` + ≥12 alıştırma (son 2–3 `\item\zor`), `bolumler/yanit-bNN.tex`, `notlar/bNN.md`.
- Çıta (`araclar/olc.py`): ≥55 KB .tex, ≥6 örnek, ≥2 şekil, ≥6 kanıt, ≥12 alıştırma, ≥4 kutu; test derlemesinde ≥18 sayfa.
  Hedef çıtanın hemen üstü: ≈60–70 KB, 18–20 sayfa. Şişirme yok.
- Başka bölüme `\ref` yok; düz metin ("Bölüm~6", "M3, Bölüm~9", "Kısım~0"). `\div` yok, ondalık `{,}`.
- Gösterim (m4-makrolar.tex): skaler cismi $\F$ ($\R$ ya da $\C$; gerektiğinde $\Q$, $\F_2$); vektörler kalın (`\bv`, `\bx`,
  `\bu`...), sıfır vektörü `\bzero`; matrisler büyük italik ($A$, $B$), elemanlar $a_{ij}$, birim matris $I$ (ya da $I_n$),
  devrik `A\T`, eşlenik devrik `A^*` ($=\overline{A}\T$); determinant $\det A$; iz `\tr A`; rank `\rank A`; çekirdek `\ker T`,
  görüntü `\im T`; germe `\spn\{\dots\}`; boyut `\dim V`; doğrusal dönüşümler kümesi $\mathcal L(V,W)$; $n\times n$ matrisler
  $M_n(\F)$, $m\times n$ matrisler $M_{m\times n}(\F)$; iç çarpım `\ip{\bu}{\bv}`, norm `\norm{\bv}`; dual uzay $V^*$;
  permütasyonlar $S_n$, işaret `\sgn\sigma`; karakteristik polinom $p_A(\lambda)=\det(\lambda I-A)$ (işaret uzlaşımı bu!).
- Ön bilgi: M1 (kümeler, fonksiyonlar, denklik bağıntıları, tümevarım, Seçim Aksiyomu ve Zorn önsavı: M1 Bölüm~16, karmaşık
  sayılar: M1 Bölüm~10), M2 (tek değişkenli analiz: süreklilik Bölüm~6, türev 7, Taylor 9, Riemann integrali 10, kuvvet serileri 14).
  M3'ten (çok değişkenli analiz) yalnızca örnek ve bağlantı olarak söz edilir; M4 M3'e dayanmaz, ama M3'ün "M4'te kanıtlanacak"
  dediği her olgu burada kanıtlanır: $\det(AB)=\det A\det B$, $\det A\T=\det A$, üçgensel matrisin determinantı, satır
  işlemlerinin determinanta etkisi, tersinirlik ⇔ $\det A\ne0$, Cramer kuralı, satır rankı = sütun rankı, Gram–Schmidt,
  simetrik matrislerin köşegenleşmesi (M3'teki Lagrange kanıtına ek olarak cebirsel kanıt), dış cebir ve determinant.
- Cebirin temel teoremi (her karmaşık polinomun bir kökü vardır) ifade edilir ve kullanılır; kanıtı M8'e (Karmaşık Analiz)
  gönderilir (Bölüm~7'de bir `derinlik` kutusunda kısa bir analitik kanıt taslağı verilebilir).
- Fizik bağlantısı: F1 (dönme, eylemsizlik tensörü, bağlı salınıcılar), F3 (normal kipler), F4 (kuantum: Heisenberg'in
  matrisleri, spin, Pauli matrisleri, Bell) ve ileride F5/F10 ile köprüler; kitap bir matematik kitabıdır, fizik örnekleri
  teoremleri aydınlatır, kanıtların yerini tutmaz.
- Sayısal her değer `python3` (gerekirse numpy/sympy, yoksa saf python ya da `fractions`) ile denetlenir.

## Bölümler

### Kısım I — Denklemlerden Matrislere
1. **b01-dogrusal-denklemler — Doğrusal denklemler ve yok etme yöntemi.** Babil kil tabletlerindeki iki bilinmeyenli
   problemler; Çin'in *Dokuz Bölümde Matematik Sanatı* (Jiuzhang Suanshu, MÖ 2.–MS 1. yy), 8. bölüm *Fangcheng* ("dikdörtgen
   dizilim"): sayma çubuklarıyla tahtaya dizilen katsayılar, sütun sütun yok etme, negatif sayıların ilk kuralları; Liu Hui'nin
   yorumu (263); ilk problem: üç sınıf tahıl demetleri (3,2,1 | 39; 2,3,1 | 34; 1,2,3 | 26 → 37/4, 17/4, 11/4 dou — hesapla
   doğrula). Newton'un *Arithmetica Universalis*'i (1707) ve okul kitaplarına giren yok etme kuralı; Gauss'un Pallas
   asteroidinin yörüngesi için en küçük kareler denklemlerini çözmesi (1810) ve "Gauss yok etmesi" adının geç ve yanlış yerleşmesi
   (Grcar 2011); Wilhelm Jordan'ın jeodezi kitabı (1888) ve Gauss–Jordan.
   Matematik: doğrusal denklem, çözüm kümesi, denk sistemler; genişletilmiş matris; temel satır işlemleri ve çözüm kümesini
   korudukları (kanıt); basamak biçimi ve indirgenmiş basamak biçimi (varlık: algoritma; **teklik: tam kanıt**); serbest ve pivot
   değişkenler; tutarlılık ölçütü (pivot son sütunda değil); çözüm sayısı 0, 1 ya da sonsuz (kanıt); homojen sistemler ve
   "bilinmeyen sayısı denklemden fazlaysa sıfırdan başka çözüm vardır" (tam kanıt); genel çözüm = özel çözüm + homojen çözüm
   (kanıt); işlem sayısı ($\approx 2n^3/3$ aritmetik işlem; sayım). Örnekler: Fangcheng problemi, kimyasal denklem denkleştirme,
   bir ağda akış (trafik ya da elektrik: Kirchhoff, F2'ye köprü), interpolasyon polinomu, sonsuz çözümlü ve çözümsüz sistemler.
   Şekiller: 2 bilinmeyenli sistemlerin üç durumu (kesişen, paralel, çakışan doğrular); üç düzlemin konumları ya da Fangcheng
   tahtasının sütun düzeni (sayma çubuklarıyla); (ops.) bir ağ.
2. **b02-matrisler — Matris cebiri.** Sylvester'in "matrix" (rahim, "determinantların doğduğu yer") adını koyması (1850);
   Cayley'nin "A Memoir on the Theory of Matrices"ı (1858): matrisleri tek nesne olarak toplayıp çarpmak; Cayley ve Sylvester'in
   avukatlık ve sigortacılık yıllarındaki dostluğu (Lincoln's Inn); Sylvester'in din sınavı yüzünden Cambridge'den derece
   alamaması; Heisenberg'in Helgoland'da (Haziran 1925) "çarpımı değişmeli olmayan tablolar" bulması ve Born'un bunların matris
   olduğunu tanıması (Born–Jordan 1925). Strassen (1969): $2\times2$ çarpım 7 çarpmayla; matris çarpımının üsteli $\omega$.
   Matematik: matris, toplama, skalerle çarpma, çarpım (satır–sütun, sütunların doğrusal bileşimi, dönüşümlerin bileşkesi olarak);
   birleşme özelliği (tam kanıt), dağılma, değişmezliğin olmaması (örnekler), sıfır bölenler, birim matris; tersinir matris,
   tersinin tekliği, $(AB)^{-1}=B^{-1}A^{-1}$; temel matrisler ve satır işlemlerinin sol çarpım olduğu (kanıt); **tersinir
   matris teoremi** (tersinir ⇔ indirgenmiş basamak biçimi $I$ ⇔ $A\bx=\bzero$'ın yalnız sıfır çözümü ⇔ temel matrislerin
   çarpımı ⇔ sol ters var ⇔ sağ ters var; tam kanıt); tersin Gauss–Jordan ile hesabı; devrik ve $(AB)\T=B\T A\T$; simetrik ve ters
   simetrik matrisler; blok matrisler ve blok çarpım; LU ayrışımı (varlık ve teklik koşullarıyla kanıt; Turing 1948'de adı
   koyar), PA = LU; iz ve $\tr(AB)=\tr(BA)$ (kanıt); Strassen algoritmasının formülleri (doğrulama). Örnekler: dönme
   matrislerinin bileşkesi ve toplam formülleri, Leslie tipi nüfus geçişi ya da bir bağımlılık çizgesinin komşuluk matrisi
   ve $A^k$'nin yol sayması (kanıt), Heisenberg'in değişmezlik örneği ($2\times2$).
   Şekiller: matris çarpımı şeması (satır × sütun); düzlemde iki dönüşümün bileşkesi (sırası değişince farklı sonuç).
3. **b03-determinant — Determinantlar.** Seki Takakazu'nun *Kaifukudai no Hō*'su (1683) ve Leibniz'in l'Hôpital'e mektubu
   (1693) — bağımsız buluşlar; Cramer'in *Introduction à l'analyse des lignes courbes algébriques*'i (1750, kural ve beş noktadan
   geçen konik); Bézout, Vandermonde (1772), Laplace (1772, açılım); Gauss'un "determinant" sözcüğü (1801, kuadratik formların
   diskriminantı için); Cauchy'nin 1812 (1815'te basılan) anısı: bugünkü anlamda determinant ve çarpım teoremi (Binet ile
   aynı yıl); Jacobi (1841); Muir'in dört ciltlik determinant tarihi; Lewis Carroll'ın (C.\,L.~Dodgson) yoğunlaştırma yöntemi
   (1866).
   Matematik: permütasyonlar, ters düşmeler (inversions), işaret; işaretin çarpımsal olduğu ve bir yer değiştirmenin işareti
   değiştirdiği (tam kanıt); Leibniz formülüyle tanım; çok doğrusal, almaşık, $\det I=1$ özellikleri (kanıt) ve **bu üç özelliğin
   determinantı tek belirlediği** (tam kanıt); satır işlemlerinin etkisi; üçgensel matrisin determinantı; $\det A\T=\det A$
   (kanıt); $\det(AB)=\det A\det B$ (tam kanıt); tersinir ⇔ $\det\ne0$ (kanıt); Laplace (kofaktör) açılımı (kanıt); ek matris
   ve $A\,\mathrm{adj}A=(\det A)I$ (kanıt); Cramer kuralı (kanıt); Vandermonde determinantı (tümevarımla tam kanıt) ve
   interpolasyonun tekliği; blok üçgensel matrislerin determinantı; geometrik anlam: alan ve hacim, yönelim (birim karenin
   görüntüsü; M3, Bölüm~9'a köprü); işlem maliyeti ($n!$'e karşı $n^3$; sayısal tablo). Örnekler: $3\times3$ Sarrus, Vandermonde,
   Cramer ile $2\times2$ ve $3\times3$, konik ve beş nokta, Dodgson yoğunlaştırması ile bir $4\times4$.
   Şekiller: paralelkenarın alanı $\abs{\det}$; kayma (shear) dönüşümünün alanı koruması; (ops.) permütasyonun ters düşme çizimi.

### Kısım II — Vektör Uzayları ve Doğrusal Dönüşümler
4. **b04-vektor-uzaylari — Vektör uzayları ve altuzaylar.** Grassmann'ın *Ausdehnungslehre*'si (1844; 1862'de yeniden yazılan
   ikinci sürüm) ve neredeyse hiç okunmaması (Möbius'un ve Gauss'un tepkileri; Grassmann'ın Sanskritçeye dönüp Rigveda
   sözlüğüyle ün kazanması); Peano'nun *Calcolo geometrico secondo l'Ausdehnungslehre di H. Grassmann*'ı (1888): vektör uzayının
   ilk aksiyomatik tanımı ("sistemi lineari"), sonsuz boyutlu örnek (polinomlar); tanımın kırk yıl görmezden gelinmesi ve
   Weyl (*Raum, Zeit, Materie*, 1918), Banach (1922) ile yerleşmesi (G.\,H.~Moore, "The axiomatization of linear algebra:
   1875–1940", *Historia Math.* 22, 1995). Cisim kavramı (Dedekind, Weber 1893) — kısaca.
   Matematik: cisim (aksiyomlar, örnekler $\Q,\R,\C,\F_2,\F_p$ — ayrıntısı M6'da); vektör uzayı aksiyomları; örnekler: $\F^n$,
   matris uzayları, polinomlar $\F[x]$ ve $\mathcal P_n$, fonksiyon uzayları $\F^X$, $C[a,b]$, diziler, homojen doğrusal
   diferansiyel denklemin çözüm kümesi ($y''+y=0$); aksiyomlardan sonuçlar: sıfırın ve tersin tekliği, $0\bv=\bzero$,
   $c\bzero=\bzero$, $(-1)\bv=-\bv$, $c\bv=\bzero\Rightarrow c=0$ ya da $\bv=\bzero$ (tam kanıtlar; Kısım~0'ın aksiyomatik
   yöntemine örnek); altuzay ölçütü (kanıt), altuzay olmayan örnekler; kesişim (kanıt), birleşimin genellikle altuzay olmaması
   (kanıt: $U\cup W$ altuzay ⇔ biri ötekini kapsar); doğrusal bileşim ve germe, germenin en küçük altuzay olduğu (kanıt);
   toplam ve direkt toplam ($U\oplus W$ ⇔ $U\cap W=\{\bzero\}$; kanıt); sıfır uzayı ve sütun uzayı; $\F_2^7$'de Hamming kodu
   (Hamming 1950) bir altuzay olarak: tek hatayı düzelten kod (örnek ve sendrom). Şaşırtan: $\R$, $\Q$ üzerinde bir vektör
   uzayıdır; $\C^n$ hem $\C$ hem $\R$ üzerinde uzaydır (boyutlar farklı, Bölüm~5'e gönder).
   Şekiller: $\R^3$'ün altuzayları (orijinden geçen doğru ve düzlem) ve altuzay olmayan kaydırılmış düzlem; iki doğrunun
   birleşiminin altuzay olmayışı ya da Hamming kodunun Venn diyagramı (üç daire, yedi bölge).
5. **b05-taban-boyut — Doğrusal bağımsızlık, taban ve boyut.** Grassmann'ın 1862'deki değiştirme fikri ve Steinitz'in
   (1913, *J. reine angew. Math.*) değiştirme önsavı; Frobenius'un rank kavramı (1879); Hamel'in (1905) $\R$'nin $\Q$ üzerinde
   tabanı ve Cauchy'nin fonksiyonel denklemi $f(x+y)=f(x)+f(y)$'nin sürekli olmayan çözümleri; Zorn (1935) ve her vektör uzayının
   bir tabanı olması; Blass (1984): "her vektör uzayının tabanı vardır" önermesi Seçim Aksiyomu'na denktir (yalnızca bilgi).
   Matematik: doğrusal bağımlılık/bağımsızlık (tanım ve denk biçimler; kanıt); taban ve koordinatların tekliği (kanıt);
   **Steinitz değiştirme önsavı** (tam kanıt); boyutun iyi tanımlılığı (kanıt); bağımsız kümeyi tabana genişletme ve geren kümeden
   taban çıkarma (kanıt); $\dim U\le\dim V$, eşitlik ⇒ $U=V$ (kanıt); **$\dim(U+W)=\dim U+\dim W-\dim(U\cap W)$** (tam kanıt);
   **satır rankı = sütun rankı** (tam kanıt) ve rank; sonsuz boyutlu uzaylar ($\F[x]$, $C[0,1]$); sonsuz boyutta taban: Zorn
   önsavıyla varlık (kanıt; M1 Bölüm~16'ya dayanarak) ve Hamel tabanıyla sürekli olmayan toplamsal fonksiyon (kanıt); $\R$'nin
   $\Q$ üzerinde boyutunun sayılamaz olduğu (kanıt, M1'in sayılabilirlik sonuçlarıyla). Örnekler: $\R^3$'te bağımsızlık sınaması,
   polinom tabanları (Lagrange tabanı, Bernstein tabanı), $\C$ üzerinde ve $\R$ üzerinde $\C^n$'nin boyutu, sihirli kareler
   uzayının boyutu, matris uzaylarının boyutları, simetrik matrisler $n(n+1)/2$.
   Şekiller: iki farklı tabanda aynı vektörün koordinatları (eğik ızgara); düzlemde bağımlı ve bağımsız vektörler.
6. **b06-dogrusal-donusumler — Doğrusal dönüşümler ve rank–sıfırlık teoremi.** Peano'nun 1888'de doğrusal dönüşümleri ve
   bunların uzayını tanımlaması; Sylvester'in "sıfırlık yasası" (law of nullity, 1884); Möbius'un *Barycentrische Calcul*'u (1827)
   ve izdüşümsel geometri; bilgisayar grafiğinde dönüşüm matrisleri ve homojen koordinatlar (L.\,G.~Roberts, 1965); Fredholm (1903)
   alternatifinin sonlu boyutlu kökeni.
   Matematik: doğrusal dönüşüm, örnekler (dönme, yansıma, izdüşüm, kayma, türev ve integral işlemcileri, iz, devrik, kaydırma);
   çekirdek ve görüntü altuzaydır (kanıt); birebir ⇔ $\ker=\{\bzero\}$ (kanıt); **rank–sıfırlık teoremi** (tam kanıt) ve
   sonuçları (sonlu boyutta birebir ⇔ örten ⇔ tersinir; sonsuz boyutta kaydırma işlemcisiyle karşı örnek); izomorfizm ve her
   $n$ boyutlu uzayın $\F^n$'ye izomorf olduğu (kanıt); tabana göre matris, bileşke ↔ çarpım (kanıt); taban değişimi ve benzerlik
   $[T]_{\mathcal B'}=P^{-1}[T]_{\mathcal B}P$ (kanıt); $\mathcal L(V,W)$ ve boyutu $mn$; dual uzay, dual taban, $\dim V^*=\dim V$
   (kanıt), çift dual ve doğal izomorfizm $V\to V^{**}$ (kanıt; "doğal" sözcüğünün felsefesi: Eilenberg–Mac Lane 1945);
   sıfırlayıcı (annihilator) ve $\dim U+\dim U^0=\dim V$ (kanıt); dual dönüşüm ve matrisinin devrik olduğu (kanıt); bölüm uzayı
   $V/U$ ve $\dim V/U=\dim V-\dim U$ (kanıt); sonlu boyutlu Fredholm alternatifi (kanıt). Örnekler: türev işlemcisinin
   $\mathcal P_3$'teki matrisi, izdüşüm ve yansıma matrisleri, Lagrange interpolasyonunun dual taban yorumu, Simpson kuralının
   dual uzay kanıtı (değerlendirme fonksiyonelleri), homojen koordinatlarla öteleme.
   Şekiller: birim karenin dönme, kayma, izdüşüm ve yansıma altındaki görüntüleri; çekirdek ve görüntü şeması (rank–sıfırlık).

### Kısım III — Özdeğerler ve Yapı
7. **b07-ozdegerler — Özdeğerler ve özvektörler.** Euler'in katı cisimlerin asal eksenleri (1750'ler; *Theoria motus corporum
   solidorum*, 1765); Lagrange'ın gezegen yörüngelerinin seküler pertürbasyonları (1770'ler) ve Laplace; Cauchy'nin 1829'da
   simetrik matrislerin özdeğerlerinin gerçel olduğunu kanıtlaması ("équation caractéristique"); Hilbert'in "Eigenwert" sözcüğü
   (1904, integral denklemleri) ve İngilizcedeki yarı Almanca "eigenvalue"; Fibonacci dizisinin kapalı formülü (de Moivre 1718,
   Binet 1843) ve altın oran; Google'ın PageRank'i (1998; ayrıntı Bölüm~13).
   Matematik: özdeğer, özvektör, özuzay; karakteristik polinom $\det(\lambda I-A)$, derecesi, iz ve determinantla ilişkisi
   (kanıt); benzer matrislerin aynı karakteristik polinomu (kanıt); farklı özdeğerlere ait özvektörlerin bağımsızlığı (tam
   kanıt); köşegenleştirme ölçütü ($n$ bağımsız özvektör ⇔ köşegenleşir; kanıt); cebirsel ve geometrik katlılık, geometrik ≤
   cebirsel (kanıt); özdeğerlerin toplamı = iz, çarpımı = determinant (C üzerinde; kanıt); cebirin temel teoremi (ifade; Gauss
   1799; kanıt M8'de) ⇒ her karmaşık matrisin özdeğeri vardır; gerçel dönme matrisinin gerçel özdeğeri olmaması; $A^k$ ve
   Fibonacci formülü (tam türetme); doğrusal yinelemeler $x_{k+1}=Ax_k$ ve uzun dönem davranışı; $2\times2$ Markov matrisi;
   üçgensel matrislerin özdeğerleri; $AB$ ve $BA$'nın aynı özdeğerleri (kanıt). Örnekler: $2\times2$ ve $3\times3$ hesaplar,
   Fibonacci, bir nüfus/geçiş modeli, köşegenleşmeyen $\begin{psmallmatrix}1&1\\0&1\end{psmallmatrix}$, dönme matrisi
   ($\pm i$), bağlı iki yayın kipleri (F3'e köprü; ayrıntısı Bölüm~11).
   Şekiller: bir dönüşümün birim çember üzerindeki vektörlere etkisi (özvektörler yön değiştirmez); $x_{k+1}=Ax_k$
   yinelemesinin baskın özvektöre yaklaşması (faz düzleminde noktalar).
8. **b08-jordan — Cayley–Hamilton teoremi ve Jordan normal biçimi.** Hamilton'un kuaterniyonlar için gözlemi (1853, *Lectures on
   Quaternions*); Cayley'nin 1858 anısında $2\times2$ için doğrulayıp $3\times3$ için denetledikten sonra "biçimsel bir kanıta
   girişmeyi gerekli görmedim" demesi; Frobenius'un genel kanıtı (1878); Weierstrass'ın temel bölenleri (1868); Jordan'ın
   *Traité des substitutions*'ı (1870); Jordan–Kronecker kavgası (1874; Brechenmacher'in çalışmaları).
   Matematik: matris polinomları, en küçük polinom ve varlığı/tekliği (kanıt); özdeğerlerin en küçük polinomun kökleri olduğu
   (kanıt); Schur üçgenleştirmesi C üzerinde (tümevarımla tam kanıt; birimsel sürümü Bölüm~11'de); **Cayley–Hamilton teoremi**
   (tam kanıt: ek matris yoluyla; ikinci kanıt üçgenleştirmeyle) ve "$\det(\lambda I-A)$'da $\lambda$ yerine $A$ koymak" yanlış
   kanıtının neden yanlış olduğu (`sasirtan`); genelleştirilmiş özuzaylar, asal ayrışım teoremi (kanıt); köşegenleşebilir ⇔
   en küçük polinomun katlı kökü yok (kanıt); sıfırkuvvetli (nilpotent) işlemciler ve zincir yapısı (kanıt); **Jordan normal
   biçimi** (varlık: tam kanıt; teklik: blok sayılarının $\dim\ker(A-\lambda I)^k$'den hesaplandığı formülle kanıt); Jordan
   bloğunun kuvvetleri; matris üsteli $e^{A}=\sum A^k/k!$ (yakınsaklık; $e^{tA}$ ile $\bx'=A\bx$'in çözümü; M5'e köprü);
   $e^{A+B}\ne e^Ae^B$ örneği. Örnekler: $3\times3$ Jordan biçimi hesabı, Cayley–Hamilton ile ters ve $A^{100}$ hesabı,
   $e^{tJ}$, sönümlü salınıcının kritik sönüm durumu (Jordan bloğu!), değişmeli olmayan $e^{A+B}$.
   Şekiller: Jordan bloklarının "nokta diyagramı" (Young çizelgesi biçiminde zincirler); $2\times2$ sistemlerin faz portreleri
   (düğüm, semer, sarmal, Jordan durumu).

### Kısım IV — İç Çarpım ve Geometri
9. **b09-ic-carpim — İç çarpım uzayları ve dikgenlik.** Fourier'nin ısı kuramı (1807, 1822) ve dikgen fonksiyonlarla açılım;
   Parseval (1799) ve Bessel (1828) eşitsizlikleri; Legendre polinomları (1782–85, çekim kuramı); Laplace'ın 1812–16'daki
   dikgenleştirme hesabı; Jørgen Pedersen Gram (1883, sigortacı, en küçük kareler ve seri açılımları) ve Erhard Schmidt (1907,
   integral denklemleri); Hilbert uzayının doğuşu (Hilbert 1904–10, Schmidt 1908, von Neumann 1929 adlandırma).
   Matematik: gerçel ve karmaşık iç çarpım aksiyomları; örnekler ($\R^n$, $\C^n$, $C[a,b]$ üzerinde $\int fg$, ağırlıklı iç
   çarpımlar, matrisler için $\tr(A\T B)$); norm; **Cauchy–Schwarz** (karmaşık durumda tam kanıt), üçgen eşitsizliği,
   paralelkenar yasası ve polarizasyon (kanıt; hangi normların iç çarpımdan geldiği: Jordan–von Neumann 1935, ifade); dikgenlik,
   Pisagor; dikgen birimli kümeler bağımsızdır (kanıt); **Gram–Schmidt** (tam kanıt) ve QR ayrışımı (kanıt); dikgen tümleyen
   ve $V=U\oplus U^\perp$ (kanıt); **izdüşüm teoremi**: en iyi yaklaşım (tam kanıt); Bessel eşitsizliği (kanıt) ve Parseval
   özdeşliği (sonlu boyutta); en küçük kareler ve normal denklemler $A\T A\hat{\bx}=A\T\bb$ (kanıt; M3, Bölüm~5'teki regresyon
   doğrusuna köprü); Legendre polinomlarının Gram–Schmidt ile elde edilmesi; Fourier katsayıları ve trigonometrik sistemin
   dikgenliği (kanıt); sonlu boyutta Riesz temsil teoremi (kanıt); ek (adjoint) işlemcinin varlığı ve matrisi (kanıt).
   Örnekler: $\R^3$'te Gram–Schmidt, bir doğruya ve düzleme izdüşüm, $[-1,1]$'de $P_0,\dots,P_3$, $\sin$'e en iyi kübik
   yaklaşım (hesaplı), Kepler/regresyon verisi, kare dalganın Fourier açılımı ve Bessel eşitsizliğinin sayısal denetimi.
   Şekiller: bir vektörün altuzaya dikgen izdüşümü; Gram–Schmidt'in iki adımı; Legendre polinomlarının grafikleri.
10. **b10-dikgen-donusumler — Dikgen dönüşümler, dönmeler ve yansımalar.** Euler'in dönme teoremi (1775/76: "katı bir cismin bir
    noktası sabitken her yer değiştirmesi bir eksen etrafında dönmedir"); Rodrigues'in formülü (1840) ve Hamilton'un
    kuaterniyonları; Cayley dönüşümü (1846); Cartan–Dieudonné teoremi; Householder yansımaları (1958) ve Givens dönmeleri (1958);
    Apollo 11'in "gimbal kilidi" kaygısı ve uzay araçlarında kuaterniyonlar (doğrulanmadıkça yazma); Shoemake (1985) ve bilgisayar
    canlandırmasında kuaterniyonlar.
    Matematik: izometri; iç çarpımı koruyan ⇔ normu koruyan (polarizasyonla kanıt) ⇔ sütunları dikgen birimli; dikgen matrisler,
    $\det=\pm1$ (kanıt), $O(n)$ ve $SO(n)$ gruplardır (kanıt); düzlemin dikgen dönüşümlerinin sınıflandırılması (dönme ya da yansıma;
    tam kanıt); iki yansımanın bileşkesi dönmedir (kanıt, açı iki katı); **Euler'in dönme teoremi** ($SO(3)$'ün her elemanının
    özdeğeri 1'dir; tam kanıt) ve dönme açısı $\tr R=1+2\cos\theta$ (kanıt); Rodrigues formülü (türetme); Householder yansıması
    $H=I-2\bu\bu\T$ ve her dikgen dönüşümün en çok $n$ yansımanın çarpımı olduğu (Cartan–Dieudonné, $\R^n$ için tam kanıt);
    $\R^n$'nin her izometrisinin $\bx\mapsto Q\bx+\bb$ biçiminde olduğu (tam kanıt); birimsel (unitary) matrisler ve $U(n)$;
    dikgen matrislerin karmaşık özdeğerlerinin modülü 1'dir (kanıt); gerçel dikgen matrisin blok köşegen biçimi (ifade, Bölüm~11'de
    kanıt); kuaterniyonlarla dönme (birim kuaterniyon $q\bv\bar q$; doğrulama örnekle), $SU(2)\to SO(3)$ ikiye bir örtüsü (bilgi).
    Örnekler: $\R^3$'te bir eksen etrafında $120^\circ$ dönme matrisi (küpün köşegeni; koordinat eksenlerini döngüsel değiştirir),
    verilen bir dikgen matrisin eksen ve açısının bulunması, Householder ile QR'nin ilk adımı, iki ayna arasındaki görüntüler,
    düzlemde kristalografik kısıt ($\tr$ tamsayı ⇒ yalnız 1, 2, 3, 4, 6 katlı dönmeler; kanıt).
    Şekiller: hiperdüzleme göre yansıma ($H\bx$); iki yansımanın bileşkesi olarak dönme; (ops.) dönme ekseni ve açısı.
11. **b11-spektral-teorem — Spektral teorem ve kuadratik formlar.** Cauchy (1829) ve gezegenlerin seküler eşitsizlikleri;
    Jacobi'nin dönmeli köşegenleştirme yöntemi (1846); Sylvester'in eylemsizlik yasası (1852; "kanıtı o kadar basit ki ..." sözü
    doğrulanırsa); Hermite (1855) Hermitsel formlar; Hilbert'in "spektrum" sözcüğü (1904–06) ve yirmi yıl sonra atom tayflarıyla
    gelen şaşırtıcı uyum (anlatılır); Weyl (1912) özdeğerlerin asimptotiği ("Bir davulun sesini duyabilir misiniz?" Kac 1966 —
    yalnızca bilgi); Courant–Fischer (1905/1920) min–maks.
    Matematik: ek işlemci; öz-eşlenik (self-adjoint) işlemcilerin özdeğerleri gerçeldir ve farklı özdeğerlere ait özvektörleri
    diktir (kanıt); **gerçel spektral teorem** (cebirsel tam kanıt: değişmez altuzay + tümevarım; M3, Bölüm~7'deki Lagrange
    kanıtına gönder); birimsel Schur ve **normal matrisler için spektral teorem** (tam kanıt); spektral ayrışım
    $A=\sum\lambda_iP_i$ ve matris fonksiyonları ($\sqrt A$, $e^A$); kuadratik formlar, asal eksenler teoremi (kanıt) ve
    koniklerin/kuadriklerin sınıflandırması; **Sylvester eylemsizlik yasası** (tam kanıt); pozitif belirlilik ölçütleri:
    özdeğerler, Cholesky ayrışımı $A=LL\T$ (varlık ve teklik: tam kanıt), baş minörler (M3, Bölüm~5'teki Sylvester ölçütüne
    farklı bir kanıt: Cholesky üzerinden); Rayleigh bölümü ve **Courant–Fischer min–maks teoremi** (tam kanıt); özdeğerlerin
    serpişmesi (Cauchy interlacing; kanıt Courant–Fischer'den); bağlı salınıcıların normal kipleri ($M\ddot{\bx}=-K\bx$,
    eşzamanlı köşegenleştirme; kanıt). Örnekler: $3\times3$ simetrik matrisin köşegenleştirilmesi, $5x^2-4xy+8y^2=36$
    elipsinin asal eksenleri, iki bağlı sarkaç ve vuru (F3'e köprü), üç kütleli zincir, eylemsizlik tensörü (F1'e köprü).
    Şekiller: döndürülmüş elips ve asal eksenleri; bağlı sarkaçların iki normal kipi.
12. **b12-svd — Tekil değer ayrışımı.** Beltrami (1873) ve Jordan'ın (1874) birbirinden habersiz buluşları; Sylvester (1889);
    Schmidt (1907, sonsuz boyut) ve Weyl (1912); Eckart–Young (1936, psikometri); Golub–Kahan (1965) ve Golub–Reinsch (1970)
    algoritmaları; Pearson (1901) ve Hotelling (1933) temel bileşenler analizi; Netflix Ödülü (2006–2009) ve matris
    çarpanlarına ayırma; G.\,W.~Stewart, "On the early history of the singular value decomposition" (*SIAM Review* 35, 1993).
    Matematik: $A\T A$'nın pozitif yarı belirliliği; **SVD'nin varlığı** (tam kanıt) ve tekil değerlerin tekliği; geometrik
    anlam: birim kürenin elipsoide gitmesi; dört temel altuzay ve dikgen tabanları (Strang'ın "lineer cebirin temel teoremi");
    rank $=$ sıfırdan farklı tekil değer sayısı; işlemci normu $\norm{A}_2=\sigma_1$ ve Frobenius normu (kanıt); **Eckart–Young
    teoremi** (2-normunda tam kanıt; Frobenius için ifade ve kısa kanıt ya da taslak); Moore–Penrose sözde tersi (Moore 1920,
    Penrose 1955), dört Penrose koşulu, en küçük normlu en küçük kareler çözümü (kanıt); kutupsal ayrışım $A=QP$ (kanıt) ve
    deformasyon (F19'a bakış); koşul sayısı $\sigma_1/\sigma_n$ (Bölüm~14'e köprü); PCA'nın SVD ile yapılması ve varyansı en
    büyükleyen yönün ilk tekil vektör olduğu (kanıt). Örnekler: $2\times2$ ve $3\times2$ SVD hesabı, rank-1 ve rank-2
    yaklaşımlar (küçük bir "görüntü" matrisiyle sayısal), sözde ters ile en küçük kareler, bir veri bulutunun PCA'sı.
    Şekiller: birim çemberin elipse gitmesi ($V$, $\Sigma$, $U$ adımları); tekil değerlerin azalışı ve rank-$k$ hatası ya da
    PCA'da asal eksenli nokta bulutu.

### Kısım V — Uygulamalar ve Ufuklar
13. **b13-markov-pagerank — Pozitif matrisler, Markov zincirleri ve PageRank.** Markov'un 1906 zincirleri ve Nekrasov'la
    (büyük sayılar yasasının bağımsızlık gerektirdiği iddiası) tartışması; *Yevgeni Onegin*'in ilk 20\,000 harfinde ünlü–ünsüz
    geçişleri (1913); Perron (1907) ve Frobenius (1908–1912); Leontief'in girdi–çıktı modeli (1936; Nobel 1973); Leslie
    matrisleri (1945); Brin ve Page'in PageRank'i (1998, sönüm $0{,}85$); Langville–Meyer, *Google's PageRank and Beyond* (2006).
    Matematik: negatif olmayan ve pozitif matrisler; stokastik matrisler ve $1$'in özdeğer olduğu, $\abs\lambda\le1$ (kanıt);
    durağan dağılım; **pozitif matrisler için Perron teoremi** (tam kanıt: baskın özdeğerin basitliği ve pozitif özvektör); düzenli
    stokastik matrislerde $A^k\to\bpi\mathbf 1\T$ yakınsaması (tam kanıt) ve yakınsama hızının ikinci özdeğerle ilişkisi; kuvvet
    yöntemi ve yakınsama hızı (kanıt); PageRank: Google matrisi $G=\alpha S+(1-\alpha)\frac1n\mathbf 1\mathbf 1\T$, varlık ve teklik,
    $\abs{\lambda_2}\le\alpha$ (kanıt ya da taslak); indirgenemez matrisler ve Perron–Frobenius'un ifadesi (periyodiklik örneği);
    Leontief modeli ve Neumann serisi $(I-A)^{-1}=\sum A^k$ ($\norm{A}<1$ ya da $\rho(A)<1$ için kanıt); Leslie nüfus modeli ve
    büyüme hızı; soğurucu zincirler ve kumarbazın iflası (temel matris $N=(I-Q)^{-1}$; kanıt). Örnekler: üç durumlu hava durumu
    zinciri, 4–5 sayfalık küçük bir ağda PageRank (python ile hesaplı), Leontief'in iki sektörlü ekonomisi, Leslie matrisi, Onegin
    ünlü–ünsüz zinciri (Markov'un sayılarıyla, doğrulanırsa), kumarbazın iflası.
    Şekiller: Markov zincirinin geçiş çizgesi; küçük bir ağın bağlantı çizgesi (PageRank değerleriyle); (ops.) kuvvet yöntemi
    yakınsama grafiği.
14. **b14-sayisal-lineer-cebir — Sayısal lineer cebir: hata, kararlılık ve yinelemeli yöntemler.** Gauss'un Gerling'e mektubu
    (1823: yinelemeli yöntemin "yarı uykuda" yapılabileceği); Jacobi (1845); Seidel (1874); von Neumann–Goldstine (1947) "Numerical
    inverting of matrices of high order" ve karamsarlık; Turing (1948) "Rounding-off errors in matrix processes": koşul sayısı ve
    LU adı; Wilkinson'ın geri hata analizi ve "hain polinom"u (1959/1984); Hestenes–Stiefel (1952) eşlenik gradyan; Francis (1961)
    ve Kublanovskaya (1961) QR algoritması; 20. yüzyılın on algoritması listesi (Dongarra–Sullivan, *Computing in Science & Eng.*
    2000); LINPACK ve TOP500 (1993'ten beri).
    Matematik: vektör ve matris normları, uyumlu normlar, $\rho(A)\le\norm{A}$ (kanıt); **koşul sayısı ve göreli hata sınırı**
    $\frac{\norm{\delta\bx}}{\norm{\bx}}\le\kappa(A)\frac{\norm{\delta\bb}}{\norm{\bb}}$ (tam kanıt; matris pertürbasyonu da);
    Hilbert matrisinin kötü koşulluluğu (sayısal tablo); kayan nokta aritmetiği ve makine epsilonu; kısmi pivotlamanın gerekçesi
    ($\epsilon$ pivot örneği, sayısal); **Gershgorin daire teoremi** (Gershgorin 1931; tam kanıt) ve kesin köşegen baskın
    matrislerin tersinirliği (kanıt); **$A^k\to0\iff\rho(A)<1$** (tam kanıt, Jordan biçimiyle); Jacobi ve Gauss–Seidel
    yinelemeleri, kesin köşegen baskın matrislerde yakınsama (tam kanıt); kuvvet yöntemi, ters kuvvet yöntemi ve Rayleigh bölümü;
    QR algoritmasının fikri ve basit biçimde neden çalıştığı (taslak ya da $2\times2$ deney); eşlenik gradyan yönteminin fikri
    (en dik inişe karşı; $n$ adımda biter: kanıt ya da taslak; M3, Bölüm~4'teki en dik inişe köprü). Örnekler: $2\times2$ kötü
    koşullu sistem ($1{,}0001$), Hilbert matrisinin koşul sayıları ($n=2,\dots,10$), pivotsuz ve pivotlu yok etme karşılaştırması,
    Gershgorin daireleri, Jacobi/Gauss–Seidel yinelemelerinin tablosu, Poisson denkleminin ayrıklaştırılması (tri-köşegen
    matris, özdeğerleri $2-2\cos\frac{k\pi}{n+1}$: kanıt).
    Şekiller: Gershgorin daireleri ve özdeğerler; neredeyse paralel iki doğru (kötü koşul); (ops.) yineleme hatasının yarı
    logaritmik grafiği.
15. **b15-tensorler — Çok doğrusal cebir: tensörler, dış cebir ve kuantum.** Ricci ve Levi-Civita'nın mutlak diferansiyel hesabı
    (1900) ve Einstein'ın Grossmann'la tensör hesabını öğrenmesi (1912), toplam uzlaşımı (1916); Grassmann'ın dış çarpımına dönüş;
    Dirac'ın braket gösterimi (1939) ve von Neumann'ın *Mathematische Grundlagen der Quantenmechanik*'i (1932); Pauli matrisleri
    (1927); Schrödinger'in "dolanıklık" (Verschränkung) sözcüğü (1935); tensör ağları ve yapay zekâ (yalnızca bilgi).
    Matematik: çift doğrusal formlar ve matrisleri, simetrik ve almaşık formlar; tensör çarpımı $V\otimes W$ (evrensel özellikle
    tanım; varlık ve taban $\{\be_i\otimes\mathbf f_j\}$: tam kanıt; $\dim=mn$); Kronecker çarpımı ve $(A\otimes B)(C\otimes D)
    =AC\otimes BD$ (kanıt); $\mathcal L(V,W)\cong V^*\otimes W$ (kanıt); tensör rankı ve matris rankı (2-tensörler için eşitlik;
    kanıt); **Schmidt ayrışımı** (SVD'den; kanıt) ve dolanıklık: çarpım durumu ⇔ Schmidt rankı 1 (kanıt); Bell durumu dolanıktır
    (kanıt; F4'e köprü); almaşık tensörler, dış güç $\Lambda^kV$, $\dim\Lambda^kV=\binom nk$ (kanıt); **determinantın dış cebirle
    tanımı**: $\Lambda^nV$ tek boyutludur ve $T$'nin $\Lambda^nV$'ye etkisi $\det T$ ile çarpmadır (kanıt; $\det(ST)=\det S\det T$'nin
    tek satırlık kanıtı) — M3, Bölüm~15'e köprü; Pauli matrisleri, komütatörler, $\mathfrak{su}(2)$ ve $\R^3$ vektörel çarpımı
    (kanıt); sonsuz boyuta bakış: $\ell^2$, kaydırma işlemcisi (birebir ama örten değil; özdeğeri yok), Heisenberg'in
    $[X,P]=i\hbar I$'sının sonlu boyutta imkânsızlığı (iz kanıtı; tam). Örnekler: iki kübitin Kronecker çarpımı, CNOT ve
    dolanıklık üretimi, $\Lambda^2\R^3\cong\R^3$ ve vektörel çarpım, eylemsizlik tensörünün dönüşüm kuralı, bir 2-tensörün rankı.
    Şekiller: Kronecker çarpımının blok yapısı; (ops.) Bloch küresi ya da bir 2-tensörün Schmidt ayrışımı şeması.

Ekler: A. Formül ve teorem özeti (`ek-ozet.tex`); B. Kronoloji; C. Kim kimdir?; D. Seçilmiş yanıtlar (Kısım 0 + 15 bölüm).
Kaynakça + Kısım 0 kaynakları. Ekler ve kaynakça kitap bitince `python3 araclar/ekleri_olustur.py matematik-4-lineer-cebir --yaz`
ile `notlar/bNN.md`'lerden üretilir (M3'teki gibi).

## Başlıca kaynaklar (yazarlar için öneri)
Ders kitapları: Axler, *Linear Algebra Done Right* (3. bs. 2015; 4. bs. 2024); Halmos, *Finite-Dimensional Vector Spaces*
(2. bs. 1958); Hoffman–Kunze, *Linear Algebra* (2. bs. 1971); Strang, *Introduction to Linear Algebra* (5. bs. 2016) ve
*Linear Algebra and Its Applications*; Horn–Johnson, *Matrix Analysis* (2. bs. 2013); Lang, *Linear Algebra* (3. bs. 1987);
Treil, *Linear Algebra Done Wrong*; Trefethen–Bau, *Numerical Linear Algebra* (1997); Golub–Van Loan, *Matrix Computations*
(4. bs. 2013); Meyer, *Matrix Analysis and Applied Linear Algebra* (2000); Shilov, *Linear Algebra*; Gelfand, *Lectures on
Linear Algebra*. Tarih: Kline, *Mathematical Thought from Ancient to Modern Times* (1972); Katz, *A History of Mathematics*
(3. bs. 2009); Hawkins, "Cauchy and the spectral theory of matrices" (*Historia Math.* 2, 1975, 1–29) ve "Another look at
Cayley and the theory of matrices" (*Arch. Internat. Hist. Sci.* 26, 1977); Hawkins, *The Mathematics of Frobenius in Context*
(2013); Moore, "The axiomatization of linear algebra: 1875–1940" (*Historia Math.* 22, 1995, 262–303); Grcar, "How ordinary
elimination became Gaussian elimination" (*Historia Math.* 38, 2011, 163–218) ve "Mathematicians of Gaussian elimination"
(*Notices AMS* 58, 2011, 782–792); Stewart, "On the early history of the singular value decomposition" (*SIAM Review* 35, 1993,
551–566); Muir, *The Theory of Determinants in the Historical Order of Development* (4 cilt, 1906–1923); Shen–Crossley–Lun,
*The Nine Chapters on the Mathematical Art: Companion and Commentary* (1999); Dauben, "Chinese mathematics" (Katz ed.,
*The Mathematics of Egypt, Mesopotamia, China, India, and Islam*, 2007); Parshall, *James Joseph Sylvester: Jewish Mathematician
in a Victorian World* (2006); Crilly, *Arthur Cayley: Mathematician Laureate of the Victorian Age* (2006); Hayes,
"First links in the Markov chain" (*American Scientist* 101, 2013);
Langville–Meyer, *Google's PageRank and Beyond* (2006); MacTutor (St Andrews) biyografileri.
