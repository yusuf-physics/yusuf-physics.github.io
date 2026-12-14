# F3 — Fizik III: Titreşimler, Dalgalar ve Optik — Dalganın Hikâyesi (yazım planı)

Her bölüm ayrı bir dosyadır (`bolumler/bNN-ad.tex`). Kitap `kitap.tex` ile derlenir; Kısım 0 ortak `../ortak/model-kurma.tex`'tir (bölüm 0).
Hedef: ≥ 200 A4 sayfa: Kısım 0 ≈ 21 s, ön kısım ≈ 6 s, 16 bölüm × ≈ 12–13 s, ekler + kaynakça ≈ 15 s.

## Ortak kurallar (her yazar için)

- Biçim, ton ve kutular: `../STIL.md`, F1 bölümleri (`../fizik-1-mekanik/bolumler/b13-salinimlar.tex`) ve F2'nin bitmiş bölümü
  (`../fizik-2-elektromanyetizma/bolumler/b01-yuk.tex`) **birebir** örnek alınır.
- Ortamlar ve makrolar: `../ortak/onsoz.tex` ve F3'e özgü `f3-makrolar.tex` (`\vk \vE \vB \vS \lap \grad \diver \curl \re \im \cc`).
  `\div` KULLANMA; diverjans için `\diver`. Kompleks eşlenik `\cc{z}`, gerçel kısım `\re`, sanal kısım `\im`.
- Gösterim: açısal frekans $\omega$, dalga sayısı $k=2\pi/\lambda$, faz hızı $v_f=\omega/k$, grup hızı $v_g=\dd\omega/\dd k$, kırılma indisi $n$,
  dalga fonksiyonu $y(x,t)$ ya da $\psi(x,t)$; kompleks gösterimde fiziksel nicelik gerçel kısımdır ve işaret kuralı $e^{i(kx-\omega t)}$.
  Ondalık ayırıcı virgül: `$9{,}81$`. Birimler `\,` ile.
- Etiketler bölüm önekiyle: `\label{bNN:...}`. Başka bölümlere `\ref` VERME; "Bölüm~7", "Kısım~0", "F1~Bölüm~13", "F2~Bölüm~18", "F4" gibi düz metinle.
- F1 Bölüm 13 (Salınımlar) şunları zaten anlattı; **yeniden anlatma, yalnızca kısaca hatırlat ve gönder**: basit harmonik hareket, büyük genlikli sarkaç,
  sikloit/totokron/brakistokron, sönümlü ve zorlanmış salınım, rezonans eğrisi, Tacoma Köprüsü miti, Millennium Köprüsü, Huygens'in saat eşzamanlanması
  (1665), iki bağlı sarkacın normal modları. F2 Bölüm 18 elektromanyetik dalgaların türetilmesini, Hertz'i ve Poynting'i anlatır (gönder).
  F1 Bölüm 4 Bradley'nin yıldız ışığı sapmasını kısaca anlattı.
