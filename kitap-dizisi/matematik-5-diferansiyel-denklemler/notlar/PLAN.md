# M5 — Diferansiyel Denklemler: Değişimin Hikâyesi — plan

Başlangıç: 1 Ocak 2027 (zamanlanmış görev; 31 Aralık 2026 kuralı: tek yeni kitap, çıta ilk yazımda sağlanır).
Hedef: ≥ 200 A4 sayfa (11 pt); başvuru düzeyi M3/M4 (≈ 350+ s.).
Kısım 0 (ortak/kuram-kurma*.tex) ≈ 40 s., ön kısım ≈ 8 s., 15 bölüm × 18–20 s., ekler + kaynakça ≈ 25 s. → ≈ 350–370 s.

Ad: "Değişimin Hikâyesi", çünkü bir diferansiyel denklem bir şeyin kendisini değil, **nasıl değiştiğini** söyler; bilinen bir
değişim yasasından bilinmeyen geçmişi ve geleceği çıkarmak bu dalın tek sorusudur. Kitap, Newton'un 1676'da Leibniz'e şifreli
bir anagramla gönderdiği "akan nicelikleri içeren bir denklemden akışları bulmak ve tersi" cümlesinden başlar; Bernoulli
kardeşlerin meydan okumalarına (zincir eğrisi, en hızlı iniş eğrisi), Euler'in sabit katsayılı denklemlerine, Cauchy, Lipschitz,
Picard ve Peano'nun "çözüm var mı, tek mi?" sorusuna, Laplace ve Heaviside'ın işlemsel hesabına, Poincaré'nin niteliksel
kuramına, Lotka–Volterra'nın balıklarına, van der Pol'ün kalbine, Lorenz'in kelebeğine, Bessel'in davullarına, Sturm ve
Liouville'in özdeğerlerine ve Lie'nin simetrilerine uzanır. Ana fikir: **çözümü bulamadığımızda bile onun hakkında çok şey
kanıtlayabiliriz** (varlık, teklik, kararlılık, niteliksel davranış); formülle çözüm, çözümün yalnızca bir yüzüdür.

## Ortak kurallar (bütün bölümler)
- Biçim M4 ile aynı: `\chapter` + `\label{bNN:ch}`, epigraf, `hikaye`, `\section`'lar, tanım/teorem + **eksiksiz kanıt**,
  ≥6 `ornek`, `etki`/`felsefe`/`sasirtan`/`kuramnotu` kutuları (≥4, `derinlik` de sayılır; her türden en az biri), ≥2
  TikZ/pgfplots şekli (`figure`, hedef 3), `ozet`, `\alistirmalar` + ≥12 alıştırma (son 2–3 `\item\zor`),
  `bolumler/yanit-bNN.tex`, `notlar/bNN.md`.
- Çıta (`araclar/olc.py`): ≥55 KB .tex, ≥6 örnek, ≥2 şekil, ≥6 kanıt, ≥12 alıştırma, ≥4 kutu; test derlemesinde ≥18 sayfa.
  Hedef çıtanın hemen üstü: ≈60–70 KB, 18–20 sayfa. Şişirme yok.
- Başka bölüme `\ref` yok; düz metin ("Bölüm~6", "M4, Bölüm~8", "Kısım~0"). `\div` yok, ondalık `{,}`.
- Gösterim (m5-makrolar.tex): bağımsız değişken çoğunlukla $t$ (zaman) ya da $x$; bilinmeyen $y$ (skaler) ya da $\bx$
  (vektör, sistemlerde); türev $y'$, $\dot x$ (yalnızca zaman türevinde, fizik örneklerinde); başlangıç değer problemi
  "BDP" (`\eng{initial value problem}`), sınır değer problemi "SDP"; Lipschitz sabiti $L$; matrisler büyük italik, matris
  üsteli $e^{tA}$; Wronski determinantı $W(y_1,y_2)(x)$; Laplace dönüşümü `\Lap{f}(s)` ($=\mathcal L\{f\}(s)$), ters dönüşüm
  `\Lapinv{F}`; konvolüsyon $f*g$; birim basamak $u_c(t)$ (Heaviside), Dirac deltası $\delta(t-c)$; Jacobi matrisi $Df(\bx^*)$;
  iz `\tr A` (=iz), determinant $\det A$; Bessel $J_\nu$, $Y_\nu$; Legendre $P_n$; Hermite $H_n$; Airy `\Ai`, `\Bi`;
  Gamma $\Gamma$. Sistemlerde norm $\norm{\cdot}$ (Öklid ya da maksimum normu; hangisi olduğu söylenir).
