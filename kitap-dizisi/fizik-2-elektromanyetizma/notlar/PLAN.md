# F2 — Fizik II: Elektrik ve Manyetizma — Alanın Hikâyesi (yazım planı)

Bu dosya kitabın ayrıntılı planıdır. Her bölüm ayrı bir dosyadır (`bolumler/bNN-ad.tex`).
Kitap `kitap.tex` ile derlenir; Kısım 0 ortak `../ortak/model-kurma.tex`'tir (bölüm 0).

## Ortak kurallar (her yazar için)

- Biçim, ton ve kutular: `../STIL.md` ve F1 bölümleri (ör. `../fizik-1-mekanik/bolumler/b12-kutlecekim.tex`) **birebir** örnek alınır.
- Ortamlar ve makrolar: `../ortak/onsoz.tex` (hikaye, etki, felsefe, sasirtan, modelnotu, derinlik, yasakutusu, ornek, ozet,
  tanim, teorem, onerme, sonuc, lemma, kanit, `\alistirmalar` + `alist`, `\zor`, `\uv`, `\dd`, `\diff`, `\pdiff`, `\eng`)
  ve F2'ye özgü `f2-makrolar.tex` (`\vE \vB \vD \vH \vM \vP \vJ \vA \vS \vm \vdA \vdl \emf \eps \grad \diver \curl \lap \kc`; circuitikz yüklü).
  `\div` KULLANMA (bölme işaretidir); diverjans için `\diver`.
- Gösterim: SI birimleri. $k=1/(4\pi\varepsilon_0)$. Yük $q,Q$; yoğunluklar $\lambda,\sigma,\rho$; potansiyel $V$; potansiyel enerji $U$;
  emk $\emf$; akım $I$, akım yoğunluğu $\vJ$; manyetik akı $\Phi_B$; vektörler `\vec{}` ile; birim vektör `\uv{r}`.
  Ondalık ayırıcı virgül: `$9{,}81$`. Birimler `\,` ile: `$3\times10^8$\,m/s`.
- Etiketler bölüm önekiyle: `\label{bNN:...}` (ör. `b05:teklik`). Başka bölümlere `\ref` VERME; "Bölüm~7", "Kısım~0", "F1~Bölüm~12",
  "F3", "F11" gibi düz metinle gönder. Bölüm numaraları aşağıdaki tablodaki gibidir.
