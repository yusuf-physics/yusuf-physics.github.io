# M1 — Mantık, Kümeler ve Kanıt: Kesinliğin Hikâyesi (yazım planı)

Her bölüm ayrı bir dosyadır (`bolumler/bNN-ad.tex`). Kitap `kitap.tex` ile derlenir; Kısım 0 ortak `../ortak/kuram-kurma.tex`'tir (M0, bölüm 0;
başka bir oturumda yazılıyor). Hedef: ≥ 200 A4 sayfa: Kısım 0 ≈ 22 s, ön kısım ≈ 6 s, 17 bölüm × ≈ 12 s, ekler + kaynakça ≈ 12 s.

## Ortak kurallar (her yazar için)
- Biçim ve ton: `../STIL.md`; örnek bitmiş bölüm F2'nin `../fizik-2-elektromanyetizma/bolumler/b01-yuk.tex`'i (ton, kutu kullanımı, alıştırma biçimi).
- Ortamlar: `../ortak/onsoz.tex`: `hikaye`, `etki`, `felsefe`, `sasirtan`, **`kuramnotu`** (matematik kitaplarında `modelnotu` yerine; Kısım 0'daki
  kuram kurma döngüsüne — örnekle oynamak, tanım, san, kanıt, karşı örnek, soyutlama, aksiyomlaştırma — geri bağlanır), `derinlik`, `ornek`, `ozet`,
  `tanim`, `teorem`, `onerme`, `lemma`, `sonuc`, `aksiyom`, `karsiornek`, `sanit`, `kanit`, `\alistirmalar` + `alist`, `\zor`, `\eng`.
  M1'e özgü makrolar `m1-makrolar.tex`: `\N \Z \Q \C` (`\R` önsözde), `\Pow{A}` (kuvvet kümesi), `\card{A}` ($|A|$), `\esdeg` ($\Leftrightarrow$),
  `\gerek` ($\Rightarrow$), `\vdash`, `\models`, `\set{x}{P(x)}` (küme yazımı $\{x : P(x)\}$), `\tumle{A}` (tümleyen $A^c$), `\bos` ($\varnothing$),
  `\dom`, `\ran`, `\id`, `\aleph`. `bussproofs` (çıkarım ağaçları: `\AxiomC`, `\UnaryInfC`, `\BinaryInfC`, `\DisplayProof`) ve `tikz-cd` yüklü.