- Her bölüm: `\chapter{...}` + `\label{bNN:ch}`, epigraf (kısa, kaynağı belli; çeviri), `hikaye` kutusu, `\section`'lar,
  tanım/yasa/teorem + **eksiksiz kanıt**, en az 4 çözümlü örnek, en az birer `etki`, `felsefe`, `sasirtan`, `modelnotu` kutusu,
  2–4 TikZ/pgfplots şekli, `ozet`, `\alistirmalar` ile 10–14 alıştırma (son 2–3'ü `\zor`).
- Uzunluk: test derlemesinde **en az 12, hedef 13–14 sayfa** (≈36–44 KB .tex). Boşlukla değil içerikle.
- Tarih/sayı/atıf: yalnızca emin olunanlar; kuşkuluyu web aramasıyla doğrula; doğrulanamayan anekdotu "anlatılır/söylenceye göre" diye işaretle ya da yazma.

## Bölümler (aynı hikâyeyi iki bölüm baştan anlatmasın)

### Kısım I — Titreşimden Dalgaya
1. **b01-titresim-dili — Titreşimin Dili: Kompleks Sayılar, Süperpozisyon ve Doğrusal Olmama.** F1~Bölüm~13'ü bir sayfada hatırlat. Euler formülü (1748,
   *Introductio*) ve fazörler (kanıtlı: $e^{i\theta}$'nın seri tanımından), kompleks gösterimle sönümlü/zorlanmış salınımın iki satırda çözümü;
   süperpozisyon ilkesi ve doğrusallık (kanıt); vuru (tam türetme, akort etme); Lissajous eğrileri (Bowditch 1815, Lissajous 1857), frekans oranı ve kapalı eğri koşulu (kanıt);
   doğrusal olmayan salınım: sarkaçta genliğe bağlı periyot (F1'e gönder), Duffing denklemi ve Lindstedt–Poincaré ile frekans düzeltmesi (birinci mertebe tam hesap);
   parametrik rezonans: salıncakta pompalama, Mathieu denklemi (Mathieu 1868), Faraday'ın dalgaları (1831), Kapitza'nın ters sarkacı (1951; ortalama potansiyel türetme);
   eşzamanlanmanın sonraki tarihi (ateş böcekleri, Strogatz) kısa. Şaşırtan: ters sarkaç dik durur.
2. **b02-normal-modlar — Bağlı Salınıcılar ve Normal Modlar.** Lagrange'ın *Mécanique analytique* (1788) küçük salınımlar kuramı; $N$ serbestlik derecesi için
   $M\ddot{\vec x}=-K\vec x$, genelleştirilmiş özdeğer problemi, simetrik matrislerde özdeğerlerin gerçelliği ve özvektörlerin dikliği (tam kanıt),
   normal koordinatlar; üç kütle örneği; $N$ kütleli yay zinciri (tam çözüm, $\omega_n=2\omega_0\sin\frac{n\pi}{2(N+1)}$), dispersiyon bağıntısı, Brillouin bölgesi
   önizlemesi, sürekli limitte dalga denklemi; Wilberforce sarkacı (1894); kristalde fononlar (Born–von Kármán 1912, Debye) önizleme F13;
   Fermi–Pasta–Ulam–Tsingou (Los Alamos 1955, MANIAC; Mary Tsingou'nun programcılığı; enerjinin yeniden toplanması) — şaşırtan.
3. **b03-dalga-denklemi — Titreşen Tel ve Dalga Denklemi.** Mersenne (*Harmonie universelle*, 1636) tel yasaları; Brook Taylor (1713) temel frekans;
   d'Alembert (1747, Berlin Akademisi) dalga denklemi ve genel çözüm $f(x-vt)+g(x+vt)$ (türetme ve kanıt: karakteristik değişkenler);
   Euler–d'Alembert–D.\,Bernoulli "titreşen tel tartışması" (1747–1760'lar): hangi fonksiyonlar izinli? (fonksiyon kavramının evrimine etkisi; M2'ye gönder);
   gerilmiş telde dalga denkleminin Newton yasasından türetilmesi (küçük açı yaklaşımının sınırları), dalga hızı $\sqrt{T/\mu}$; ilk değer problemi ve
   d'Alembert formülü (tam kanıt); sabit uçta yansıma (görüntü yöntemi), bağlı uç ve serbest uç; ilerleyen sinüs dalgası, $k,\omega,\lambda,T$; çubuktaki boyuna
   dalgalar $\sqrt{Y/\rho}$; yaygın yanlış: "dalga madde taşır".
4. **b04-fourier — Fourier ve Duran Dalgalar.** Joseph Fourier'nin hayatı (Auxerre, Mısır seferi 1798, Grenoble valiliği); ısı üzerine 1807 anısı, Lagrange'ın itirazı,
   1811 ödülü, *Théorie analytique de la chaleur* (1822); duran dalgalar ve telin normal modları (değişkenlere ayırma, tam), harmonikler ve tını;
   Fourier serisi: ortogonallik bağıntıları (kanıt), katsayılar, kare dalga ve testere dişi (tam hesap), Parseval eşitliği (kanıt; Basel problemi $\sum1/n^2=\pi^2/6$
   sonuç olarak), Dirichlet'nin yakınsama teoremi (1829; ifade ve kanıt fikri, tam kanıtın M2/M7'de olduğunu söyle); Gibbs olayı (Wilbraham 1848, Michelson'un
   harmonik analizörü ve Nature mektupları 1898, Gibbs 1899; aşmanın ≈%9 olduğunu hesapla); koparılan tel ve vurulan tel (piyano) — harmonik genlikleri;
   Fourier dönüşümüne geçiş (dalga paketi, $\Delta x\Delta k\gtrsim1$ önizlemesi).
5. **b05-enerji-dagilim — Dalgaların Enerjisi, Sınırlar ve Dağınım.** Teldeki enerji yoğunluğu ve enerji akısı (türetme, korunum denklemi), güç $\frac12\mu v\omega^2A^2$;
   iki telin birleşiminde yansıma ve geçiş katsayıları (sınır koşullarından tam türetme), empedans $Z=\sqrt{T\mu}$, enerji korunumu denetimi; empedans uyumu
   (çeyrek dalga katmanı); dağınım: faz hızı ve grup hızı (Hamilton 1839, Stokes 1876, Rayleigh *Theory of Sound* 1877), iki dalganın toplamından grup hızının türetilmesi,
   derin ve sığ su dalgaları $\omega^2=gk\tanh kh$ (sonuç olarak; limitleri türet), kılcal dalgalar; John Scott Russell'ın "büyük öteleme dalgası"
   (Union Kanalı, Ağustos 1834; 1844 raporu), Korteweg–de Vries (1895), soliton (Zabusky–Kruskal 1965) — şaşırtan; tsunami hızı hesabı.
6. **b06-ses — Ses.** Pisagor ve tel oranları (söylence: demirci örsleri — söylence olduğunu ve fiziksel olarak yanlış olduğunu söyle); Mersenne ve Gassendi ses hızı ölçümleri;
   Newton'un *Principia* (1687, II. Kitap) ses hızı hesabı ve %15'lik açığı; Laplace'ın adyabatik düzeltmesi (1816) $v=\sqrt{\gamma p/\rho}$ (tam türetme: akışkanda ses dalga denklemi);
   basınç ve yer değiştirme dalgaları, faz farkı; şiddet ve desibel, işitme eşiği, ters kare; borular: açık/kapalı (uç düzeltmesi), müzik aletleri; Chladni levhaları (1787),
   Napolyon'un ödülü ve Sophie Germain (1816 ödülü); Helmholtz, *Tonempfindungen* (1863), rezonatörler, tını; Helmholtz rezonatörü frekansı (türetme); kulak ve koklea
   (Békésy, Nobel 1961) kısa; müzikte eşit tampere ($2^{1/12}$) ve Pisagor koması (hesap).
7. **b07-doppler-sok — Doppler Etkisi ve Şok Dalgaları.** Christian Doppler (Prag 1842, çift yıldızların renkleri — yanlış uygulama ama doğru ilke); Buys Ballot'un
   trompetçili tren deneyi (Utrecht, 1845); hareketli kaynak/gözlemci formülleri (tam türetme), genel durum; ışık için Doppler (Fizeau 1848, Huggins 1868 Sirius'un radyal hızı),
   göreli Doppler önizlemesi (F11), kozmolojik kırmızıya kayma ayrımı; radar ve Doppler ultrasonu, yarasaların ekolokasyonu (Griffin 1938–44);
   şok dalgaları: Mach konisi $\sin\theta=v/v_s$ (türetme), Ernst Mach ve Salcher'in mermi fotoğrafları (1886–87); ses duvarı (Yeager, 14 Ekim 1947); Çerenkov ışıması (1934; Tamm–Frank 1937, Nobel 1958), nötrino dedektörleri.
8. **b08-huygens-ilkesi — İki ve Üç Boyutta Dalgalar: Huygens İlkesi.** Huygens, *Traité de la lumière* (1690, 1678'de Akademi'de okundu); dalga cephesi ve ikincil dalgacıklar;
   3B dalga denklemi, düzlem dalgalar, küresel dalgalar $f(r-vt)/r$ (Laplasyenin küresel biçiminden tam türetme), genliğin $1/r$ azalması ve enerji korunumu; Huygens yapısından
   yansıma ve kırılma yasalarının türetilmesi; Huygens ilkesinin "kesin" biçimi: üç boyutta keskin sinyal, iki boyutta kuyruk (Hadamard; 2B'de neden yankısız konuşamadığımız —
   sezgisel açıklama ve 1B/2B/3B Green fonksiyonlarının karşılaştırması); dairesel zar (davul) ve Bessel fonksiyonları (değişkenlere ayırma, mod frekans oranları, tını neden armonik değil);
   Kac'ın "Bir davulun şeklini duyabilir misiniz?" (1966) ve Gordon–Webb–Wolpert (1992) yanıtı — şaşırtan; sismik dalgalar (P ve S) ve Oldham (1906), Lehmann (1936) iç çekirdek.

### Kısım II — Işık ve Geometrik Optik
9. **b09-isik-nedir — Işık Nedir? Hızı ve Doğası.** Antik görme kuramları (Öklid *Optik*, Ptolemaios); İbn el-Heysem, *Kitâb el-Menâzır* (yaklaşık 1011–1021): giren ışık kuramı,
   karanlık oda, deneysel yöntem; Latince çevirisi *De aspectibus* ve Kepler'e etkisi (1604, retina görüntüsü); ışığın hızı: Galileo'nun fenerleri (*Discorsi* 1638), Rømer (1676,
   Io tutulmaları; "22 dakika" — Huygens'in 1690'da hesapladığı değer), Bradley (F1'e gönder, burada yalnızca $c$ sonucu), Fizeau'nun dişli çarkı (1849, hesap),
   Foucault'nun dönen aynası (1850 suda ışık daha yavaş — tanecik kuramına darbe; 1862 değeri), Michelson (1879, 1926), 1983'te metrenin $c$ ile tanımı; Newton–Huygens tartışması,
   *Opticks* (1704) Sorular; ışığın elektromanyetik doğası (F2~Bölüm~18'e gönder, burada yalnızca sonuç).
10. **b10-fermat — Yansıma, Kırılma ve Fermat İlkesi.** Heron'un yansımada en kısa yol kanıtı; İbn Sahl'ın kırılma yasası (984 civarı, *Yakıcı Aynalar ve Mercekler Üzerine*;
    R.~Rashed 1990'da ortaya çıkardı); Harriot (1602, yayımlanmamış), Snell (1621, yayımlanmamış), Descartes (*Dioptrique*, 1637; top benzetmesi ve yanlış hız sonucu);
    Fermat ilkesi (1662) ve kırılma yasasının ondan türetilmesi (tam kanıt, kalkülüsle), Fermat–Descartesçılar tartışması (Clerselier); ilkenin doğru ifadesi "durağan zaman"
    (en uzun yol örneği: eliptik ayna); tam iç yansıma, kritik açı, fiber optik (Colladon 1841 ışık çeşmesi, Kao 1966 ve Nobel 2009); serap (sıcaklıkla değişen indis);
    prizma ve dağınım, en küçük sapma açısı (türetme); gökkuşağı: Theodoric of Freiberg (~1304–1310), Descartes (1637) $42^\circ$ hesabı (tam türetme), ikinci yay ve Alexander'ın karanlık bandı, Newton'un renkleri.
11. **b11-mercekler — Aynalar, Mercekler ve Optik Aletler.** Küresel yüzeyde kırılma (paraksiyel türetme), mercek yapıcı denklemi (kanıt), ince mercek ve ayna denklemleri,
    büyütme, işaret kuralı; ışın aktarım (ABCD) matrisleri ve iki mercek sistemi; sapınçlar: küresel, renk sapıncı (Newton'un yanılgısı ve Dollond'un akromatik merceği 1758; Chester Moor Hall 1733),
    göz (Kepler 1604; Scheiner), uyum, gözlük; büyüteç, mikroskop (Leeuwenhoek'in tek mercekleri, Hooke *Micrographia* 1665), teleskop (Lipperhey patent başvurusu 1608,
    Galileo 1609–10 *Sidereus Nuncius*, Kepler *Dioptrice* 1611, Newton'un yansıtıcısı 1668); açısal büyütme hesapları; Hubble Uzay Teleskobu'nun ayna hatası (1990, 2,2 μm) ve COSTAR (1993) — şaşırtan.

### Kısım III — Dalga Optiği
12. **b12-girisim — Girişim: Young'dan Michelson'a.** Thomas Young (1773–1829), 1801 Bakerian dersi, 1803 deneyi, 1807 *Lectures*; Brougham'ın sert eleştirisi (Edinburgh Review);
    çift yarık (tam türetme, saçak aralığı, yoğunluk $\cos^2$), Lloyd aynası (1834) ve yansımada $\pi$ faz kayması; ince filmler (sabun köpüğü, yağ tabakası; Newton halkaları — Newton'un
    "kolay geçiş nöbetleri" açıklaması), yansıtmayı önleyici kaplama; koherens: zamansal ve uzaysal (kısa, nicel ölçüt); Michelson interferometresi (1881), Michelson–Morley (1887,
    sonuç ve önem; ayrıntı F11), Fabry–Pérot (1899) ve çoklu girişim (Airy fonksiyonu, tam türetme), LIGO (14 Eylül 2015 GW150914) ve $10^{-19}$\,m ölçeği — şaşırtan;
    Young'ın Rosetta Taşı çalışmaları kısa.
13. **b13-kirinim — Kırınım.** Grimaldi (*De lumine*, 1665, "diffractio"); Fresnel'in hayatı (köprü mühendisi), 1818 Akademi yarışması, Poisson'un itirazı ve Arago'nun beneği
    (Delisle ve Maraldi daha önce görmüştü); Fresnel bölgeleri ve bölge levhası; tek yarık Fraunhofer kırınımı (fazör yöntemi ve integralle tam türetme), çoklu yarık ve kırınım ağı,
    ağın çözme gücü $R=mN$ (kanıt); Fraunhofer'in ağları ve Güneş tayfındaki çizgiler (1814–1821); dairesel açıklık (Airy 1835; $1{,}22\lambda/D$ — Bessel sonucu olarak),
    Rayleigh ölçütü (1879), göz ve teleskopların ayırma gücü; X-ışını kırınımı: Laue (1912, Friedrich ve Knipping), Bragg yasası (1913; türetme), Bragg baba-oğul Nobel 1915;
    DNA'nın Fotoğraf 51'i (Franklin ve Gosling, 1952) — dikkatli ve belgeli anlat; Babinet ilkesi (kanıt).
14. **b14-polarizasyon — Polarizasyon.** Bartholin ve İzlanda spatı (1669), Huygens'in açıklaması ve çözemediği bulmaca; Newton'un "ışının kenarları"; Malus (1808, Lüksemburg Sarayı
    penceresinden yansıyan ışık), Malus yasası (kanıt); Brewster (1815) açısı (türetme); Young ve Fresnel: enine dalga (1817–1821), Fresnel–Arago yasaları; Fresnel denklemleri
    (sınır koşullarından tam türetme; F2'ye gönder), yansıtıcılık grafikleri; doğrusal, dairesel, eliptik polarizasyon; Jones vektörleri ve matrisleri (Jones 1941), çeyrek ve yarım dalga
    levhası; çift kırılma; üç polarizör paradoksu — şaşırtan; optik etkinlik: Arago (1811), Biot, Pasteur'ün tartarik asit kristalleri (1848) ve kiralite; gökyüzünün
    polarizasyonu ve Rayleigh saçılması (1871; $\lambda^{-4}$, gökyüzü neden mavi, gün batımı neden kırmızı); arıların polarizasyon pusulası (von Frisch, Nobel 1973);
    Viking "güneş taşı" (yalnızca kuşkulu bir öneri olarak, 2011 deneysel çalışmaları); LCD ekran.
15. **b15-optigin-sinirlari — Optiğin Sınırları: Fourier Optiği, Holografi ve Lazer.** Abbe (Zeiss, 1873) kırınım sınırı $d=\lambda/(2n\sin\alpha)$ ve görüntü oluşumu kuramı
    (mercek bir Fourier dönüştürücüsüdür — türetme), Abbe–Porter deneyleri (1906) ve uzaysal süzgeç; Zernike'nin faz kontrast mikroskobu (1930'lar, Nobel 1953) ve Zeiss'in başlangıçtaki
    ilgisizliği; Gabor ve holografi (1947–48, Nobel 1971; holografinin ilkesi, kayıt ve geri çatma tam türetme); uyarılmış salım (Einstein 1917), maser (Townes 1954),
    lazer (Maiman, 16 Mayıs 1960), Gauss demeti ve kırınım; kırınım sınırını aşmak: STED (Hell), PALM/STORM (Betzig, Moerner) — Nobel Kimya 2014; uyarlanabilir optik;
    süperlensler ve negatif kırılma (Veselago 1967, Pendry 2000) kısa.
16. **b16-dalga-mi-parcacik-mi — Dalga mı, Parçacık mı? Optikten Kuantuma.** Newton'un tanecikleri ve Fresnel'in zaferi (1820'ler) özet; 19. yy sonu: ışık = EM dalga
    (F2'ye gönder); kara cisim ve Planck (1900), fotoelektrik ve Einstein (1905; Millikan 1914–16 doğrulaması ve kuşkusu) — ayrıntı F4; G.\,I.~Taylor'ın zayıf ışık deneyi (1909);
    tek foton girişimi (Grangier–Roger–Aspect 1986); elektron girişimi (Davisson–Germer 1927, Thomson 1927; Jönsson 1961 çift yarık; Tonomura ve ark. 1989 tek tek elektron);
    büyük moleküller (C$_{60}$, Arndt ve Zeilinger 1999); Wheeler'ın gecikmeli seçim düşünce deneyi (1978) ve deneyleri (Jacques ve ark. 2007); Fermat ilkesinden Feynman'ın
    yol toplamına (*QED*, 1985): yansımanın "her yerden" geldiği (kırınım ağıyla deney); Physics World okur anketi (2002): "en güzel deney" çift yarıklı elektron girişimi — felsefe;
    Kitabın kapanışı: dalga kavramının fiziği nasıl birleştirdiği, F4'e köprü.

## Ekler (ana oturum ya da ayrı yazar)
A. Matematik özeti (kompleks sayılar, trigonometrik özdeşlikler, Fourier serisi ve dönüşümü, Laplasyen koordinat biçimleri, Bessel fonksiyonları sıfırları).
B. Sabitler ve tablolar (ses hızları, kırılma indisleri, görünür tayf).
C. Kronoloji. D. Kim kimdir. E. Seçilmiş yanıtlar. Kaynakça.