- Her bölüm: `\chapter{...}` + `\label{bNN:ch}`, epigraf (kısa, kaynağı belli; çeviri), `hikaye` kutusu, bölümler (`\section`),
  tanım/yasa/teorem + **eksiksiz kanıt**, en az 4 çözümlü örnek, en az birer `etki`, `felsefe`, `sasirtan`, `modelnotu` kutusu
  (iki-üç tane olabilir), 2–4 TikZ/pgfplots/circuitikz şekli, `ozet`, `\alistirmalar` ile 10–14 alıştırma (zorluk sırasıyla, son 2–3'ü `\zor`).
- Uzunluk: test derlemesinde bölüm başına **en az 10, hedef 11–13 sayfa** (≈26–32 KB .tex). Sayfa şişirmek için boşluk ekleme.
- Tarih/sayı/atıf: yalnızca emin olunanlar. Kuşkulu olanı web aramasıyla doğrula; doğrulanamayan anekdotu "anlatılır/söylenceye göre"
  diye işaretle ya da yazma. Alıntılar kısa, Türkçeye çevrilmiş, kaynağıyla (eser + yıl).
- Terimin ilk geçtiği yerde İngilizcesi: *akı (flux)* biçiminde `\eng{flux}` ile.
- Türkçe: kısa ve açık cümleler, sıcak anlatım; "kolayca gösterilir" yok; atlanan adım varsa nedeni söylenir.

## Bölümler ve hikâye paylaşımı (aynı hikâyeyi iki bölüm baştan anlatmasın)

### Kısım I — Yük ve Alan
1. **b01-yuk — Kehribardan Şişeye: Elektrik Yükü.** Thales ve kehribar (kaynak sorunu: Aristoteles/Diogenes Laertios aktarımı);
   Gilbert, *De Magnete* (1600), "electricus", versorium; Guericke'nin kükürt küresi; Stephen Gray (1729) iletim, Charterhouse çocuğu deneyi;
   du Fay (1733) iki tür elektrik (camsı/reçinemsi); Leyden şişesi (Kleist 1745, Musschenbroek 1746), Nollet'nin keşişleri;
   Franklin: tek akışkan, artı/eksi, yükün korunumu, uçurtma (anlatı ve kuşkular), paratoner; yük korunumu yasası; yükün kuantlanması
   ve Millikan yağ damlası (1909–1913) ile Ehrenhaft tartışması ve Millikan'ın defterleri (Holton 1978); iletken/yalıtkan,
   indüksiyonla yükleme, elektroskop, sürtünmeyle elektriklenme (triboelektrik dizi); kuarkların kesirli yükü (ileri bakış).
   Matematik: yük korunumu ve kuantlanma; basit kuvvet dengesi (Millikan, alan Bölüm 3'e gönderme).
2. **b02-coulomb — Coulomb Yasası.** Priestley (1767) içi boş iletken → ters kare çıkarımı (Newton'un kabuk teoremine benzetme);
   Robison (1769); Cavendish'in yayımlanmamış sıfır deneyi (1773, Maxwell 1879'da yayımladı); Coulomb'un burulma terazisi (1785, üç anı),
   burulma yasası; vektör biçim, süperpozisyon; noktasal yük sistemleri; kütleçekimiyle karşılaştırma ($10^{36}$); ters kare yasasının
   sınanması (Plimpton–Lawton 1936, Williams–Faller–Hill 1971) ve foton kütlesi; birimler: coulomb, 2019 SI tanımı ($e$ tam),
   $\varepsilon_0$'ın artık ölçülen bir sabit oluşu; elektrik kuvvetinin gündelik hayatta neden görünmediği (nötrlük).
3. **b03-alan — Elektrik Alanı.** Uzaktan etki sorunu → Faraday'ın kuvvet çizgileri (yalnızca kavram; Faraday'ın hayat hikâyesi Bölüm 13'te);
   alan tanımı; nokta yük, dipol alanı (uzak alan açılımı kanıtlı), sürekli dağılımlar: çubuk, halka, disk, sonsuz düzlem (integralleri tam);
   alan çizgileri kuralları; alanda yük hareketi (katot ışını tüpü, mürekkep püskürtme); dipolün torku ve enerjisi, düzgün olmayan alanda net kuvvet;
   alan gerçek mi yoksa hesap aracı mı? (felsefe; Bölüm 19'a gönderme).
4. **b04-gauss — Gauss Yasası.** Gauss (1813 çekim için; 1839–40 *Allgemeine Lehrsätze*); akı; katı açı; Coulomb'dan Gauss yasasının kanıtı;
   diverjans teoremi (küçük küplerle kanıt) ve diferansiyel biçim $\diver\vE=\rho/\varepsilon_0$; simetri uygulamaları (küre, silindir, düzlem, kabuk);
   iletkenler: içte $\vE=0$, yük yüzeyde, yüzeyde $\sigma/\varepsilon_0$; Faraday'ın kafesi (1836) ve buz kovası deneyi (1843);
   yüzey yükünde alan süreksizliği; yüzeydeki basınç.

### Kısım II — Potansiyel ve Enerji
5. **b05-potansiyel — Elektrik Potansiyeli.** Lagrange (1773) ve Laplace'ın çekim potansiyeli, Green'in "potansiyel fonksiyonu" adı (adı burada kısaca;
   Green'in hikâyesi Bölüm 6'da); Volta'nın "gerilim"i; korunumlu alan: yoldan bağımsızlık ⇔ $\curl\vE=0$ (Stokes ile, kanıt);
   $V$ tanımı, $\vE=-\grad V$; nokta yük, dipol, halka, disk, küre, sonsuz çizgi potansiyelleri; eşpotansiyel yüzeyler;
   yük sistemlerinin enerjisi ($\frac12\sum q_iV_i$, $\frac{\varepsilon_0}{2}\int E^2$); elektron-volt; sivri uçlar ve korona (paratoner fiziği);
   klasik elektron yarıçapı ve öz-enerji sonsuzluğu (felsefe).
6. **b06-potansiyel-kurami — Poisson, Laplace ve Green.** Poisson (1813) ve Laplace denklemleri; harmonik fonksiyonlar; ortalama değer özelliği (kanıt);
   maksimum ilkesi; Earnshaw teoremi (1842, kanıt) ve manyetik kaldırma/Paul tuzağı istisnaları; teklik teoremleri (iki tane, tam kanıt);
   Green özdeşlikleri; George Green (Nottingham'lı değirmenci, 1828 *Essay*, 51 abone; Kelvin'in 1845'te yeniden bulması); görüntü yöntemi
   (Kelvin 1848): düzlem, topraklı küre (tam türetme), indüklenen yük; değişkenlere ayırma: dikdörtgen kutu (Fourier serisi) ve
   küresel koordinatlarda Legendre polinomları, düzgün alandaki iletken küre; sayısal çözüm: gevşetme yöntemi (Jacobi).
7. **b07-kondansator — Kondansatörler ve Elektrostatik Enerji.** Leyden şişesinin fiziği; Franklin'in parçalanmış şişe deneyi; sığa tanımı;
   paralel levha, küresel, silindirik sığa; seri/paralel (kanıtlı); enerji $\frac12CV^2$ ve enerji yoğunluğu $\frac{\varepsilon_0}{2}E^2$ (genel kanıt);
   levhalar arası kuvvet (iki yoldan; çarpan 1/2 tuzağı); Volta'nın kondansatörü/elektroforu; süperkapasitörler; kalp defibrilatörü (sayılarla);
   kondansatör ve dokunmatik ekran.
8. **b08-dielektrik — Yalıtkanlar ve Dielektrikler.** Faraday'ın "özgül indüktif kapasite"si (1837); kutuplanma: elektronik, yönelim; $\vP$;
   bağlı yükler $\sigma_b=\vP\cdot\uv n$, $\rho_b=-\diver\vP$ (kanıt); $\vD$ ve ortamda Gauss yasası; doğrusal dielektrikler, $\chi_e$, $\varepsilon_r$;
   sınır koşulları; dielektrik doldurulmuş kondansatör; kondansatöre çekilen dielektrik levha (kuvvet); Clausius–Mossotti (Mossotti 1850, Clausius 1879)
   türetmesi; Debye'nin kalıcı dipolleri (1912) ve suyun yüksek $\varepsilon_r$'si; dielektrik delinme, yıldırım; piezoelektrik (Curie kardeşler 1880).

### Kısım III — Akım
9. **b09-akim — Elektrik Akımı ve Ohm Yasası.** Galvani (1791) "hayvansal elektrik" ve Volta ile tartışma; Volta'nın pili (1800, Banks'e mektup);
   Davy ve elektroliz; akım, akım yoğunluğu, süreklilik denklemi (kanıt); sürüklenme hızı (sayısal; neden ışık hızıyla yanmıyor?);
   Ohm (1827, *Die galvanische Kette*, kötü karşılanması; Fourier ısı iletimi benzetmesi); $\vJ=\sigma\vE$; direnç; Drude modeli (1900) ile
   Ohm yasasının türetilmesi ve başarısızlıkları (Sommerfeld'e gönderme, F13); Wiedemann–Franz; sıcaklık bağımlılığı; Joule ısınması (1841) $P=I^2R$;
   süperiletkenlik (Kamerlingh Onnes 1911) kısa.
10. **b10-dc-devre — Doğru Akım Devreleri.** emk ve iç direnç; Kirchhoff yasaları (1845, öğrenciyken) ve korunum yasalarından türetilmesi;
    seri/paralel; Wheatstone köprüsü (Christie 1833, Wheatstone 1843); ölçü aletleri (galvanometre, ampermetre, voltmetre, şant);
    en büyük güç aktarımı (kanıt); süperpozisyon ve Thévenin teoremi (Helmholtz 1853, Thévenin 1883; kanıt); RC devresi (diferansiyel denklem tam çözüm,
    enerji dengesi: kaynağın verdiği enerjinin yarısı ısıya); sonsuz direnç merdiveni; telgraf ve Kelvin'in kablo denklemi (1855, transatlantik kablo 1858/1866).

### Kısım IV — Manyetizma
11. **b11-manyetik-alan — Manyetik Alan ve Lorentz Kuvveti.** Mıknatıs taşı, Çin pusulası, Petrus Peregrinus (*Epistola de magnete*, 1269);
    Gilbert'in terrella'sı (kısa); Ørsted (1820; dersteki keşif anlatısı ve Ørsted'in kendi anlatımı); Lorentz kuvveti (Heaviside 1889, Lorentz 1895);
    manyetik kuvvet iş yapmaz (kanıt); siklotron hareketi, helis, manyetik şişe, Van Allen kuşakları, auroralar; siklotron (Lawrence 1931);
    J.\,J. Thomson ve $e/m$ (1897, tam hesap); kütle spektrometresi (izotoplar); Hall etkisi (1879) ve yük taşıyıcının işareti;
    akım taşıyan tele kuvvet; akım halkasına tork, manyetik dipol momenti $\vm=I\vec a$; elektrik motoru.
12. **b12-biot-savart — Akımların Manyetik Alanı: Biot–Savart ve Ampère.** Ørsted haberi sonrası Paris'te haftalar (Arago, Ampère, Biot–Savart Ekim 1820);
    Biot–Savart yasası; düz tel (sonlu ve sonsuz), halka ekseni, solenoid; iki paralel tel arasındaki kuvvet ve amperin tanımı (1948 tanımı ve 2019 SI);
    Ampère'in 1826 *Mémoire*'ı ve Maxwell'in "elektriğin Newton'u" sözü; Ampère devre yasası (Biot–Savart'tan kanıt, diferansiyel biçim $\curl\vB=\mu_0\vJ$);
    $\diver\vB=0$ (kanıt); toroid, sonsuz akım tabakası; vektör potansiyel $\vA$; uzak alan: manyetik dipol alanı; Helmholtz bobini; Dünya'nın manyetik alanı
    (kısa; jeodinamo F7/F19'a).
13. **b13-faraday — Faraday'ın İndüksiyon Yasası.** Faraday'ın hayatı (ciltçi çırak, Davy'nin dersleri, Kraliyet Enstitüsü), 1821 elektromanyetik dönme,
    29 Ağustos 1831 halka deneyi, Ekim 1831 mıknatıs-bobin ve disk üreteci; Joseph Henry'nin bağımsız keşfi; Lenz kuralı (1834); Faraday yasası;
    hareketsel emk (Lorentz kuvvetinden türetme) ve akı kuralının iki kaynağı; Faraday diski ve akı kuralının istisnaları (Feynman'ın uyarısı);
    $\curl\vE=-\partial\vB/\partial t$; indüklenmiş elektrik alanı (betatron, Kerst 1940); girdap akımları, manyetik fren; jeneratör ve dinamo
    (Siemens 1866 öz-uyarım); "Bu ne işe yarar?" anekdotları (Gladstone/vergi hikâyesi belgesizdir — öyle işaretle).
14. **b14-induktans — İndüktans, Manyetik Enerji ve Salınımlar.** Henry'nin öz-indüksiyonu (1832); öz ve karşılıklı indüktans, Neumann formülü (1845),
    karşılıklılık (kanıt); solenoid ve toroid indüktansı; RL devresi (tam çözüm); manyetik enerji $\frac12LI^2$ ve yoğunluk $B^2/2\mu_0$ (genel kanıt);
    LC salınımı (Kelvin 1853 kuramı, Feddersen'in 1858–59 dönen ayna gözlemi); RLC sönümlü salınım (üç durum, tam çözüm), mekanik benzetme tablosu
    (F1~Bölüm~13 ile); kıvılcım vericileri ve Hertz'e köprü (Bölüm 18).
15. **b15-ac — Alternatif Akım.** "Akımlar savaşı": Edison, Tesla, Westinghouse; 1893 Chicago Dünya Fuarı, Niagara (1895–96); transformatörün
    tarihi (Gaulard–Gibbs, Stanley 1886, Ganz fabrikası ZBD 1885); kompleks sayılar ve fazörler (Steinmetz 1893); empedans; RLC rezonansı, kalite faktörü;
    ortalama güç, etkin (rms) değer, güç faktörü; ideal transformatör (kanıt); yüksek gerilimle iletim (kayıp hesabı); filtreler; üç faz (kısa).
16. **b16-madde-manyetizma — Maddede Manyetizma.** Ampère'in moleküler akımları; mıknatıslanma $\vM$, bağlı akımlar $\vJ_b=\curl\vM$, $\vec K_b=\vM\times\uv n$
    (kanıt); $\vH$ ve ortamda Ampère yasası; $\chi_m$, $\mu$; diyamanyetizma (Faraday 1845, uçan kurbağa — Geim, 1997 deneyi ve 2000 Ig Nobel);
    paramanyetizma ve Curie yasası (1895), Langevin (1905) türetmesi; ferromanyetizma, Weiss ortalama alanı ve domenler (1907), Curie sıcaklığı;
    histerezis (Ewing); Bohr–van Leeuwen teoremi (Bohr 1911, van Leeuwen 1919; kanıt taslağı): klasik fizik manyetizmayı açıklayamaz;
    Einstein–de Haas (1915) ve spin; sınır koşulları; kalıcı mıknatıslar; manyetik kayıt.

### Kısım V — Maxwell'in Sentezi
17. **b17-maxwell — Maxwell Denklemleri.** Maxwell'in hayatı (Edinburgh, "Dafty", Cambridge, Aberdeen, King's College; Satürn halkaları, renk fotoğrafı);
    1855–56 "On Faraday's Lines of Force", 1861–62 "On Physical Lines of Force" (girdap-çark modeli, yerdeğiştirme akımı), 1865 "A Dynamical Theory",
    1873 *Treatise*; Ampère yasasındaki tutarsızlık (süreklilik denklemiyle çelişki; şarj olan kondansatör) ve yerdeğiştirme akımı türetmesi;
    dört denklem integral ve diferansiyel biçimde (yasakutusu); denklemlerden yük korunumu (kanıt); Heaviside ve "Maxwellciler" (FitzGerald, Lodge, Hertz)
    — denklemlerin bugünkü dört-vektör-denklem biçimi Heaviside'ındır (1884–85); potansiyeller ve ayar serbestliği (Lorenz 1867, Coulomb ayarı);
    sınır koşulları özeti; ortamlarda Maxwell denklemleri.
18. **b18-dalgalar — Elektromanyetik Dalgalar ve Işık.** Weber–Kohlrausch (1856) ölçümü ve $c$ ile çakışma; Maxwell'in 1862 "ışık ... aynı ortamın enine
    dalgalarıdır" sonucu; dalga denkleminin türetilmesi; düzlem dalgalar, $\vE\perp\vB\perp\vec k$, $E=cB$ (kanıt); enerji ve Poynting teoremi (1884, tam kanıt);
    yoğunluk, ışınım basıncı (Lebedev 1900, Nichols–Hull 1901–03), güneş yelkenleri (IKAROS 2010); alan momentumu; Hertz'in deneyleri (1886–88) ve
    "bunun bir faydası yok" sözü (kaynağını belirt ya da anlatılır de); Marconi (1901 Atlantik) ve radyo; elektromanyetik tayf; ivmeli yükün ışıması
    (Larmor formülü 1897, boyut analizi + Purcell'in kıvrılmış çizgi argümanı) ve klasik atomun çöküşü (F4'e köprü); gökyüzü neden mavi (kısa).
19. **b19-gorelilik-koprusu — Alanın Gerçekliği: Eterden Göreliliğe.** Eter modelleri; Michelson–Morley (1887); Lorentz–FitzGerald büzülmesi;
    Einstein 1905 makalesinin girişi: mıknatıs ve iletken problemi; manyetizma elektriğin göreli bir etkisidir (Purcell türetmesi: akım taşıyan tel ve
    hareketli yük, uzunluk büzülmesiyle, tam hesap); alanların dönüşümü (sonuçlar, F11'e gönderme); alanların momentumu ve Feynman'ın disk paradoksu;
    ayar değişmezliği; Aharonov–Bohm etkisi (1959; Ehrenberg–Siday 1949; Tonomura 1986); manyetik tek kutuplar: Dirac (1931) yük kuantlanması,
    Cabrera'nın 1982 "Sevgililer Günü" olayı; birim sistemleri (SI ve Gauss) üzerine not; ileri bakış: kuantum elektrodinamiği, foton (F16).

### Ekler (bölüm yazarları değil, editör)
A Vektör analizi özeti (gradyan, diverjans, rotasyonel, teoremler, koordinatlar, özdeşlikler) · B Sabitler ve birimler (SI, Gauss) ·
C Kronoloji · D Kim kimdir? · E Seçilmiş yanıtlar · Kaynakça.

## Her yazarın teslim edeceği yan dosyalar

- `bolumler/yanit-bNN.tex`: `\subsection*{Bölüm N}` + `\begin{itemize}[leftmargin=1.6em] \item[N.k] ... \end{itemize}`; en az 5 alıştırmanın yanıtı;
  sayısal yanıtlar Python ile hesaplanarak doğrulanmış olmalı.
- `notlar/bNN.md`: (1) kaynakça girdileri, F1 kaynakça biçiminde LaTeX `\item` satırları, üç başlık altında: Birincil kaynaklar / Ders kitapları /
  Bilim tarihi; (2) kronoloji satırları (`yıl — olay`); (3) kim kimdir satırları (`Ad Soyad (doğum–ölüm): bir cümle`).