- Gönderimler: başka bölümlere `\ref` VERME; "Bölüm~7", "Kısım~0", "M2", "M6", "F0" gibi düz metinle. Etiketler `\label{bNN:...}`.
- **Kısım 0 (M0) şunları anlatır; yeniden anlatma, en çok bir-iki cümleyle hatırlat ve "Kısım~0" diye gönder:** √2'nin irrasyonelliği ve Hippasos söylencesi;
  kuram kurma döngüsünün yedi adımı; Fermat sayıları ve 641; $n^2+n+41$; çemberde bölgeler; Pólya sanısı; 1'in neden asal olmadığı; fonksiyon kavramının Euler→Dirichlet evrimi;
  ε–δ tanımının tarihi; kanıt yöntemlerinin birer örnekle tanıtımı (doğrudan, karşıt-olumlu, çelişki, asalların sonsuzluğu ve 30031, tümevarımla $1+\dots+n$ ve Gauss anekdotu,
  güçlü tümevarım, $\sqrt2^{\sqrt2}$, güvercin yuvası, Cantor köşegeni ile $(0,1)$'in sayılamazlığı); Lakatos ve Euler formülü; Öklid ve paralel postulatı; Hilbert'in bira bardakları;
  Peano aksiyomları ve $a+b=b+a$ kanıtı; Russell paradoksu ve Frege'nin eki (kısa); Banach–Tarski (kısa); Hilbert programı ve Gödel'in kanıt fikri; Bourbaki.
  M1 bunların **derinleştirilmiş, eksiksiz kanıtlı** sürümünü verir; aynı örneği kullanacaksan farklı açıdan, daha ayrıntılı ele al.
- Her bölüm: `\chapter{...}` + `\label{bNN:ch}`, epigraf (kısa, kaynağı belli; çeviri), `hikaye` kutusu, `\section`'lar, tanım/teorem + **eksiksiz kanıt**,
  en az 4 çözümlü örnek, en az birer `etki`, `felsefe`, `sasirtan`, `kuramnotu` kutusu, 1–3 TikZ şekli (Venn diyagramı, Hasse diyagramı, çıkarım ağacı, köşegen tablosu…),
  `ozet`, `\alistirmalar` ile 12–16 alıştırma (çoğu "kanıtlayın" türü; son 2–3'ü `\zor`).
- Uzunluk: test derlemesinde **en az 12, hedef 13–14 sayfa** (≈36–44 KB .tex). Boşlukla değil içerikle.
- Tarih/atıf: yalnızca emin olunanlar; kuşkuluyu web aramasıyla doğrula; doğrulanamayan anekdotu "anlatılır/söylenceye göre" diye işaretle ya da yazma.

## Bölümler

### Kısım I — Mantık
1. **b01-akil-yurutme — Akıl Yürütmenin Kuralları: Aristoteles'ten Leibniz'e.** Aristoteles'in *Organon*'u, *Önce Analitikler*: kıyas, figürler ve kipler (Barbara, Celarent, …),
   orta terim; geçerlilik ile doğruluk ayrımı (geçerli ama yanlış sonuçlu ve geçersiz ama doğru sonuçlu örnekler); Megaralılar ve Stoacılar (Khrysippos): önermeler mantığının ilk biçimi,
   "eğer"in anlamı üzerine Diodoros–Philon tartışması (Philon koşulu = bugünkü maddi koşul); Orta Çağ: Okhamlı William, De Morgan yasalarının skolastik öncülleri; İslam dünyası: İbn Sina'nın
   zamansal kipli kıyasları (kısa, doğrulanmış); Leibniz'in *characteristica universalis* ve *calculus ratiocinator* düşü, "Calculemus!"; Euler'in Alman prensesine mektuplarında
   daire diyagramları (1768), Venn (1880); kıyasların Venn diyagramıyla denetlenmesi (yöntem + 4 örnek), varoluş varsayımı sorunu (Darapti); geleneksel mantık karesi ve sorunu.
2. **b02-onermeler — Önermeler Mantığı ve Boole Cebri.** George Boole'un hayatı (Lincoln, kendi kendini yetiştirme, Cork), *The Mathematical Analysis of Logic* (1847), *Laws of Thought* (1854);
   De Morgan (1847, *Formal Logic*) ve öncelik tartışması (Hamilton); önermeler, bağlaçlar, doğruluk tabloları, maddi koşul ve "paradoksları"; totoloji, çelişki, mantıksal eşdeğerlik;
   temel eşdeğerlikler tablosu ve kanıtları; Boole cebri aksiyomları ve temel teoremler (yutma, De Morgan, ikili tümleyenin tekliği — aksiyomlardan eksiksiz kanıt);
   normal biçimler: her doğruluk fonksiyonu DNF/CNF ile yazılır (tam kanıt); fonksiyonel tamlık: $\{\neg,\wedge\}$ tamdır, $\{\wedge,\vee\}$ tam değildir (kanıt: tekdüzelik),
   NAND/NOR tek başına tamdır (Peirce 1880 yayımlanmamış, Sheffer 1913); Claude Shannon'ın MIT yüksek lisans tezi (1937, yayın 1938) — anahtar devreleri; mantık kapıları;
   SAT problemi ve Cook (1971) kısa — şaşırtan: $2^n$ satırlık tablo.
3. **b03-cikarim — Çıkarım Sistemleri: Sağlamlık ve Tamlık.** Frege, *Begriffsschrift* (1879): ilk biçimsel sistem; Hilbert tarzı aksiyom sistemi (modus ponens + üç aksiyom şeması);
   bir biçimsel kanıt: $\vdash p\to p$ (tam türetme); dedüksiyon teoremi (Herbrand 1930; tam kanıt); Gentzen'in doğal çıkarımı (1934–35, *Untersuchungen über das logische Schließen*)
   — giriş/eleme kuralları, `bussproofs` ağaçlarıyla örnekler; anlamsal gerektirme $\models$ ile sözdizimsel türetme $\vdash$ ayrımı; **sağlamlık teoremi** (tümevarımla tam kanıt);
   **tamlık teoremi** önermeler mantığı için (Post 1921; Kalmár 1935 lemması ile eksiksiz kanıt); tutarlılık; kompaktlık teoremi (önermeler için; König lemması ya da tamlıktan kanıt)
   ve bir uygulama (sonsuz çizgenin 4-boyanabilirliği); sezgici mantık ve dışlanmış orta (Brouwer; kısa).
4. **b04-niceleyiciler — Niceleyiciler ve Birinci Mertebe Mantık.** Frege ve Peirce (1885) niceleyicileri bağımsız olarak; yüklemler, değişkenler, serbest/bağlı değişken, kapsam;
   niceleyici sırası (her kişinin bir annesi vardır / herkesin annesi olan biri vardır; süreklilik ile düzgün süreklilik — ε–δ ile iki tanım ve farkın kanıtlı örneği $1/x$ ve $x^2$);
   olumsuzlama kuralları ve ε–δ ifadelerinin olumsuzlanması (çok örnek); biçimsel dil, yapılar, Tarski'nin doğruluk tanımı (1933; özyinelemeli tanım); geçerlilik, model;
   Gödel'in tamlık teoremi (doktora tezi 1929, yayın 1930) — ifade ve Henkin (1949) yönteminin kanıt fikri (tam kanıtın neden burada verilmediğini söyle);
   kompaktlık ve standart olmayan modeller: standart olmayan aritmetik (kanıt: kompaktlıktan), Robinson'un standart olmayan analizi (1961/1966) kısa;
   Löwenheim (1915)–Skolem (1920) ve **Skolem paradoksu** — sayılabilir modelde "sayılamaz" küme — şaşırtan; eşitlik aksiyomları.
5. **b05-kanit-yazmak — Kanıt Yazma Sanatı.** Kısım 0'daki yöntemleri derinleştir: "ise" ve "ancak ve ancak" kanıtlarının yapısı; durumlara ayırma (her $n$ için $n^3-n$ 6'ya bölünür, $|x+y|\le|x|+|y|$);
   varlık ve teklik kanıtları (bölme algoritması: tam kanıt), yapıcı ve yapıcı olmayan; çelişkiyle kanıtın sınırları ve "çelişkiyi gizli doğrudan kanıta çevirmek"; karşı örnek bulma;
   tipik hatalar kataloğu (sonucu varsaymak, tersini kanıtlamak, sıfıra bölme "1=2" kanıtları, tek örnekle genelleme) — her biri örnekli; kanıt okumak ve yazmak: Halmos'un
   "How to write mathematics" (1970) önerileri; Euklides algoritması ve Bézout özdeşliği (tam kanıt) ve aritmetiğin temel teoreminin tekliği (Öklid lemması üzerinden eksiksiz);
   uzun kanıtlar ve güven: sonlu basit grupların sınıflandırılması (yaklaşık on binlerce sayfa — doğrula), Appel–Haken (1976) dört renk; "kanıt sosyal bir süreçtir" (DeMillo–Lipton–Perlis 1979) — felsefe.
6. **b06-tumevarim — Tümevarım ve Özyineleme.** Tarih: Maurolico (*Arithmeticorum libri duo*, 1575), Pascal (*Traité du triangle arithmétique*, 1654/1665), "induction mathématique" adı
   (De Morgan 1838); zayıf ve güçlü tümevarım, iyi sıralama ilkesi ve üçünün eşdeğerliği (tam kanıt); özyinelemeli tanımlar ve özyineleme teoremi (Dedekind 1888, tam ifade ve kanıt fikri);
   Fibonacci dizisi (*Liber Abaci* 1202), Binet formülü (Binet 1843; de Moivre daha önce) tümevarımla, Cassini özdeşliği ve "kaybolan kare" bulmacası — şaşırtan; binom teoremi (tam kanıt),
   Pascal üçgeni; Hanoi kuleleri (Lucas 1883; $2^n-1$, en azlığın kanıtı); hatalı tümevarım: "bütün atlar aynı renktir" (Pólya'ya atfedilir — doğrula) ve hatanın tam yeri;
   ileri-geri tümevarım (Cauchy'nin AM–GM kanıtı, 1821; tam); yapısal tümevarım (formüllerde parantez dengesi); Peano aritmetiğinde çarpmanın değişmeliliği (Kısım 0 toplamayı kanıtladı; burada çarpma).

### Kısım II — Kümeler, Bağıntılar, Fonksiyonlar
7. **b07-kumeler — Kümeler ve İşlemleri.** Cantor (1845–1918) hayatı (Petersburg, Halle), trigonometrik serilerin teklik sorunu (1870–72) ve türetilmiş kümelerden küme kuramına;
   Dedekind'le yazışma; kümelerin dili: üyelik, alt küme, eşitlik (genişleme), boş küme ve tekliği (kanıt), küme kurma gösterimi; birleşim, kesişim, fark, simetrik fark, tümleyen;
   cebir yasaları ve kanıtları (dağılma, De Morgan — eleman kovalayarak eksiksiz); simetrik fark ile $(\Pow X,\triangle,\cap)$'in halka olması (kanıt); kuvvet kümesi ve $|\Pow A|=2^n$ (kanıt);
   indisli aileler, genelleştirilmiş birleşim/kesişim ve De Morgan; Venn diyagramları ve sınırları (4 küme için Venn'in çözümü); kapsama–dışlama ilkesi (tam kanıt) ve düzensizlikler
   (derangement; $n!/e$'ye yakınsama) — şaşırtan; sıralı ikili: Wiener (1914), Kuratowski (1921) tanımı ve temel özelliğinin kanıtı; kartezyen çarpım.
8. **b08-bagintilar — Bağıntılar: Denklik ve Sıralama.** Bağıntı, özellikler (yansıma, simetri, geçişme, ters simetri); denklik bağıntısı ⇔ bölüntü (tam kanıt); Gauss, *Disquisitiones Arithmeticae* (1801)
   ve kongrüans; $\Z_n$ ve işlemlerin iyi tanımlılığı (kanıt); denklik sınıflarıyla inşa fikri (kesirler, açılar, projektif doğru); kısmi sıralama, Hasse diyagramları (Hasse adı Birkhoff'tan;
   şekil), bölünebilirlik sıralaması, alt küme sıralaması; en büyük/maksimal, üst sınır, supremum; kafesler (Dedekind 1897 "Dualgruppe", Birkhoff 1940 *Lattice Theory*); tam sıralama,
   sözlük sıralaması; topolojik sıralama (her sonlu kısmi sıralama genişletilebilir — tam kanıt), Szpilrajn (1930) sonsuz durum (Zorn'a gönder); bağıntıların bileşkesi ve geçişli kapanış;
   Arrow'un olanaksızlık teoremi (1951) önizlemesi: tercih sıralamaları ve Condorcet paradoksu (1785; tam örnek) — şaşırtan.
9. **b09-fonksiyonlar — Fonksiyonlar.** Fonksiyonu bağıntı olarak tanımlamak (grafik); tanım kümesi, değer kümesi, görüntü; bire bir, örten, eşleme; bileşke ve birleşme özelliği (kanıt);
   sol/sağ ters ve bire bir/örten ilişkisi (tam kanıt; sağ ters için seçim aksiyomuna not); ters fonksiyonun tekliği; görüntü ve ters görüntünün birleşim/kesişimle ilişkisi (tam kanıtlar,
   kesişimde görüntü için karşı örnek); kısıtlama, genişletme; karakteristik fonksiyonlar ve $\Pow A \leftrightarrow 2^A$ eşlemesi; permütasyonlar, döngü gösterimi, işaret (iyi tanımlılık kanıtı);
   genelleştirilmiş güvercin yuvası (tam kanıt) ve Erdős–Szekeres teoremi (1935; tam kanıt) — şaşırtan; sayma: $|B^A|=|B|^{|A|}$, bire bir fonksiyon sayısı, örten fonksiyon sayısı (kapsama–dışlamayla);
   Stirling sayıları kısa; fonksiyonların "kural" ile "grafik" olarak görülmesinin felsefesi.
10. **b10-sayilarin-insasi — Sayıların İnşası.** Kronecker'e atfedilen "Tamsayıları Tanrı yarattı…" sözü (Weber'in 1893 anma yazısı aktarımı — aktarım olduğunu belirt); $\N$'den $\Z$'ye
    (çiftlerin denklik sınıfları, işlemlerin iyi tanımlılığı kanıtlı), $\Z$'den $\Q$'ya; $\Q$'nun eksikliği; Dedekind kesimleri (*Stetigkeit und irrationale Zahlen* 1872; 24 Kasım 1858 notu),
    kesimlerle toplama ve sıralama, **en küçük üst sınır özelliğinin tam kanıtı**; Cantor (1872) ve Méray (1869) Cauchy dizileriyle inşa (fikir ve denklik); reel sayılar aksiyomları (tam sıralı cisim)
    ve teklik (izomorfizm, kanıt fikri); Arşimet özelliğinin tamlıktan kanıtı; $\Q$'nun $\R$'de yoğunluğu (kanıt); Hamilton'ın kompleks sayıları sıralı ikili olarak tanımlaması (1833/1837)
    ve dörtlüler (16 Ekim 1843, Broom Köprüsü) — şaşırtan; Frobenius teoremi (1877) ifadesi.

### Kısım III — Sonsuzluk
11. **b11-sayilabilir — Sayılabilir Sonsuzluk.** Galileo'nun paradoksu (*Discorsi*, 1638: kareler ve doğal sayılar); Bolzano, *Paradoxien des Unendlichen* (ölümünden sonra 1851);
    eşgüçlülük tanımı (Cantor); Hilbert oteli (Hilbert'in 1924–25 dersi; Gamow *One Two Three… Infinity* 1947 popülerleştirdi — doğrula); sayılabilir küme; $\Z$, $\N\times\N$ (Cantor eşleme
    fonksiyonu $\pi(m,n)$ ve bijeksiyonun tam kanıtı), $\Q$; sayılabilir kümelerin sayılabilir birleşimi (kanıt ve seçim aksiyomunun gizli kullanımı); her sonsuz küme sayılabilir alt küme
    içerir (sayılabilir seçim); cebirsel sayılar sayılabilir (Cantor 1874, "Ueber eine Eigenschaft des Inbegriffes aller reellen algebraischen Zahlen"; tam kanıt) ve dolayısıyla aşkın sayılar vardır;
    Liouville (1844/1851) sayısının aşkınlığının tam kanıtı; Hermite ($e$, 1873), Lindemann ($\pi$, 1882) — şaşırtan: "hemen her sayı aşkındır ama birini göstermek zordur"; Cantor'un 1874 makalesinin
    köşegen değil iç içe aralıklar kanıtı (tam kanıt) ve makalenin başlığındaki gizlenme (Kronecker'den çekinme; Dauben'e dayanarak dikkatle).
12. **b12-kardinaller — Sayılamazlık ve Kardinal Sayılar.** Cantor teoremi $\card A<\card{\Pow A}$ (1891, tam kanıt; köşegen yöntemiyle ilişkisi), en büyük kardinal yoktur; Cantor–Schröder–Bernstein
    teoremi (Dedekind 1887 kanıtı, Cantor 1895'te ifade, Schröder 1896/98 hatalı kanıt, Bernstein 1897) — eksiksiz kanıt (zincirlerle ya da Knaster–Tarski sabit nokta ile);
    $\card\R=\card{\Pow\N}=\card{\R^2}$ (tam kanıt; Dedekind'e 29 Haziran 1877 mektubu "Je le vois, mais je ne le crois pas"), boyutun korunması sorunu (Lüroth, Brouwer 1911 — kısa);
    kardinal aritmetik ($\aleph_0+\aleph_0$, $\aleph_0\cdot\aleph_0$, $2^{\aleph_0}$, $\mathfrak c\cdot\mathfrak c$) kanıtlı; Cantor kümesi: sayılamaz ama ölçüsü sıfır (tam kanıt; Smith 1874 ve Cantor 1883) — şaşırtan;
    süreklilik hipotezi: Cantor (1878), Hilbert'in 1900 listesinin 1. problemi, Gödel (1938/1940) ve Cohen (1963) — ayrıntı Bölüm 16'ya; Cantor'un hastalıkları ve Kronecker ile ilişkisi
    (Dauben'in dengeli anlatımı; "gençliğin yozlaştırıcısı" gibi sözleri yalnızca doğrulanabilirse ve aktarım olarak).
13. **b13-siralama-sayilari — İyi Sıralama ve Sıra Sayıları.** Cantor, *Grundlagen einer allgemeinen Mannigfaltigkeitslehre* (1883); iyi sıralı kümeler, başlangıç parçaları, iyi sıralı kümelerin
    karşılaştırılabilirliği (tam kanıt); von Neumann sıra sayıları (1923); $\omega$, $\omega+1$, $\omega\cdot2$, $\omega^2$, $\omega^\omega$, $\varepsilon_0$; sıra sayısı aritmetiğinin değişmezliği
    ($1+\omega=\omega\ne\omega+1$, kanıtlı); sonsuz ötesi tümevarım ve özyineleme; Cantor normal biçimi (ifade); Goodstein teoremi (1944) **tam kanıtı** (sıra sayılarıyla) ve
    Kirby–Paris (1982): Peano aritmetiğinde kanıtlanamaz — şaşırtan; Hartogs (1915) kardinali; Burali-Forti paradoksu (1897) — Bölüm 14'e köprü; satranç ve sıra sayıları (sonsuz satranç) kısa.

### Kısım IV — Temeller ve Sınırlar
14. **b14-paradokslar — Paradokslar ve Temellerin Bunalımı.** Yalancı paradoksu (Eubulides; Epimenides'in Giritlileri); Burali-Forti (1897), Cantor'un en büyük kardinal paradoksu (1899 Dedekind'e mektup),
    Russell paradoksu (1901 bulgusu; Frege'ye 16 Haziran 1902 mektubu, Frege'nin 22 Haziran yanıtı, *Grundgesetze* II (1903) eki) — Kısım 0'dan daha ayrıntılı ve Frege'nin V. Temel Yasası'nın
    tam ifadesiyle; Zermelo'nun bağımsız bulgusu (1899–1900, Hilbert'e); Berry (1906, Russell aracılığıyla), Grelling–Nelson (1908), Richard (1905); paradoksların ortak yapısı: köşegenleştirme
    ve Lawvere sabit nokta teoremi (1969; kümeler düzeyinde basit biçimi ve tam kanıtı) — Cantor, Russell, yalancı aynı teoremin örnekleri; Russell'ın tipler kuramı (1908), Whitehead–Russell
    *Principia Mathematica* (1910–13): "1+1=2" önermesi ✱54.43 (cilt I, 1910; doğrula) ve yorum "bu önerme ara sıra yararlıdır"; Poincaré'nin kısır döngü (yüklemsiz olmayan tanım) eleştirisi;
    üç okul: mantıkçılık, biçimcilik, sezgicilik (Brouwer; Hilbert–Brouwer çatışması, *Mathematische Annalen* olayı 1928) — felsefe.
15. **b15-zfc — Aksiyomatik Küme Kuramı.** Zermelo (1908) "Untersuchungen über die Grundlagen der Mengenlehre I"; Fraenkel (1922) ve Skolem (1922) yerleştirme aksiyomu; von Neumann (1925) ve düzenlilik;
    ZFC aksiyomlarının her biri: ifade, gerekçe, ilk sonuçlar (genişleme, boş küme, ikili, birleşim, kuvvet kümesi, ayırma şeması, sonsuzluk, yerleştirme şeması, düzenlilik, seçim);
    ayırmanın Russell paradoksunu nasıl engellediği: "evrensel küme yoktur" (tam kanıt); $\N$'nin ZF içinde inşası (von Neumann doğal sayıları, tümevarımın teorem olarak kanıtı);
    düzenlilikten $x\notin x$ ve iki döngü olmaması (kanıt); kümülatif hiyerarşi $V_\alpha$ (Zermelo 1930); sınıflar ve NBG kısa; matematiğin her şeyinin küme olması — felsefe ("3 nedir?",
    Benacerraf 1965 "What numbers could not be"); büyük kardinaller kısa — şaşırtan: erişilemez kardinallerin varlığı ZFC'de kanıtlanamaz.
16. **b16-secim — Seçim Aksiyomu.** Zermelo'nun iyi sıralama teoremi (1904, Hilbert'e mektup olarak *Math. Annalen*); Borel, Baire, Lebesgue, Hadamard'ın "Cinq lettres" (1905) tartışması;
    seçim aksiyomunun biçimleri; **Zorn lemması** (Kuratowski 1922, Zorn 1935) — seçim aksiyomundan Zorn'un tam kanıtı (sonsuz ötesi özyineleme ile) ve Zorn'dan iyi sıralamanın kanıtı;
    uygulamalar: her vektör uzayının tabanı vardır (tam kanıt; $\R$'nin $\Q$ üzerinde Hamel tabanı, 1905), her halkanın maksimal ideali (kısa); Vitali kümesi (1905; ölçülemezliğin tam kanıtı);
    Banach–Tarski (1924) — Kısım 0'dan daha ayrıntılı: serbest grup ve paradoksal ayrışım fikri, Hausdorff (1914); seçimsiz dünyalar (Solovay 1970, her küme ölçülebilir) kısa;
    Gödel'in yapılandırılabilir evreni (1938) ve Cohen'in zorlaması (1963; Fields 1966) — sonuçlar, kanıt fikri; Russell'ın "çoraplar ve ayakkabılar" örneği (1919 *Introduction to Mathematical Philosophy*).
17. **b17-godel-turing — Sınırlar: Gödel, Turing ve Karar Verilemezlik.** Hilbert'in 1928 Bologna konuşması ve *Entscheidungsproblem*; Gödel'in 1930 Königsberg duyurusu (7 Eylül), von Neumann'ın tepkisi;
    1931 makalesi; Gödel numaralandırma (tam tanım), temsil edilebilirlik (ifade), **köşegen lemması (tam kanıt, temsil edilebilirlik varsayımıyla)**, birinci eksiklik teoremi (ω-tutarlılık ile;
    Rosser 1936 iyileştirmesi), ikinci eksiklik teoremi (kanıt fikri; türetilebilirlik koşulları); Tarski'nin tanımlanamazlık teoremi (kanıt); Turing (1936) makineleri, evrensel makine,
    **durma probleminin karar verilemezliği (tam kanıt)**, Entscheidungsproblem'in olumsuz yanıtı; Church (1936) λ-hesabı; Church–Turing tezi; Hilbert'in 10. problemi
    (Matiyasevich 1970; Davis–Putnam–Robinson) — şaşırtan; meşgul kunduz (Radó 1962) kısa; felsefe: Lucas (1961)–Penrose (1989) tartışması ve itirazlar (dengeli), Gödel'in Platonculuğu;
    kitabın kapanışı: mantık–küme–kanıt üçgeninden M2'ye (reel sayıların analizine) köprü.

## Ekler
A. Mantık ve küme gösterimleri sözlüğü (sembol, okunuş, İngilizce). B. Kronoloji. C. Kim kimdir. D. Seçilmiş yanıtlar. Kaynakça.
