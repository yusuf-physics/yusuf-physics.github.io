# M3 — Analiz II: Akışın Hikâyesi (Çok Değişkenli ve Vektör Analizi) — plan

Başlangıç: 25 Aralık 2026 (zamanlanmış görev). Hedef: ≥ 200 A4 sayfa (11 pt); başvuru düzeyi M1/M2 (≈ 350+ s.).
Kısım 0 (ortak/kuram-kurma*.tex) ≈ 40 s., ön kısım ≈ 8 s., 15 bölüm × 18–20 s., ekler + kaynakça ≈ 25 s. → ≈ 340–370 s.

Ad: "Akışın Hikâyesi", çünkü kitabın doruğu olan Green, Gauss ve Stokes teoremleri akı (flux) ve dolaşım (circulation)
üzerinedir; bu teoremler ısı, akışkan ve elektrik akışını anlamaya çalışanların elinde doğdu (Ostrogradski'nin ısısı,
Green'in elektriği, Kelvin ile Stokes'un akışkanları, Maxwell'in alanları).

## Ortak kurallar (bütün bölümler)
- Biçim M2 ile aynı: `\chapter` + `\label{bNN:ch}`, epigraf, `hikaye`, `\section`'lar, tanım/teorem + **eksiksiz kanıt**,
  ≥6 `ornek`, `etki`/`felsefe`/`sasirtan`/`kuramnotu` kutuları (≥4, `derinlik` de sayılır), ≥2 TikZ/pgfplots şekli (`figure`),
  `ozet`, `\alistirmalar` + ≥12 alıştırma (son 2–3 `\item\zor`), `bolumler/yanit-bNN.tex`, `notlar/bNN.md`.
- Çıta (`araclar/olc.py`): ≥55 KB .tex, ≥6 örnek, ≥2 şekil, ≥6 kanıt, ≥12 alıştırma, ≥4 kutu; test derlemesinde ≥18 sayfa.
  Hedef çıtanın hemen üstü: ≈60–70 KB, 18–20 sayfa. Şişirme yok.
- Başka bölüme `\ref` yok; düz metin ("Bölüm~6", "M2, Bölüm~8", "Kısım~0"). `\div` yok, ondalık `{,}`.
- Gösterim (m3-makrolar.tex): noktalar ve vektörler kalın (`\bx`, `\ba`, `\bh`, `\bF`...), iç çarpım `\ip{\bx}{\by}` ya da
  $\bx\cdot\by$, norm `\norm{\bx}`, türev $\D f(\ba)$, kısmi türev `\pdiff{f}{x}` ya da $\partial_i f$, gradyan $\nabla f$,
  `\dive`, `\rot` (Türkçe "rotasyonel"; İngilizcesi curl), devrik `A\T`, determinant $\det$, hacim `\vol`, Jacobi matrisi $J_f$.
- Ön bilgi: M2 (tek değişkenli analiz) ve lineer cebirin temeli (matris, determinant; M4 henüz yazılmadı). Gerekli lineer cebir
  (determinantın hacim anlamı, simetrik matrislerin köşegenleşmesi) kitapta kanıtıyla verilir ya da açıkça "M4'te kanıtlanacak"
  denir. M2'den kullanılanlar: tamlık, Bolzano–Weierstrass, ortalama değer teoremi, Taylor, Riemann integrali, düzgün yakınsaklık
  (M2'nin bölüm numaralarıyla anılır: reel sayılar Bölüm~2, diziler 3, süreklilik 6, türev 7, OD 8, Taylor 9, Riemann 10,
  temel teorem 11, genelleştirilmiş integral ve Gamma 12, düzgün yakınsaklık 13, kuvvet serileri 14).
- Fizik bağlantısı: fizik dizisinin okurları için F1 (mekanik), F2 (elektromanyetizma) ve F3 (dalgalar) ile köprüler kurulur,
  ama kitap bir matematik kitabıdır: fizik örnekleri teoremleri aydınlatır, kanıtların yerini tutmaz.

## Bölümler

### Kısım I — Çok Boyutlu Uzay
1. **b01-vektorler — $\R^n$: Vektörlerin hikâyesi.** Descartes (*La Géométrie*, 1637) ve Fermat'nın koordinatları; Cayley (1843)
   ve Riemann'ın 1854 habilitasyon dersi ($n$ boyutlu çokluk); Hamilton'un kuaterniyonları (16 Ekim 1843, Brougham Köprüsü),
   Grassmann'ın görmezden gelinen *Ausdehnungslehre*'si (1844) ve Sanskritçeye dönüşü; Gibbs ve Heaviside'ın vektör analizi
   (1880'ler), Tait'le "kuaterniyon savaşları", Kelvin'in kuaterniyonlar hakkındaki sert sözü. Matematik: $\R^n$ vektör uzayı,
   doğrusal bileşim, standart taban; iç çarpım, Cauchy–Schwarz (tam kanıt; Cauchy 1821, Bunyakovski 1859, Schwarz 1888),
   üçgen eşitsizliği, açı, dikgenlik, Pisagor, izdüşüm; normlar ($\ell^1,\ell^2,\ell^\infty$) ve birim yuvarlar; doğrusal
   dönüşümler ve matrisler, işlemci normu $\norm{A}$ ve $\norm{A\bx}\le\norm{A}\norm{\bx}$ (kanıt; ileride hep kullanılacak);
   vektörel çarpım, Lagrange özdeşliği, karma çarpım ve determinantın işaretli hacim anlamı; doğrular, düzlemler, hiperdüzlemler.
   Şaşırtan: yüksek boyutta birim yuvarın hacmi sıfıra gider ve hacmin çoğu kabuktadır (sayısal tablo; kesin formül Bölüm~9'da);
   vektörel çarpım yalnızca 3 ve 7 boyutta vardır (yalnızca bilgi). Şekiller: üç normun birim yuvarları; izdüşüm; paralelyüz.
2. **b02-topoloji — Açık kümeler, kompaktlık ve süreklilik.** Cantor'un türetilmiş kümeleri (1872, Fourier serilerinin tekliği
   sorusundan), Weierstrass'ın Berlin dersleri, Heine (1872), Borel (1895), Lebesgue; Hausdorff (1914). Genocchi–Peano
   *Calcolo* (1884): genç Peano'nun hocasının ders kitabına eklediği notlar ve çok değişkenli limitlerin tuzakları.
   Matematik: açık yuvar, açık/kapalı küme, iç, kapanış, sınır, yığılma noktası; $\R^n$'de diziler (bileşen bileşen yakınsaklık),
   tamlık, Bolzano–Weierstrass (tam kanıt); dizisel kompaktlık ve Heine–Borel (tam kanıt, iki yönüyle); çok değişkenli limit ve
   süreklilik ($\eps$–$\delta$, dizisel, açık kümelerin ters görüntüsü — denklikler kanıtlı); yönsel limitlerin yanılttığı örnekler:
   $xy/(x^2+y^2)$ ve $x^2y/(x^4+y^2)$ (her doğru boyunca 0, parabol boyunca 1/2); uç değer teoremi; düzgün süreklilik (Heine–Cantor);
   bağlantılılık, yol bağlantılılık, ara değer; $\R^n$'de bütün normların denkliği (tam kanıt); doğrusal dönüşümlerin sürekliliği.
   Şekiller: açık yuvar ve sınır noktası; $x^2y/(x^4+y^2)$'nin eş düzey eğrileri; (ops.) topoloğun sinüs eğrisi.

### Kısım II — Çok Değişkenli Türev
3. **b03-kismi-turev — Kısmi türevler ve ilk kısmi diferansiyel denklemler.** Euler (1734 civarı) ve Clairaut (1739–40):
   karışık türevlerin eşitliği ve tam diferansiyeller; d'Alembert'in titreşen tel denklemi (1747) ve Euler–d'Alembert–D. Bernoulli
   tartışması; Laplace denklemi; Fourier'nin ısı denklemi (1807/1822); $\partial$ işaretinin hikâyesi (Legendre 1786'da önerir,
   Jacobi 1841'de yerleştirir). Schwarz'ın 1873 kanıtı ve Peano'nun karşı örneği $xy(x^2-y^2)/(x^2+y^2)$.
   Matematik: kısmi türev, geometrik anlam, yüksek kısmi türevler, Schwarz–Clairaut teoremi (tam kanıt, OD teoremiyle), karşı örnek
   (hesaplı); yönsel türev; kısmi türevlerin varlığı sürekliliği gerektirmez (örnek); bütün yönsel türevler var ama süreksiz
   (örnek); tek değişkenli zincir kuralıyla $f(x\pm ct)$'nin dalga denklemini, $e^{-k^2t}\sin kx$'in ısı denklemini sağladığının
   doğrulanması; harmonik fonksiyon örnekleri; tam diferansiyel koşulu $P_y=Q_x$ (gereklilik; yeterlilik Bölüm~11'de).
   Şekiller: yüzey üzerinde kısmi türevlerin teğet doğruları; Peano karşı örneğinin yüzeyi ya da eş düzey eğrileri.
4. **b04-turev — Türev bir doğrusal dönüşümdür.** Tanımın neden geç geldiği: Cauchy (1823) kısmi türevlerle çalışır; Weierstrass'ın
   dersleri, Stolz (1893, *Grundzüge* I) ve W.\,H.~Young (1910, *The Fundamental Theorems of the Differential Calculus*) modern tanımı verir; Fréchet
   (1911) soyut uzaylara taşır. Jacobi (1841) fonksiyonel determinantlar. Cauchy'nin 1847'de en dik iniş yöntemini önermesi ve bugün
   yapay sinir ağlarını eğiten yöntem olması.
   Matematik: türevin (toplam türev) tanımı, tekliği, Jacobi matrisi; türevli ⇒ sürekli ve kısmi türevler var; sürekli kısmi türevler ⇒
   türevli (tam kanıt); zincir kuralı (tam kanıt); gradyan, eş düzey kümelerine dikliği, en hızlı artış yönü; teğet düzlem; ortalama
   değer eşitsizliği $\norm{f(\bb)-f(\ba)}\le M\norm{\bb-\ba}$ (tam kanıt; eşitlik biçiminin vektör değerli fonksiyonlarda
   yanlışlığı: $(\cos t,\sin t)$); Euler'in homojen fonksiyonlar teoremi (kanıt); d'Alembert'in dalga denkleminin genel çözümünü
   $\xi=x+ct,\ \eta=x-ct$ değişkenleriyle türetmek; Laplace işlemcisinin kutupsal biçimi; en dik iniş için sayısal örnek.
   Şekiller: teğet düzlem; eş düzey eğrileri ve gradyan okları (en dik iniş adımları).
5. **b05-ekstremum — Taylor formülü, Hesse matrisi ve en küçük kareler.** Lagrange (1759) iki değişkenli uç değer koşulları; Hesse
   ve Sylvester'ın "Hessian" adı (1851); Legendre (1805) ve Gauss'un (1809) en küçük kareler öncelik kavgası; Ceres'in kayboluşu ve
   Gauss'un hesabıyla yeniden bulunması (1801). Peano'nun (1884) her doğru boyunca minimum olan ama minimum olmayan noktası.
   Matematik: çok değişkenli Taylor formülü ($g(t)=f(\ba+t\bh)$ ile, Lagrange ve Peano kalanlı; tam kanıt); kuadratik formlar,
   pozitif belirlilik, $2\times2$ ölçütü; ikinci türev testi (tam kanıt; pozitif belirli formun birim küre üzerindeki minimumu
   kompaktlıktan); semer noktası, maymun semeri, testin karar veremediği durumlar; Peano örneği $(y-x^2)(y-3x^2)$; en küçük kareler
   doğrusu ve normal denklemler (türetme ve minimum olduğunun kanıtı); dışbükey fonksiyon ve pozitif yarı belirli Hesse.
   Şekiller: semer yüzeyi ya da eş düzey eğrileri; Peano örneğinin işaret bölgeleri; regresyon doğrusu ve artıklar.
6. **b06-ters-kapali — Ters ve kapalı fonksiyon teoremleri.** Kapalı türevlemenin (Newton, Leibniz) sezgisi; Lagrange'ın ters çevirme
   serisi (1770) ve Kepler denklemi $M=E-e\sin E$ (Kepler, *Astronomia nova*, 1609); Cauchy (1831, analitik durum, çoğunluk
   yöntemi); Dini'nin reel değişkenli kanıtı (1876–78 dersleri); Banach'ın büzülme ilkesi (1922 tezi). Kaynak: Krantz–Parks,
   *The Implicit Function Theorem* (2002).
   Matematik: Banach sabit nokta teoremi (tam kanıt); ters fonksiyon teoremi (tam kanıt: büzülme + türevin sürekliliği);
   kapalı fonksiyon teoremi (ters fonksiyon teoreminden tam kanıt) ve kapalı türev formülü; örnekler: çember, Descartes yaprağı
   $x^3+y^3=3axy$, Kepler denkleminin çözümü (sabit nokta yinelemesi, sayısal tablo), kutupsal koordinatların yerel ama küresel
   olmayan tersinirliği; $x+2x^2\sin(1/x)$: türev sıfırdan farklı ama yerel ters yok ($C^1$ koşulunun gerekliliği).
   Şekiller: çemberin yerel grafik parçaları; Descartes yaprağı; Kepler denkleminin $E(M)$ grafiği.
7. **b07-lagrange — Kısıtlı uç değerler ve Lagrange çarpanları.** Dido'nun sorunu (Vergilius, *Aeneis*); Zenodoros; Lagrange'ın
   *Mécanique analytique*'i (1788) ve çarpanlar; Steiner'in izoperimetrik "kanıtları" (1838) ve Weierstrass'ın varlık eleştirisi
   (Perron'un "en büyük doğal sayı 1'dir" paradoksu); Karush'un unutulan yüksek lisans tezi (1939) ve Kuhn–Tucker (1951).
   Matematik: bir ve çok kısıtlı Lagrange teoremi (kapalı fonksiyon teoremiyle tam kanıt); geometrik anlam (gradyanlar paralel);
   örnekler: kutu hacmi, noktanın düzleme/elipse uzaklığı, AO–GO ve Cauchy–Schwarz'ın Lagrange kanıtı, Snell yasası (Fermat ilkesi),
   entropinin en büyüklenmesi; simetrik matrislerin spektral teoremi (kuadratik formun küre üzerindeki maksimumu ve tümevarım, tam
   kanıt); çarpanın anlamı (kısıt değişince optimum değerin türevi); KKT koşullarının ifadesi (kanıtsız, örnekle).
   Şekiller: kısıt eğrisine teğet eş düzey eğrileri; elips üzerindeki en yakın nokta.

### Kısım III — Katlı İntegraller
8. **b08-katli-integral — Katlı integraller ve Fubini.** Cavalieri (1635) ve ondan bin yıl önce Zu Gengzhi ilkesi; Liu Hui'nin
   "iki kare şemsiye"si ve Steinmetz cismi ($16r^3/3$; Arşimet'in *Yöntem*'inde de var); Euler'in çift integralleri (1769);
   Cauchy'nin (1814) sıranın önemli olduğunu görmesi; Peano (1887) ve Jordan (1892) içeriği; Fubini (1907), Tonelli (1909).
   Matematik: dikdörtgenler üzerinde Riemann (Darboux) integrali, Riemann ölçütü, sürekli ⇒ integrallenebilir (tam kanıt);
   ölçüsü sıfır kümeler, Lebesgue ölçütü (ifade; kanıt `derinlik`te ya da taslak); Jordan içeriği ve sınırlı kümeler üzerinde integral;
   Riemann integralleri için Fubini teoremi (tam kanıt); ardışık integrallerin farklı çıktığı örnek
   $\int_0^1\!\int_0^1 (x^2-y^2)/(x^2+y^2)^2$ ($\pm\pi/4$, hesaplı); I ve II tipi bölgeler; Cavalieri ilkesi; hacimler (Steinmetz,
   Vivani), kütle merkezi, eylemsizlik momenti.
   Şekiller: dikdörtgen bölüntü üzerinde kutular; I tipi bölge; Steinmetz cismi ya da kesitleri.
9. **b09-degisken-degistirme — Değişken değiştirme ve Gauss integrali.** Euler (1769, iki boyut), Lagrange (1773, elipsoidlerin
   çekimi ve küresel koordinatlar), Jacobi (1841); de Moivre (1733) ve Laplace'ın $\int e^{-x^2}=\sqrt\pi$'si; kutupsal hile;
   Kelvin'in "matematikçi, bunun kendisine iki kere ikinin dört etmesi kadar apaçık olduğu kişidir" sözü (S.\,P.~Thompson, 1910).
   Matematik: doğrusal dönüşümün hacmi $\abs{\det A}$ katına çıkardığı (temel matrislerle tam kanıt); genel değişken değiştirme
   teoremi (tam kanıt, küçük küplerin görüntüsü üzerine lemmayla); kutupsal, silindirik, küresel koordinatlar; Gauss integrali;
   $n$ boyutlu yuvarın hacmi $\pi^{n/2}/\Gamma(n/2+1)$ (kanıt; Bölüm~1'deki şaşırtıcı tablonun açıklaması); Newton'un kabuk teoremi
   (*Principia*, 1687) integral olarak; elipsoidin hacmi.
   Şekiller: kutupsal ızgaranın görüntüsü; küresel koordinatlar; $V_n$'nin $n$'ye göre grafiği.
10. **b10-parametreli-integral — İntegral işareti altında türev.** Leibniz kuralı; Euler'in kullanımı; Feynman'ın lisede öğretmeni
    Bader'in verdiği Woods kitabından (*Advanced Calculus*, 1926) öğrendiği "başka bir alet kutusu" (*Surely You're Joking*, 1985).
    Matematik: $F(t)=\int_a^b f(x,t)\,dx$'in sürekliliği ve türevlenebilirliği (tam kanıt); değişken sınırlı Leibniz kuralı; integral
    sırasının değişimi; genelleştirilmiş integrallerde düzgün yakınsaklık ve Weierstrass M-ölçütü (kanıt); örnekler:
    $\int_0^\infty \frac{\sin x}{x}\dd x=\frac\pi2$ ($e^{-tx}$ çarpanıyla), $\int_0^1\frac{x^t-1}{\ln x}\dd x=\ln(t+1)$,
    $\int e^{-x^2}\cos tx\,\dd x$, Gauss momentleri; Beta fonksiyonu ve $B(a,b)=\Gamma(a)\Gamma(b)/\Gamma(a+b)$ (Fubini + değişken
    değiştirmeyle tam kanıt), $\Gamma(1/2)=\sqrt\pi$; Euler'in yansıma formülüne bakış (ifade).
    Şekiller: integrand ailesi $e^{-tx}\sin x/x$; $I(t)$'nin grafiği.

### Kısım IV — Vektör Analizi
11. **b11-egri-integralleri — Eğri integralleri ve korunumlu alanlar.** İş kavramı (Coriolis, 1829); Clairaut'nun (1740)
    integrallenebilirlik koşulu; Lagrange'ın çekim potansiyeli, Green'in "potansiyel fonksiyon" adı (1828), Gauss (1840);
    Gauss'un 1833 tarihli bağlantı sayısı notu.
    Matematik: eğriler, parametre değişimi, yay uzunluğu; skaler ve vektör alanlarının eğri integralleri, yönelim; eğri integralleri
    için temel teorem (tam kanıt); korunumlu ⇔ yoldan bağımsız ⇔ kapalı eğrilerde sıfır (tam kanıt); rotasyonelsiz ama korunumsuz:
    açı formu $(-y\,\dd x+x\,\dd y)/(x^2+y^2)$, $\oint=2\pi$; yıldız biçimli bölgelerde Poincaré lemması (iki ve üç boyut, tam kanıt);
    sarım sayısı; potansiyel bulma örnekleri; Kepler'in ikinci yasası ve merkezcil kuvvetlerin korunumluluğu.
    Şekiller: vektör alanında bir yol; açı formunun alanı ve kökü çevreleyen eğri; yıldız biçimli bölge.
12. **b12-green — Green teoremi.** George Green (1793–1841): Nottingham'lı değirmenci, yaklaşık bir yıllık okul, 1828'de abonelikle
    basılan *Essay* (51 abone), 40 yaşında Cambridge, unutuluş; William Thomson'un denemeyi bulup Crelle'de yeniden bastırması.
    Düzlem biçimi Cauchy (1846) ve Riemann (1851); Amsler'in kutupsal planimetresi (1854); Jordan eğri teoremi (Jordan 1887, Veblen
    1905, Hales 2007 ve biçimsel kanıt).
    Matematik: I ve II tipi bölgelerde Green teoremi (tam kanıt), bölgeleri parçalara ayırarak genelleme, delikli bölgeler; alan
    formülleri; ayakkabı bağı (çokgen alanı) formülü (Meister 1769, Gauss 1795) ve kanıtı; Green'in akı (diverjans) biçimi;
    planimetrenin kuramı; açı formu ve Green'in delikli bölgede kullanımı; (derinlik) izoperimetrik eşitsizlik.
    Şekiller: I/II tipi bölge ve sınır yönelimi; çokgen ve ayakkabı bağı; planimetre.
13. **b13-yuzey-integralleri — Yüzeyler, alan ve akı.** Gauss'un yüzeyler kuramı (1827); Schwarz feneri (Schwarz ve Peano, 1880'ler):
    içine çizilen çokyüzlülerin alanı sonsuza gidebilir; Möbius ve Listing (1858) ve tek yüzlü şerit.
    Matematik: parametreli yüzeyler, teğet düzlem, normal; yüzey alanı $\iint\norm{\br_u\times\br_v}$ (gerekçe ve parametreden
    bağımsızlık, tam kanıt); kürenin alanı $4\pi r^2$ (Arşimet), dönel yüzeyler, grafikler; Schwarz fenerinin hesabı; skaler yüzey
    integrali; akı integrali; yönlendirilebilirlik, Möbius şeridi; kütle, ağırlık merkezi, akışkan akısı örnekleri.
    Şekiller: parametre dikdörtgeninden yüzeye eşleme ($\br_u$, $\br_v$); Schwarz feneri; Möbius şeridi.
14. **b14-gauss-stokes — Diverjans ve Stokes teoremleri.** Lagrange (1762), Gauss (1813), Ostrogradski (1826 Paris, 1831 basım),
    Green (1828); Kelvin'in Stokes'a 2 Temmuz 1850 mektubu ve Stokes'un 1854 Smith Ödülü sınav sorusu (Maxwell'in de girdiği sınav);
    Maxwell'in "curl" ve "convergence" adları (1871); Helmholtz (1858) girdap teoremleri.
    Matematik: diverjansın akı yoğunluğu, rotasyonelin dolaşım yoğunluğu olarak anlamı (kanıtlı limitler); diverjans teoremi
    (her yönde basit bölgeler için tam kanıt); Stokes teoremi (grafik yüzeyler için Green'e indirgeyerek tam kanıt); özdeşlikler
    $\rot\nabla f=0$, $\dive\rot\bF=0$; Arşimet'in kaldırma kuvveti diverjans teoremiyle; süreklilik denklemi; ısı denkleminin
    türetilmesi; Gauss yasası ve Maxwell denklemlerinin integral ↔ diferansiyel biçimleri; Green özdeşlikleri ve Dirichlet
    probleminin tekliği (tam kanıt); harmonik fonksiyonların ortalama değer özelliği (kanıt); Helmholtz ayrışımı (ifade).
    Şekiller: kapalı yüzeyden akı; sınırı olan yüzey ve yönelim kuralı; küçük kutudan akı (diverjansın anlamı).
15. **b15-formlar — Diferansiyel formlar ve genel Stokes teoremi.** Grassmann (dış cebir, 1844), Poincaré (integral değişmezleri 1887,
    *Analysis Situs* 1895), Volterra (1889), Élie Cartan (1899, dış türev), de Rham (1931 tezi); Brouwer (1910–12) sabit nokta
    teoremi; Milnor'un (1978) "tüylü top" ve Brouwer için analitik kanıtları; Spivak'ın *Calculus on Manifolds*'u (1965).
    Matematik: $k$-formlar, dış çarpım, dış türev, $d^2=0$ (tam kanıt); geri çekme ve $d$ ile değişme (kanıt); parametreli
    $k$-yüzeyler (zincirler) üzerinde integral; küpler ve zincirler için genel Stokes teoremi (tam kanıt); temel teorem, Green, Gauss
    ve Stokes'un özel durumlar olarak elde edilmesi (tablo); yıldız biçimli bölgelerde Poincaré lemması (tam kanıt); kapalı ama tam
    olmayan formlar ve de Rham kohomolojisine bakış ($H^1(\R^2\setminus\{0\})$); Brouwer sabit nokta teoremi (geri çekme olmadığı
    üzerinden, düzgün durumda tam kanıt); tüylü top teoremi (ifade); Maxwell denklemlerinin $dF=0$, $d{\star}F=J$ biçimi.
    Şekiller: birim karenin yönlü sınırı; teoremler tablosu ya da şeması; diskten çembere geri çekme.

Ekler: A. Formül ve teorem özeti (`ek-ozet.tex`); B. Kronoloji; C. Kim kimdir?; D. Seçilmiş yanıtlar (Kısım 0 + 15 bölüm).
Kaynakça + Kısım 0 kaynakları. Ekler ve kaynakça kitap bitince `notlar/bNN.md`'lerden birleştirilir (F4'teki
`ek-kronoloji-kim.tex` biçimi ve `araclar/ekleri_birlestir.py` örnek alınır).

## Başlıca kaynaklar (yazarlar için öneri)
Ders kitapları: Spivak, *Calculus on Manifolds* (1965); Munkres, *Analysis on Manifolds* (1991); Apostol, *Mathematical Analysis*
(2. bs. 1974) ve *Calculus* II (1969); Marsden–Tromba, *Vector Calculus*; Rudin, *Principles of Mathematical Analysis* (3. bs. 1976);
Hubbard–Hubbard, *Vector Calculus, Linear Algebra, and Differential Forms*; Zorich, *Mathematical Analysis* II; Courant–John,
*Introduction to Calculus and Analysis* II; Schey, *Div, Grad, Curl, and All That*. Tarih: Crowe, *A History of Vector Analysis*
(1967); Katz, "The history of Stokes' theorem" (*Mathematics Magazine* 52, 1979, 146–156) ve "Change of variables in multiple
integrals: Euler to Cartan" (*Math. Mag.* 55, 1982, 3–11); Krantz–Parks, *The Implicit Function Theorem* (2002); Cannell,
*George Green: Mathematician and Physicist 1793–1841* (2. bs. 2001); Kline, *Mathematical Thought from Ancient to Modern Times*
(1972); Bottazzini, *The Higher Calculus* (1986); MacTutor (St Andrews) biyografileri.