- Ön bilgi ve gönderme kuralı: M1 (kümeler, tümevarım, karmaşık sayılar: M1 Bölüm~10), M2 (tek değişkenli analiz: süreklilik
  6, türev 7, ortalama değer 8, Taylor 9, Riemann integrali 10, temel teorem 11, has olmayan integraller ve Gamma 12, düzgün
  yakınsaklık ve Arzelà 13 — **M2 Bölüm~13'ün son kısmında doğrusal denklemler için Picard teoremi ve $y'=y^2$ patlaması
  vardır; M5 Bölüm~4 bunu genelleştirir, tekrar etmez, anar**, kuvvet serileri 14, Weierstrass yaklaşım teoremi 15), M3 (çok
  değişkenli analiz: kompaktlık 2, türev doğrusal dönüşümdür 4, ters/kapalı fonksiyon 6, Fubini 8, integral işareti altında
  türev 10, eğri integralleri ve korunumlu alanlar 11, Green 12, diverjans 14) ve M4 (lineer cebir: vektör uzayı ve boyut 4–5,
  doğrusal dönüşümler 6, özdeğerler 7, Jordan biçimi ve **matris üsteli + doğrusal sistemler: M4 Bölüm~8'in son kısmı** — M5
  Bölüm~9 bunu anar ve üzerine kurar, iç çarpım ve Bessel eşitsizliği 9, spektral teorem 11) serbestçe kullanılır ve
  "M2, Bölüm~k" diye anılır. Cebirin temel teoremi ifade edilip kullanılabilir (kanıt M8'de). Karmaşık analiz (M8) gerektiren
  her şey (ters Laplace için Bromwich integrali, rezidüler) yalnızca anılır; ters Laplace dönüşümü tablo + **Lerch teklik
  teoremi** ile yapılır.
- Kısmi diferansiyel denklemler M12'nin konusudur; M5 yalnızca Bölüm~14'te değişkenlere ayırmayı köprü olarak gösterir.
- Fizik bağlantısı: F1 (Newton yasaları, soğuma, salınımlar, sarkaç), F2 (RC/RLC devreleri), F3 (normal kipler, rezonans,
  dalga denklemi), F4 (kuantum harmonik salınıcı, hidrojen), ileride F5 (özel fonksiyonlar, Green fonksiyonları), F6 (Lagrange,
  Hamilton, Noether), F20 (kaos). Kitap bir matematik kitabıdır; fizik örnekleri teoremleri aydınlatır, kanıtların yerini tutmaz.
- Sayısal her değer `python3` (numpy/scipy/sympy varsa onlarla, yoksa saf python ile) denetlenir; şekillerdeki sayısal
  çözümler (Lorenz, van der Pol, Euler poligonları) python ile hesaplanıp `\addplot coordinates` olarak gömülür (bir şekilde
  ≤ 1500 nokta; ondalık nokta ile, pgfplots biçiminde).

## Bölümler

### Kısım I — Birinci Mertebeden Denklemler

1. **b01-degisimin-dili — Değişimin Dili: Diferansiyel Denklemler, Eğim Alanları ve Ayrılabilir Denklemler.**
   Hikâye: Newton'un akışlar (fluxion) kuramı (1665–66; *Methodus fluxionum* 1671'de yazıldı, 1736'da Colson'un çevirisiyle
   basıldı), "ters problem": akışlardan akanları bulmak; Leibniz'e 24 Ekim 1676 tarihli ikinci mektupta (*Epistola
   posterior*) gizlenen anagram "6accdæ13eff7i3l9n4o4qrr4s8t12ux" = "Data æquatione quotcunque fluentes quantitates
   involvente, fluxiones invenire; et vice versa" (çeviri ve tarih doğrulanacak); Leibniz'in *Nova methodus* (1684) ve
   "aequatio differentialis" teriminin doğuşu (yılı doğrulanacak, 1676/1684/1693); Leibniz'in "değişkenleri ayırma"sı
   (1691, Huygens'e mektup) ve Johann Bernoulli. Modeller: Newton'un soğuma yasası (1701, anonim "Scala graduum caloris",
   *Phil. Trans.*), Malthus (1798), Verhulst'ün lojistik denklemi (1838; "logistique" adı 1845), Pearl ve Reed'in yeniden
   keşfi (1920), radyokarbon tarihlemesi (Libby, 1949; Nobel 1960; yarı ömür 5568 / 5730 yıl), Torricelli yasası (1643).
   Matematik: diferansiyel denklem, mertebe, adi/kısmi, doğrusal/doğrusal olmayan, özerk; çözüm (bir aralıkta türevlenebilir
   fonksiyon), açık ve kapalı çözüm, genel çözüm ve tek parametreli eğri aileleri, BDP; eğim (yön) alanları ve izoklinler;
   varlık–teklik teoreminin ifadesi (kanıt Bölüm~4'te); **ayrılabilir denklemler: $y'=f(x)g(y)$, $g(y_0)\ne0$ iken BDP'nin
   yerel olarak tek çözümünün $G(y)=F(x)$ ile verildiği teoremi, tam kanıt** (ters fonksiyon, M2); $g(y_0)=0$ durumunda sabit
   çözüm ve tekliğin bozulabilmesi; özerk denklemler $y'=g(y)$: denge noktaları, faz doğrusu, kararlılık ölçütü ($g'(y^*)<0$),
   çözümlerin monotonluğu ve dengeyi geçememesi (teklik varsayımıyla, kanıt); üstel büyüme/bozunma, yarı ömür; lojistik
   denklemin tam çözümü ve büküm noktasının $K/2$'de olduğu; patlama: $y'=y^2$ (M2'ye gönder, kısaca).
   Örnekler: radyokarbon yaşı; soğuma ve ölüm saati tahmini (adli tıp); lojistik nüfus (Verhulst ya da Pearl–Reed verisi);
   Torricelli kabının boşalma süresi ve geriye doğru tekliğin bozulması ("kap ne zaman boşaldı?" sorusu yanıtsızdır);
   kapalı çözüm denetimi; ayrılabilir bir BDP'nin çözüm aralığının bulunması.
   Şekiller: lojistik denklemin eğim alanı ve çözüm eğrileri; faz doğrusu (kararlı/kararsız dengeler); (ops.) Torricelli kabı
   ya da soğuma eğrisi.
   Kutular: `felsefe` (diferansiyel denklem bir yasa mı, bir tanım mı? "değişim yasası" fikri: Newton'dan Laplace'a);
   `sasirtan` (Torricelli kabı: geçmiş belirlenemez); `etki` (radyokarbon tarihlemesinin arkeolojiye etkisi); `kuramnotu`.

2. **b02-dogrusal-birinci-mertebe — Doğrusal Denklemler, İntegral Çarpanı, Bernoulli ve Riccati.**
   Hikâye: Jacob Bernoulli'nin 1695'te *Acta Eruditorum*'da sorduğu $y'+P(x)y=Q(x)y^n$ denklemi; Leibniz'in $z=y^{1-n}$ ile
   doğrusal denkleme indirmesi (1696), Johann Bernoulli'nin $y=uv$ yöntemi; doğrusal birinci mertebe denklemin genel çözümü
   (Leibniz 1694 / Johann Bernoulli — doğrulanacak); Jacopo Riccati (1724, *Acta Eruditorum Supplementa*) ve Daniel
   Bernoulli'nin integrallenebilir durumları (1724–25); Euler'in "bir özel çözüm bilinirse" gözlemi (1760'lar). Modeller:
   karışım tankları, Kirchhoff/Ohm ve RC/RL devreleri (F2'ye köprü), değişken ortam sıcaklığıyla soğuma, doğrusal hava
   direnciyle düşme ve limit hız (Newton, *Principia* II, 1687), tek bölmeli ilaç (farmakokinetik) modeli.
   Matematik: $y'+p(x)y=q(x)$ için **varlık, teklik ve formülün tüm aralıkta geçerli olduğu teoremi, tam kanıt** (integral
   çarpanı; teklik: iki çözümün farkı homojen denklemi sağlar ve sıfırdır); genel çözüm = özel + homojen; sabitin değişimi
   (Lagrange); doğrusal denklemlerin çözümlerinin patlamadığı (doğrusal olmayanlarla karşıtlık); geçici ve kalıcı rejim
   ($p>0$ sabitken çözümlerin birbirine üstel yaklaşması, kanıt); süperpozisyon; Bernoulli denkleminin doğrusala indirgenmesi
   (kanıt, $y>0$ ve $y\equiv0$ durumları); Riccati: bir özel çözüm bilinirse Bernoulli'ye/doğrusala indirgenir (kanıt);
   **dört çözümün çapraz oranının sabit olduğu teoremi (kanıt)**; Riccati ↔ ikinci mertebe doğrusal denklem ($y=-u'/(qu)$
   dönüşümü, kanıt; Bölüm~6 ve~15'e köprü).
   Örnekler: tuzlu su tankı; RC devresinin dolması ve zaman sabiti; $y'+y=\sin x$ ve kalıcı rejim; limit hız; Bernoulli
   denklemi (lojistiği doğrusal yoldan çözmek); bir Riccati denklemi (özel çözümü tahmin edip genel çözüm).
   Şekiller: RC dolma/boşalma eğrileri; $y'+y=\sin x$ çözümlerinin kalıcı rejime yaklaşması; (ops.) karışım tankı şeması.
   Kutular: `etki` (doğrusal sistemler mühendisliği: zaman sabiti), `sasirtan` (Riccati'nin çapraz oranı ya da lojistiğin
   aslında doğrusal olması), `felsefe` (süperpozisyon ve doğrusallığın "kolay" dünyası), `kuramnotu`.

3. **b03-tam-denklemler-egriler — Tam Denklemler, İntegral Çarpanları ve Ünlü Eğriler.**
   Hikâye: Zincir eğrisi: Galileo'nun "parabole yakın" demesi (*Discorsi*, 1638); Jacob Bernoulli'nin meydan okuması (Mayıs
   1690, *Acta Eruditorum*), Leibniz, Huygens ve Johann Bernoulli'nin çözümleri (Haziran 1691); Johann'ın yıllar sonraki
   övünmesi (mektup, 1718 — doğrulanacak, "anlatılır"). En hızlı iniş (brakistokron): Johann Bernoulli'nin Haziran 1696
   meydan okuması; Newton'un 29 Ocak 1697'de soruyu alıp bir gecede çözmesi (Catherine Conduitt'in anlatımı — "anlatılır");
   anonim çözüm ve "tanquam ex ungue leonem" (pençesinden aslan); Johann'ın Fermat ilkesi ve Snell yasasıyla çözümü → sikloid;
   Huygens'in sikloidin eş zamanlı (tautokron) olduğunu göstermesi (*Horologium oscillatorium*, 1673). Traktris: Claude
   Perrault'nun cep saati problemi; Huygens'in "tractrix" adı (1692). Dik yörüngeler (1697–98 meydan okumaları). Clairaut
   denklemi (1734) ve tekil çözümler; Clairaut (1739–40) ve Euler'in tamlık koşulu ve integral çarpanları.
   Matematik: $M\,dx+N\,dy=0$; **dikdörtgende tamlık ⇔ $M_y=N_x$, tam kanıt** (potansiyeli integralle kurma, integral
   işareti altında türev: M3 Bölüm~10; M3 Bölüm~11'deki korunumlu alanlarla bağ); çözümler düzey eğrileridir (kapalı fonksiyon
   teoremi, M3 Bölüm~6); yalnız $x$'e ya da yalnız $y$'ye bağlı integral çarpanları (kanıt); homojen denklemler $y'=F(y/x)$ ve
   $v=y/x$ (kanıt; Bölüm~15'te ölçek simetrisiyle açıklanacağı söylenir); Clairaut denklemi $y=xy'+f(y')$: doğru ailesi ve
   tekil çözüm olarak zarf (kanıt); zarf tanımı; dik yörüngeler; zincir eğrisinin türetilmesi (kuvvet dengesi →
   $y''=\frac1a\sqrt{1+y'^2}$ → $y=a\cosh(x/a)$, tam çözüm); brakistokronun Snell yasasıyla türetilmesi ve sikloidin denklemi
   sağladığının doğrulanması; traktris.
   Örnekler: bir tam denklem; integral çarpanlı bir denklem; homojen bir denklem; Clairaut denklemi ve zarfı; dik
   yörüngeler (ör. parabol ailesine dik elipsler); zincir eğrisi; brakistokron ile doğru ve çember yayı boyunca iniş
   sürelerinin karşılaştırılması (python ile sayısal).
   Şekiller: zincir eğrisi ve aynı uçlardan geçen parabol; sikloid ve rakip yollar; Clairaut doğru ailesi ve zarfı ya da dik
   yörüngeler.
   Kutular: `hikaye` + `etki` (meydan okuma geleneği ve Acta Eruditorum; varyasyon hesabının doğuşu, F6'ya köprü),
   `sasirtan` (sikloidin hem en hızlı hem eş zamanlı oluşu), `felsefe` (doğanın "en kısa yol" ilkesi: Fermat, Maupertuis),
   `kuramnotu`.

### Kısım II — Varlık, Teklik ve Yaklaşık Çözüm

4. **b04-varlik-teklik — Varlık ve Teklik: Belirlenimcilik Sorusu.**
   Hikâye: Laplace'ın cini (*Essai philosophique sur les probabilités*, 1814); Cauchy'nin çokgenlerle varlık kanıtı (1820'ler
   dersleri; Moigno 1844) ve Cauchy–Lipschitz; Lipschitz (1868/1876 — doğrulanacak); Liouville'in (1838) ve Picard'ın (1890)
   ardışık yaklaşımları, Lindelöf (1894); Peano'nun teklik olmadan varlık teoremi (1886, 1890 *Math. Ann.* 37); Ascoli (1883–84)
   ve Arzelà (1889); Banach'ın daralma ilkesi (1922); Grönwall eşitsizliği (1919, *Annals of Mathematics*); Osgood (1898).
   Norton'un kubbesi (John D. Norton, 2003/2008, *Philosophy of Science* 75): $h=\frac{2}{3g}r^{3/2}$ kubbesinde
   $\ddot r=\sqrt r$ denkleminin $r=\frac1{144}(t-T)^4$ çözümleri: kendiliğinden kayan top.
   Matematik: BDP ⇔ integral denklemi (kanıt); Lipschitz koşulu, $C^1$ ⇒ yerel Lipschitz (ortalama değer, kanıt);
   **Picard–Lindelöf teoremi, tam kanıt** (ardışık yaklaşımlar, $\abs{\phi_{n+1}-\phi_n}\le ML^nh^{n+1}/(n+1)!$, Weierstrass
   M-testi: M2 Bölüm~13); **Grönwall eşitsizliği (kanıt)** ve teklik; başlangıç verisine ve parametrelere sürekli bağımlılık
   (kanıt); Banach sabit nokta teoremi (kanıt) ve Picard'ın ikinci kanıtı (ağırlıklı norm, Bielecki — isteğe bağlı);
   **Peano varlık teoremi, tam kanıt** (Euler çokgenleri + Arzelà–Ascoli; Ascoli teoreminin köşegen yöntemiyle kanıtı ya da
   M2 Bölüm~13'te kanıtlanmışsa ona gönderme — denetle); tekliğin bozulması: $y'=3y^{2/3}$ (sonsuz çözüm, "Peano süpürgesi");
   en geniş (maksimal) çözüm ve **uzatma teoremi: çözüm her kompakt kümeden çıkar (kanıt)**; doğrusal ve global Lipschitz
   sistemler için global varlık (kanıt); her şeyin vektör değerli sistemler $\bx'=\bF(t,\bx)$ için aynen geçerli olduğu (norm
   ile; Bölüm~9–11 bunu kullanır).
   Örnekler: $y'=y$ için Picard yinelemeleri (M2'ye kısa gönderme) ve $y'=t+y$; Lipschitz olan/olmayan fonksiyonlar;
   $y'=3y^{2/3}$ çözüm ailesi; $y'=1+y^2$ ve $\tan$ patlaması, maksimal aralık; Grönwall ile hata tahmini; Norton'un kubbesi
   çözümlerinin doğrulanması.
   Şekiller: Picard yinelemelerinin $e^t$'ye yaklaşması; $y'=3y^{2/3}$'ün dallanan çözümleri ("süpürge"); Norton'un kubbesi.
   Kutular: `felsefe` (Laplace'ın cini, belirlenimcilik ve Norton'un kubbesi tartışması), `sasirtan` (Norton'un kubbesi),
   `etki` (Banach sabit nokta ilkesinin her yere yayılması), `derinlik` (Osgood ölçütü ya da Peano'nun genel teoremi),
   `kuramnotu` (varlık kanıtı ile çözüm formülü arasındaki fark).

5. **b05-sayisal-yontemler — Sayısal Çözüm: Euler'den Runge–Kutta'ya.**
   Hikâye: Euler'in *Institutiones calculi integralis* I (1768) ve teğet çokgeni; Cauchy'nin bu çokgenleri varlık kanıtına
   dönüştürmesi; Bashforth ve John Couch Adams'ın kılcal damla şekli için çok adımlı yöntemi (1883); Runge (1895, *Math. Ann.*
   46), Heun (1900), Kutta (1901, *Z. Math. Phys.* 46) ve klasik dördüncü mertebe yöntem; Birinci Dünya Savaşı'nda Moulton'un
   balistik hesapları; ENIAC'ın atış tabloları (1946); Katherine Johnson ve John Glenn'in yörüngesi (Friendship 7, 20 Şubat
   1962; "kızın sayıları denetlemesini isteyin" sözü — kaynakla doğrula; filmde Euler yöntemi gösterilmesi "film"
   olarak işaretlenir); katılık (Curtiss–Hirschfelder 1952), Dahlquist'in eşdeğerlik teoremi (1956) ve A-kararlılık engeli (1963).
   Matematik: Euler yöntemi; yerel kesme hatası; **global hata $O(h)$ teoremi, tam kanıt** (Lipschitz + ayrık Grönwall);
   geliştirilmiş Euler (Heun) ve orta nokta; Taylor yöntemleri; iki aşamalı Runge–Kutta için **mertebe koşullarının
   türetilmesi (kanıt)**; RK4 (mertebe 4 ifadesi; $y'=\lambda y$ üzerinde $e^{h\lambda}$'nın Taylor açılımıyla dördüncü
   dereceye kadar çakıştığının kanıtı); Adams–Bashforth (interpolasyonla türetme); kararlılık: test denklemi $y'=\lambda y$,
   Euler'in mutlak kararlılık bölgesi $\abs{1+h\lambda}\le1$, kapalı (implicit) Euler'in A-kararlılığı (kanıt); katı denklem
   örneği $y'=-1000(y-\cos t)$; yuvarlama ve kesme hatasının dengesi (en iyi $h$); Richardson ekstrapolasyonu.
   Örnekler: $y'=y$, $y(0)=1$ ile $e$'nin Euler/Heun/RK4 yaklaşımları (python tablosu, hata oranları 2, 4, 16); bir doğrusal
   olmayan denklem; katı denklemde açık Euler'in patlaması ve kapalı Euler; yuvarlama hatası; Adams–Bashforth adımı;
   Richardson ile mertebe yükseltme.
   Şekiller: Euler çokgeni ve gerçek çözüm; log–log hata grafiği (eğimler 1, 2, 4); kararlılık bölgeleri (Euler, RK4).
   Kutular: `etki` (hesaplayan insanlar: "computer" mesleği, NACA/NASA), `sasirtan` (katı denklemler), `felsefe` (yaklaşık
   çözüm bir "çözüm" müdür? bilgisayar kanıtları), `kuramnotu` (tutarlılık + kararlılık = yakınsaklık).

### Kısım III — İkinci Mertebe Doğrusal Denklemler ve Laplace Dönüşümü

6. **b06-ikinci-mertebe-dogrusal — İkinci ve Yüksek Mertebe Doğrusal Denklemler.**
   Hikâye: Euler'in 1739'da Johann Bernoulli'ye mektupları ve 1743 makalesi ("De integratione aequationum differentialium
   altiorum graduum", *Miscellanea Berolinensia* 7): karakteristik denklem ve katlı kökler; Euler formülü (*Introductio*,
   1748); d'Alembert'in mertebe düşürmesi; Hooke yasası (1676 anagramı "ceiiinosssttuv", 1678 "ut tensio sic vis");
   Hoëne-Wroński (1812) ve "Wronskian" adının Thomas Muir'den (1882) gelmesi; Abel (1827) ve Liouville (1838) özdeşliği;
   Peano'nun (1889) "Wronski sıfırsa bağımlıdır" yanılgısını $x^2$ ve $x\abs x$ ile çürütmesi.
   Matematik: $L[y]=y''+p(x)y'+q(x)y$; doğrusal denklemler için global varlık–teklik (Bölüm~4'e gönder); **çözüm uzayı
   2 boyutludur (kanıt, M4: başlangıç verisine izomorfizm)**; Wronski determinantı, **Abel formülü (kanıt)**, Wronski
   determinantının ya hep sıfır ya hiç sıfır olmadığı ve bağımsızlık ölçütü (kanıt; yalnızca çözümler için geçerli olduğu,
   Peano'nun karşı örneği); sabit katsayılı denklemler: karakteristik denklem, üç durum, **katlı kök durumu dahil tam kanıt**
   ($(D-r)^2$ çarpanlara ayırma); karmaşık köklerden gerçel çözümler; $n$. mertebe sabit katsayılı denklemler (işlemci
   çarpanlara ayırma, $x^ke^{rx}$'lerin bağımsızlığı — kanıt); mertebe düşürme (kanıt); Euler–Cauchy denklemi
   $x^2y''+axy'+by=0$; serbest harmonik salınıcı ve enerjinin korunumu; sönümlü salınıcının üç rejimi (ayrıntı Bölüm~7).
   Örnekler: yay–kütle; karakteristik denklemin üç durumu; dördüncü mertebe bir denklem (kiriş eğilmesi $EIy''''=w$);
   mertebe düşürme ile ikinci çözüm; Euler–Cauchy; Wronski/Abel ile ikinci çözümü bulmak.
   Şekiller: $x^2$ ve $x\abs x$ (Peano'nun karşı örneği); karakteristik köklerin karmaşık düzlemdeki konumu ve çözüm türleri;
   (ops.) Euler–Cauchy çözümleri.
   Kutular: `etki`, `sasirtan` (Peano'nun karşı örneği ya da Euler formülünün buradaki rolü), `felsefe` (doğrusallık ve
   süperpozisyon: kuantum mekaniğine köprü), `kuramnotu` (çözüm uzayı bir vektör uzayıdır: M4'ün dili).

7. **b07-titresimler-rezonans — Homojen Olmayan Denklemler, Zorlanmış Titreşimler ve Rezonans.**
   Hikâye: Galileo'nun *Discorsi*'de (1638) ağır bir sarkacı nefesle salındırması; Broughton asma köprüsü (12 Nisan 1831,
   uygun adım yürüyen askerler); Angers Basse-Chaîne köprüsü (16 Nisan 1850); Tacoma Narrows (7 Kasım 1940) ve bunun basit
   rezonans değil aeroelastik çırpınma olduğu (Billah–Scanlan 1991, *Am. J. Phys.* 59); Londra Millennium Köprüsü (10 Haziran
   2000'de açıldı, iki gün sonra kapandı; yanal eşzamanlanma; 2002'de yeniden açıldı); Lagrange'ın sabitlerin değişimi
   yöntemi (1774–75 ve 1808 gezegen pertürbasyonları — doğrulanacak); Hertz (1887–88) ve radyo ayarı, Lodge'un "syntony"si.
   Matematik: homojen olmayan denklemin yapısı (kanıt); belirsiz katsayılar ve **yok edici (annihilator) yöntemiyle
   gerekçesi (kanıt)**; **parametrelerin değişimi: türetme ve formülün çözüm olduğunun kanıtı**; Green fonksiyonu biçimi
   $y_p=\int G(x,t)f(t)\,dt$ (Bölüm~14'e köprü); sönümlü serbest salınım: aşırı, kritik, eksik sönüm (kanıt); enerji kaybı
   $dE/dt=-cy'^2$ (kanıt); zorlanmış sönümlü salınıcı: kalıcı genlik $A(\omega)=F_0/\sqrt{(k-m\omega^2)^2+(c\omega)^2}$,
   faz, **rezonans frekansı $\omega_r=\sqrt{\omega_0^2-c^2/(2m^2)}$ (kanıt)**, kalite çarpanı $Q$; sönümsüz rezonans
   ($t\sin\omega_0t$ büyümesi); vuru (beats); RLC benzetmesi tablosu.
   Örnekler: belirsiz katsayılar (polinom, üstel, trigonometrik, "rezonans" durumu); parametrelerin değişimi ($y''+y=\sec x$);
   kritik sönümlü kapı amortisörü; RLC ayarı; vuru; deprem ya da araç süspansiyonu.
   Şekiller: farklı sönümlerde genlik–frekans eğrileri; üç sönüm rejimi; vuru.
   Kutular: `sasirtan` (Tacoma Narrows ders kitaplarındaki yanlış anlatım), `etki` (köprü mühendisliği ve "adımları bozun"
   emri; radyo), `felsefe` (doğrusal model ne zaman yanılır?), `kuramnotu`/`derinlik`.

8. **b08-laplace — Laplace Dönüşümü ve Heaviside'ın İşlemsel Hesabı.**
   Hikâye: Euler ve Laplace'ın üreteç fonksiyonları ve integralleri (Laplace 1782/1812, *Théorie analytique des
   probabilités*); Oliver Heaviside'ın işlemsel hesabı (1880'ler–1890'lar; *Electromagnetic Theory*), Royal Society'nin
   "On operators in physical mathematics" dizisinin üçüncü kısmını basmaması (1894 — doğrulanacak), sözleri: "Sindirimi tam
   anlamadım diye yemeğimi reddedecek miyim?" (kaynak ve yıl doğrulanacak); Bromwich (1916), Carson, Doetsch (1937) ve
   "Laplace dönüşümü" adının yerleşmesi; Lerch'in teklik teoremi (1903, *Acta Math.* 27); Dirac'ın deltası (*Principles of
   Quantum Mechanics*, 1930) ve Laurent Schwartz'ın dağılımları (1945–50; Fields 1950).
   Matematik: tanım, üstel mertebe, **varlık teoremi (kanıt)**, doğrusallık; tablo ($e^{at}$, $\sin$, $\cos$, $t^n$ ve
   $\Gamma$: M2 Bölüm~12) türetmeleri; **türev kuralı (kanıt)**, integral kuralı; **kaydırma teoremleri (kanıt)**; birim
   basamak ve ikinci kaydırma; periyodik fonksiyonların dönüşümü; **konvolüsyon teoremi, tam kanıt** (Fubini, M3 Bölüm~8;
   has olmayan integrallerde dikkat); **Lerch teklik teoremi, tam kanıt** ($x=e^{-t}$ ile momentlere dönüştürüp Weierstrass
   yaklaşım teoremi, M2 Bölüm~15); Dirac deltası: dikdörtgen darbelerin limiti olarak, $\mathcal L\{\delta(t-c)\}=e^{-cs}$,
   dürtü yanıtı ve $y=h*f$; aktarım fonksiyonu; kutupların (paydanın köklerinin) zamandaki davranışı belirlemesi; son değer
   teoremi (koşullarıyla, kanıt); kısmi kesirler.
   Örnekler: BDP çözümü; süreksiz zorlama (açılıp kapanan anahtar); dürtüyle vurulan yay; konvolüsyonla integral denklem
   (Volterra türü); periyodik kare dalga; $t^{1/2}$ ve $\Gamma(1/2)=\sqrt\pi$.
   Şekiller: birim basamak, kaydırılmış darbe ve çözüm; dürtü yanıtı; $s$-düzleminde kutuplar ve karşılık gelen zaman
   davranışları.
   Kutular: `hikaye` (Heaviside), `felsefe` (kanıtsız kullanılan yöntem: Heaviside ve "matematik deneysel bir bilimdir"),
   `sasirtan` (Dirac deltası bir fonksiyon değildir), `etki` (kontrol mühendisliği ve devre kuramı), `kuramnotu`.

### Kısım IV — Sistemler, Kararlılık ve Kaos

9. **b09-dogrusal-sistemler — Doğrusal Sistemler ve Faz Düzlemi.**
   Hikâye: Daniel Bernoulli'nin asılı zincir ve bağlı sarkaçlarda normal kipleri (1733 dolayı); Lagrange'ın küçük salınımları
   (*Mécanique analytique*, 1788); Peano'nun matris serisiyle doğrusal sistem çözümü (1887–88, *Math. Ann.* 32 — doğrulanacak);
   Poincaré'nin 1881 anısı ("Mémoire sur les courbes définies par une équation différentielle"): düğüm, eyer (col), odak,
   merkez; Liouville formülü (1838); Lewis Fry Richardson'ın silahlanma yarışı modeli (1919/1939; *Arms and Insecurity*);
   Strogatz'ın Romeo ve Juliet'i (1988, *Mathematics Magazine*) bir `sasirtan` olabilir.
   Matematik: birinci mertebe sistemler; $n$. mertebe denklemi sisteme indirgeme; doğrusal sistemler için global
   varlık–teklik (Bölüm~4); çözüm uzayı $n$ boyutlu (kanıt); temel matris, Wronski; **Liouville formülü
   $\det\Phi(t)=\det\Phi(t_0)\exp\int\tr A$ (kanıt)**; sabit katsayılar: özdeğer yöntemi, karmaşık özdeğerlerden gerçel
   çözümler (kanıt); matris üsteli (M4 Bölüm~8'de tanımlandı: hatırlat, gereken özellikleri kanıtla: değişmeli matrislerde
   $e^{A+B}=e^Ae^B$, $\frac{d}{dt}e^{tA}=Ae^{tA}$); katlı özdeğerler ve genelleştirilmiş özvektörler (M4 Jordan); **Duhamel
   formülü $\bx(t)=e^{tA}\bx_0+\int_0^te^{(t-s)A}\bff(s)\,ds$ (kanıt)**; $2\times2$ sistemlerin iz–determinant
   sınıflandırması, her durumun faz portresi (kanıtlı); kararlılık: bütün özdeğerlerin gerçel kısmı negatifse
   $\norm{e^{tA}}\le Ce^{-\alpha t}$ (Jordan biçimiyle kanıt).
   Örnekler: bağlı iki yay–kütle ve normal kipler (F3'e köprü); iki tank karışımı; Richardson modeli; karmaşık özdeğerli
   sistem (spiral); katlı özdeğerli sistem; homojen olmayan sistem (Duhamel).
   Şekiller: iz–determinant düzlemi ve bölgeleri; dört faz portresi (düğüm, eyer, odak, merkez); bağlı salınıcıların normal
   kipleri.
   Kutular: `etki`, `felsefe` (niteliksel kuram: Poincaré "çözümü bulmak yerine çözümlerin biçimini sormak"), `sasirtan`,
   `kuramnotu`.

10. **b10-dogrusal-olmayan-kararlilik — Doğrusal Olmayan Sistemler ve Kararlılık: Avcılar, Avlar ve Salgınlar.**
    Hikâye: Vito Volterra (1926, *Nature* ve *Mem. R. Accad. Lincei*) ve damadı Umberto D'Ancona'nın Adriyatik balık hali
    verileri (Birinci Dünya Savaşı'nda avcılığın azalması ve köpekbalığı oranının artması); Alfred Lotka (1920 *PNAS*; 1925
    *Elements of Physical Biology*); Hudson's Bay Company vaşak–tavşan postları ve Gilpin'in "Tavşanlar vaşak mı yiyor?"
    (1973, *American Naturalist*) makalesi; Aleksandr Lyapunov'un doktora tezi (1892, Harkov; Fransızca çeviri 1907);
    Kermack ve McKendrick (1927, *Proc. R. Soc. A* 115) SIR modeli ve 1906 Bombay vebası; Gause'un rekabet deneyleri (1934);
    Hartman (1960) ve Grobman (1959); Lagrange–Dirichlet kararlılık teoremi (Dirichlet 1846).
    Matematik: özerk sistemler, denge noktaları, doğrusallaştırma (Jacobi matrisi, M3); Hartman–Grobman (ifade, `derinlik`);
    kararlılık tanımları (Lyapunov kararlı, asimptotik kararlı); **doğrusallaştırılmış kararlılık teoremi: $Df(\bx^*)$'ın bütün
    özdeğerlerinin gerçel kısmı negatifse $\bx^*$ asimptotik kararlıdır — tam kanıt** (Lyapunov denklemi $A\T P+PA=-I$ ile
    kurulan $V=\bx\T P\bx$, ya da Duhamel + Grönwall); **Lyapunov'un doğrudan yöntemi: kararlılık ve asimptotik kararlılık
    teoremleri, tam kanıt**; LaSalle değişmezlik ilkesi (ifade, isteğe bağlı kanıt); birinci integraller; Lotka–Volterra:
    korunan nicelik, **kapalı yörüngeler (kanıt)**, **ortalama nüfusların denge değerine eşit olduğu ve avcılığın etkisi
    (Volterra ilkesi, kanıt)**; doğrusal olmayan sarkaç: enerji, faz portresi, ayırıcı (separatrix), periyodun genliğe
    bağlılığı (eliptik integral, sayısal değer); SIR: eşik teoremi ($R_0$), **son büyüklük denklemi (kanıt)**; rekabet
    modeli ve rekabetçi dışlama.
    Örnekler: Lotka–Volterra sayısal; D'Ancona verisi ve Volterra ilkesi; sarkacın periyodu (30°, 90°, 179°); SIR ile bir
    salgının son büyüklüğü (python); Lyapunov fonksiyonu bulma; rekabet eden iki tür.
    Şekiller: Lotka–Volterra faz portresi (kapalı yörüngeler); sarkaç faz portresi ve ayırıcı; SIR eğrileri.
    Kutular: `etki` (epidemiyoloji: Kermack–McKendrick'ten COVID-19'a), `sasirtan` (Gilpin: tavşanlar vaşak mı yiyor?),
    `felsefe` (model ile veri: Lotka–Volterra'nın doğruluğu nedir?), `derinlik` (Hartman–Grobman), `kuramnotu`.

11. **b11-limit-cevrimleri-kaos — Limit Çevrimleri, Çatallanmalar ve Kaos.**
    Hikâye: Kral II. Oscar ödülü (1889), Poincaré'nin üç cisim anısındaki hata (Phragmén'in sorusu), basılmış kopyaların geri
    toplanması ve düzeltilmiş baskının maliyetinin ödülü aşması (3585 / 2500 kron — doğrulanacak); homoklinik dolaşıklık;
    Poincaré'nin *Science et méthode* (1908) sözü: "Bizden kaçan çok küçük bir neden, göremeyeceğimiz kadar büyük bir etki
    doğurur..."; Balthasar van der Pol (1926 *Phil. Mag.* "relaxation-oscillations"; 1927 van der Pol–van der Mark *Nature*:
    telefonda duyulan "düzensiz gürültü"; 1928 kalp modeli); Liénard (1928); Bendixson (1901, *Acta Math.* 24); Hopf (1942);
    Edward Lorenz (1963, *J. Atmos. Sci.* 20 "Deterministic nonperiodic flow"; Royal McBee LGP-30; 0,506127 yerine 0,506;
    1972 AAAS konuşması "Brezilya'da bir kelebeğin kanat çırpması Teksas'ta kasırgaya yol açar mı?", başlığı Philip Merilees
    koydu); Li–Yorke (1975, "Period three implies chaos"; "kaos" adı) ve Sharkovsky (1964); May (1976); Tucker'ın Lorenz
    çekerinin varlığını bilgisayar destekli kanıtlaması (2002; Smale'in 14. problemi).
    Matematik: periyodik yörüngeler, limit çevrimi; $r'=r(1-r^2)$, $\theta'=1$ örneğinin tam çözümü; **Bendixson–Dulac ölçütü,
    tam kanıt** (Green teoremi, M3 Bölüm~12); Poincaré–Bendixson teoremi (ifade; transversal kesitte monotonluk önsavı Jordan
    eğri teoremi varsayılarak kanıtlanır; tam kanıtın gerisi `derinlik`'te anlatılır); tuzak bölgesiyle limit çevriminin
    varlığı (örnek üzerinde kanıt); van der Pol ve Liénard teoremi (ifade); bir boyutlu çatallanmalar: eyer–düğüm,
    transkritik, çatal (normal biçimler, tam çözümleme); Hopf çatallanması (ifade, örnek); Lorenz denklemleri: simetri,
    **hacim büzülmesi ($\nabla\cdot\bF=-(\sigma+1+b)$, kanıt: Liouville/diverjans)**, **$r<1$ için orijinin global kararlılığı
    (Lyapunov fonksiyonu, kanıt)**, **tuzak elipsoidi (kanıt)**, başlangıç koşullarına duyarlılık (python ile sayısal),
    Lyapunov üsteli kavramı; lojistik dönüşüm ve Feigenbaum sabiti (kısa, `derinlik` ya da `sasirtan`).
    Örnekler: kutupsal limit çevrimi; Dulac ile çevrim olmadığını göstermek; çatallanma örnekleri; Hopf örneği; Lorenz'de
    iki yakın başlangıcın ayrışması (python, tablo); van der Pol'ün gevşeme salınımları.
    Şekiller: van der Pol limit çevrimi (faz düzlemi); çatal çatallanma diyagramı; Lorenz çekeri izdüşümü (python ile hesaplanmış
    ≤1500 nokta).
    Kutular: `hikaye` (Poincaré'nin hatası), `sasirtan` (Lorenz'in yuvarlaması), `felsefe` (belirlenimci ama öngörülemez),
    `etki` (hava tahmini, topluluk tahminleri), `derinlik` (Poincaré–Bendixson'ın tam kanıtı / Tucker), `kuramnotu`.

### Kısım V — Seriler, Özel Fonksiyonlar, Sınır Değer Problemleri ve Çözülebilirlik

12. **b12-seri-cozumleri — Kuvvet Serisi Çözümleri: Legendre, Hermite ve Airy.**
    Hikâye: Newton'un akış denklemlerini sonsuz serilerle çözmesi (*Methodus fluxionum*; ilk örnek $\dot y/\dot x=1-3x+y+x^2+xy$
    — doğrulanacak); Legendre'nin sferoidlerin çekimi (1782/1785) ve Legendre polinomları; Olinde Rodrigues'in formülü (1816,
    tezi); Airy'nin gökkuşağı ve kostik (1838, *Trans. Cambridge Phil. Soc.*); Hermite (1864; Laplace ve Chebyshev daha önce);
    Cauchy'nin majorant yöntemi ("calcul des limites", 1842); Fuchs (1866); Schrödinger'in harmonik salınıcısı (1926, F4'e köprü).
    Matematik: gerçel analitik fonksiyon (M2 Bölüm~14); sıradan nokta; **sıradan noktada çözümlerin analitik olduğu ve
    yakınsaklık yarıçapının katsayılarınkinden küçük olmadığı teoremi — tam kanıt (Cauchy majorantları)**; yineleme bağıntıları;
    Airy denklemi $y''=xy$ ve çözümleri; Legendre denklemi, $n$ tamsayıyken serinin kesilmesi, **Rodrigues formülü (kanıt)**,
    **dikgenlik (kanıt)**, **üreteç fonksiyonu $(1-2xt+t^2)^{-1/2}$ (kanıt)**, Bonnet yineleme bağıntısı; Hermite denklemi ve
    polinomları, $e^{-x^2}$ ağırlıklı dikgenlik (kanıt), üreteç fonksiyonu; yakınsaklık yarıçapını karmaşık düzlemdeki
    tekilliklerin belirlemesi ($1/(1+x^2)$ örneği: gerçel eksende pürüzsüz ama yarıçap 1).
    Örnekler: $y''+y=0$'ı seriyle çözüp $\sin$/$\cos$'u yeniden bulmak; Airy; Legendre $P_0$–$P_4$ ve $\ell=2$ potansiyel
    açılımı (çekim/elektrostatik); Hermite ve kuantum salınıcı enerji düzeyleri ($E_n=(n+\frac12)\hbar\omega$'nın serinin
    kesilmesinden gelmesi); yarıçap tahmini; Chebyshev polinomları (kısa).
    Şekiller: $P_0$–$P_5$; Airy fonksiyonları Ai, Bi; kuantum salınıcı dalga fonksiyonları (Hermite fonksiyonları).
    Kutular: `etki` (Legendre polinomlarının jeodezi ve kütleçekim alanı modellerindeki rolü), `sasirtan` (yarıçapı gerçel
    eksende görünmeyen tekillikler belirler), `felsefe` (enerjinin kesikliği bir serinin kesilmesinden doğar), `kuramnotu`.

13. **b13-frobenius-bessel — Tekil Noktalar, Frobenius Yöntemi ve Bessel Fonksiyonları.**
    Hikâye: Daniel Bernoulli'nin asılı zincirin salınımları (1732–33, *Comm. Acad. Petrop.* 6, basım 1738) — ilk Bessel
    fonksiyonu; Euler'in davul zarı (1764, *Novi Comm.* 10); Friedrich Wilhelm Bessel'in gezegen pertürbasyonları ve Kepler
    denklemi (1817; 1824 Berlin Akademisi); Fourier'nin silindirde ısısı (1822); Fuchs (1866) ve Frobenius (1873, *J. reine
    angew. Math.* 76); Gauss'un hipergeometrik serisi (1812); Chladni figürleri (1787) ve Sophie Germain'in ödülü (1816);
    davulların tam sayı oranlı olmayan üst tonları; FM sentezi (Chowning, 1973) ve Bessel yan bantları (doğrulanacak).
    Matematik: düzgün tekil nokta; Euler–Cauchy modeli; indis denklemi; **Frobenius teoremi: büyük kök için seri çözümün
    varlığı ve yakınsaklığı, tam kanıt (majorantlar)**; kökler tam sayı farkı olmayanlar için iki çözüm (kanıt); eşit kök ve
    tam sayı farkı durumunda logaritmalı ikinci çözüm (mertebe düşürme ile türetme, kanıt); Bessel denklemi, $J_\nu$ serisi
    ($\Gamma$ ile), **$J_{1/2}=\sqrt{2/(\pi x)}\sin x$ (kanıt)**, **yineleme bağıntıları (kanıt)**, $Y_\nu$; **üreteç fonksiyonu
    $e^{(x/2)(t-1/t)}=\sum J_nt^n$ (kanıt)**, **Bessel integrali $J_n(x)=\frac1\pi\int_0^\pi\cos(n\theta-x\sin\theta)\,d\theta$
    (kanıt)**; sıfırlar (sonsuz sayıda pozitif sıfır: Bölüm~14'teki Sturm karşılaştırmasıyla kanıtlanacağı söylenir ya da
    $u=\sqrt xy$ dönüşümüyle kanıtlanır); Kepler denklemi ve Bessel serisi $E=M+\sum\frac2nJ_n(ne)\sin nM$ (türetme);
    hipergeometrik denklem (kısa).
    Örnekler: Frobenius ile bir denklem; Bessel $J_0$ serisi ve ilk sıfırı $2{,}4048$; asılı zincir ve $J_0$; dairesel
    davulun frekans oranları (1 : 1,594 : 2,136 : ...; python ile sıfırlardan hesapla); Kepler denklemi; FM yan bantları.
    Şekiller: $J_0,J_1,J_2$ ve $Y_0$; dairesel zarın birkaç titreşim kipi (düğüm çizgileri) ya da asılı zincir kipleri;
    (ops.) FM spektrumu.
    Kutular: `hikaye` (Bessel), `sasirtan` (davulun sesi neden "notasız"), `etki` (Bessel fonksiyonlarının her yerde
    oluşu: dalga kılavuzları, FM radyo), `felsefe`, `kuramnotu`.

14. **b14-sturm-liouville — Sınır Değer Problemleri, Sturm–Liouville Kuramı ve Fourier Serileri.**
    Hikâye: Titreşen tel tartışması (d'Alembert 1747, Euler 1748, Daniel Bernoulli 1753, Lagrange 1759); Fourier'nin 1807
    anısının reddi, 1811–12 ödülü ve *Théorie analytique de la chaleur* (1822); Dirichlet (1829); Charles Sturm ve Joseph
    Liouville (1836–37, *Journal de Mathématiques pures et appliquées* 1–2; dergiyi Liouville 1836'da kurdu); Sturm'ün kök
    sayma teoremi (1829); George Green: Nottingham'lı değirmenci, 1828'deki *Essay*'i abonelikle bastırması (51 abone —
    doğrulanacak), 40 yaşında Cambridge'e girmesi, William Thomson'ın 1845'te eseri bulması; Gibbs olayı (Wilbraham 1848,
    Michelson'ın harmonik çözümleyicisi 1898, Gibbs 1899 *Nature*); Prüfer (1926); Rayleigh (*Theory of Sound*, 1877).
    Matematik: SDP'ler; varlık/teklik başarısızlığı örnekleri; $y''+\lambda y=f$ için Fredholm almaşığı; **Green fonksiyonunun
    kurulması ve çözüm verdiğinin kanıtı** ($-(py')'+qy=f$, Dirichlet koşulları); düzenli Sturm–Liouville problemi;
    **Lagrange özdeşliği ve öz-eşleniklik (kanıt)**, **özdeğerlerin gerçel (kanıt)**, **özfonksiyonların dikgen (kanıt)**,
    **özdeğerlerin basit (kanıt, Wronski)** olması; **Sturm ayırma teoremi (kanıt)**, **Sturm karşılaştırma teoremi (kanıt)**;
    Prüfer açısı ve **özdeğerlerin sonsuz bir dizi $\lambda_1<\lambda_2<\cdots\to\infty$ oluşturduğu, $n$. özfonksiyonun $n-1$
    sıfırı olduğu (Prüfer dönüşümü ile kanıt ya da ayrıntılı taslak; hangisi olduğu açıkça söylenir)**; Bessel $J_0$'ın sonsuz
    sıfırı (Bölüm~13'e geri gönderme); Fourier serileri: özfonksiyon açılımı, Bessel eşitsizliği (M4 Bölüm~9), **parçalı
    pürüzsüz fonksiyonlar için noktasal yakınsaklık teoremi (Dirichlet çekirdeği + Riemann–Lebesgue önsavı, tam kanıt)**;
    Gibbs olayı (sayısal: aşma ≈ %9); değişkenlere ayırma ile ısı denklemi (M12'ye köprü); Rayleigh bölümü.
    Örnekler: $y''+\lambda y=0$, $y(0)=y(\pi)=0$; titreşen tel ve kipler; Green fonksiyonu (yüklü ip); kare dalganın Fourier
    serisi ve Basel toplamı (M2 Bölüm~12'ye bağ); çubukta ısı; Sturm karşılaştırmasıyla sıfır sayısı tahmini (Bessel ya da
    Airy).
    Şekiller: kare dalganın kısmi toplamları ve Gibbs aşması; telin ilk üç kipi; Green fonksiyonunun biçimi.
    Kutular: `hikaye` (Green), `etki` (Fourier analizinin yayılışı), `sasirtan` (Gibbs olayı), `felsefe` ("her fonksiyon
    sinüslerin toplamı mıdır?" tartışması ve fonksiyon kavramının değişimi), `kuramnotu`.

15. **b15-simetri-cozulebilirlik — Simetriler ve Çözülebilirlik: Lie'den Diferansiyel Galois Kuramına.**
    Hikâye: Sophus Lie'nin 1870'te Fontainebleau'da casus sanılıp tutuklanması (Fransa–Prusya Savaşı; notları şifre sanıldı;
    yaklaşık bir ay hapis) ve Galois'nın fikirlerini diferansiyel denklemlere taşıma hayali; sürekli gruplar (1873–74); Lie ve
    Scheffers'in kitabı (1891); Liouville'in Riccati denkleminin Daniel Bernoulli durumları dışında kareleme ile
    çözülemeyeceğini kanıtlaması (1841) ve elementer integraller kuramı (1835: $\int e^{-x^2}dx$ elementer değildir); Picard
    (1883) ve Vessiot (1892) ile diferansiyel Galois kuramı; Kolchin (1948); Kovacic algoritması (1986); Paul Painlevé'nin altı
    aşkın fonksiyonu (1900–1902) ve Painlevé'nin sonradan Fransa Başbakanı olması (1917, 1925) ve Wilbur Wright'ın ilk
    yolcularından olması (1908 — doğrulanacak); Noether (1918, F6'ya köprü).
    Matematik: tek parametreli dönüşüm grupları ve sonsuz küçük üreteç; $y'=f(x,y)$'nin simetrisi ve doğrusallaştırılmış
    simetri koşulu (türetme); **kanonik koordinatlar: simetri ötelemeye dönüşür ve denklem kareleme ile çözülür (kanıt)**;
    **Lie'nin integral çarpanı teoremi: $X=\xi\partial_x+\eta\partial_y$, $M\,dx+N\,dy=0$'ın simetrisiyse $1/(\xi M+\eta N)$
    integral çarpanıdır — tam kanıt**; örnekler: homojen denklemler (ölçek simetrisi: Bölüm~3'teki yerine koymanın açıklaması),
    özerk denklemler (öteleme), doğrusal denklemler; Riccati: $y'=x^2+y^2$'nin $y=-u'/u$ ile $u''+x^2u=0$'a ve Bessel
    fonksiyonlarına ($\nu=1/4$) dönüşmesi (türetme), çözümün sonlu $x$'te kutbu; Liouville teoremi (ifade); diferansiyel Galois
    kuramının fikri (Picard–Vessiot genişlemesi; kareleme ile çözülebilirlik ⇔ çözülebilir grup — ifade, `derinlik`);
    Painlevé özelliği ve Painlevé I (ifade); kapanış: "çözmek" ne demek? (kapalı biçim, seri, sayısal, niteliksel); Newton'un
    anagramından Poincaré'nin niteliksel kuramına kitabın özeti.
    Örnekler: ölçek simetrisiyle bir homojen denklem; kanonik koordinat bulma; Lie integral çarpanıyla bir doğrusal denklem;
    $y'=x^2+y^2$, $y(0)=0$ çözümünün patlama noktasının ($\approx2{,}0034$, python ile) Bessel sıfırından hesaplanması;
    bir simetriyle ikinci mertebe denklemin mertebesini düşürme; Noether ile enerji korunumu (köprü).
    Şekiller: ölçek simetrisinin çözüm eğrilerini birbirine taşıması; kanonik koordinatlar; $y'=x^2+y^2$ çözümleri ve kutup.
    Kutular: `hikaye` (Lie'nin tutuklanması), `sasirtan` (Painlevé: matematikçi başbakan), `felsefe` (çözmek ne demek?),
    `etki` (simetri yöntemlerinin fizikteki yeri, Noether), `derinlik` (diferansiyel Galois kuramı), `kuramnotu`.

## Kitap düzeyi
- Kapak: lojistik ya da $y'=\sin(xy)$ benzeri bir eğim alanı, üzerinde birkaç çözüm eğrisi ve bir faz portresi izi
  (lacivert/zeytin değil: **bordo** zemin, dizinin diğer kitaplarından ayırmak için).
- Önsöz ("Okura"): bölümler bitince yazılır; hikâye listesi bölümlere göre denetlenir.
- Ekler: `python3 araclar/ekleri_olustur.py matematik-5-diferansiyel-denklemler --yaz` (özet, kronoloji, kim kimdir,
  yanıtlar, kaynakça).
