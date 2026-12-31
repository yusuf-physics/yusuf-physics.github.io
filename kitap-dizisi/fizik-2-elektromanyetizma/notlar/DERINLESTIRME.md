# F2 derinleştirme planı (31 Aralık 2026)

**Neden:** 20 Aralık'ta yayımlanan ilk sürüm (338 s.) doğru ve iyi kurulmuştur ama bölümlerin çoğu F3/M1 çıtasının altındadır.
`araclar/olc.py` (31 Aralık): bölüm başına ortalama 47,7 KB (F3: 70 KB), toplam 98 çözümlü örnek (F3: 111), 51 şekil, 152 kanıt,
251 alıştırma; çıtayı geçen bölüm **3/19** (b03, b04, b11) ve bunlardan yalnızca b03 test derlemesinde ≥18 sayfadır.
Kullanıcı (22 Aralık): "Kaliteyi düşürdüysen kalite düşmüş kitapları tekrar ele al."

**Hedef:** Her bölüm `araclar/olc.py` çıtasını geçecek (≥55 KB, ≥6 örnek, ≥2 şekil (fizikte hedef 3), ≥6 kanıt, ≥12 alıştırma,
≥4 kutu) ve test derlemesinde **en az 18 sayfa** olacak (token tasarrufu: ≈60–70 KB, 18–20 s.; şişirme yok). Mevcut metin doğrudur;
silinmez, genişletilir. Her bölümde en az 4 tarih/sayı/anekdot web aramasıyla doğrulanır ve `notlar/bNN.md` sonuna
`## Doğrulananlar` başlığıyla (iddia — kaynak URL) yazılır (ilk sürümün notlarında hiç doğrulama bölümü yok; b03 dahil hepsine
gerekir). Kitap toplamı ≈420+ s. çıkmalı.

**Hazırlık:** F2 zaten F4 düzenindedir: kronoloji ve kim kimdir `bolumler/ek-kronoloji-kim.tex`'te, yanıtlar
`bolumler/yanit-b01.tex` … `yanit-b19.tex`'te, `test-bolum.tex` var. Derleme: `bash araclar/derle.sh fizik-2-elektromanyetizma N`.
F2 bölümleri birbirine sabit numarayla neredeyse hiç gönderme yapmaz (yalnızca bir ``Alıştırma~5.6''); `python3
araclar/numara_denetle.py fizik-2-elektromanyetizma` 31 Aralık'ta ``sorunlu: 0'' verdi — her bölümden sonra yeniden çalıştır.
İlk sürümün `notlar/bNN.md` dosyalarında `## Kaynakça` / `## Kronoloji` / `## Kim kimdir` bölümleri zaten var (eklere girmiş
durumdalar); yazarlar yeni satırları ayrı başlıklar altına ekler: `## Kaynakça (derinleştirme)` (alt başlıklar `*Birincil
kaynaklar*`, `*Ders kitapları*`, `*Bilim tarihi*`), `## Ek kronoloji (derinleştirme)`, `## Ek kim kimdir`, `## Doğrulananlar`.

**Yöntem:** Bölüm bölüm, tek bölümlük yazar alt ajanıyla (`notlar/DERINLESTIRME-YONERGESI.md`, az token kipi), aynı anda en çok bir
ajan. Her bölümden sonra: `python3 araclar/olc.py fizik-2-elektromanyetizma`, test derlemesi, numara denetimi, DURUM.md'deki tablo,
commit, push. Bütün bölümler bitince: `python3 araclar/ekleri_birlestir.py fizik-2-elektromanyetizma` (önce `--yaz`'sız bakıp
eski `### ...` alt başlıklı notların yinelenmediğini denetle, sonra `--yaz`), bütün kitabın derlenmesi, `pdfinfo`, PDF'nin ve TR/EN
yazılarının (sayfa ve kanıt sayıları) güncellenip main'e yeniden yayımlanması, SERI-PLANI'nda ✅.

**Komşu kitaplar (yineleme yapma, gerekirse ``F3~Bölüm~k'' diye gönder):** Kısım 0 (`ortak/model-kurma.tex`). F1: b12 kütleçekimi
(Newton kabuk teoremi orada kanıtlı olabilir), b13 salınımlar (sönümlü/zorlanmış salınıcı). F3: b01 kompleks sayılar ve fazör
fikri, b05 dalga enerjisi ve empedans, b09 ışığın hızı (Fizeau, Foucault, Rømer), b12 girişim (Michelson interferometresi), b14
polarizasyon. F4: b01–b03 özel görelilik (Lorentz dönüşümü, uzay-zaman, $E=mc^2$), b04 elektron (Thomson, Millikan), b05 kara
cisim. M3: Gauss, Stokes, Green teoremlerinin matematiksel kanıtları (F2 b04–b06 fiziksel düzeyde kanıtlar). İleride F5
(Legendre, Green fonksiyonları) ve F7 (sınır değer problemleri, çok kutuplar, dalga kılavuzları, ışınım) bu konuları
derinleştirecek; F2 giriş düzeyinde ama eksiksiz kanıtla kalır.

## Bölüm bölüm ekler (öneri; daha iyisi varsa uygulanabilir)
Ölçüm (31 Aralık, ilk sürüm): KB / kanıt / örnek / şekil / alıştırma / kutu; test sayfası.

- **b01 Kehribardan şişeye** (64,5 / 1 / 6 / 3 / 13 / 9; 17 s.): tarih ağırlıklı ama **5+ kanıt/türetim** eklenmeli:
  Millikan yağ damlası — Stokes sürüklenmesiyle damla yarıçapı ve yük formülü $q=\dots$ (türetim, kanıt), Cunningham düzeltmesi;
  ölçülen yüklerin en büyük ortak bölen yöntemiyle $e$ kestirimi (örnek + şekil: yük değerlerinin $e$'nin katlarına yığılması,
  Millikan 1913 verisinin temsilî değerleriyle, kaynakla); yapraklı elektroskobun denge açısı (kanıt); iki özdeş iletken
  kürenin dokununca yükü eşit paylaşması (simetri + teklik, kanıt); Kelvin su damlatıcısının (1867) pozitif geri beslemesi ve
  üstel büyümesi (kanıt); indüksiyonla yükleme adımlarının yük korunumuyla denetimi. +1–2 sayfa. F4~b04'teki Millikan
  anlatımını yineleme, yalnızca yöntemin matematiğini ver.
- **b02 Ters karenin peşinde** (65,8 / 4 / 7 / 3 / 14 / 7; 18 s.): yalnızca **+2 kanıt** ve doğrulama: burulma sabiti
  $\kappa=\pi G r^4/(2L)$ türetimi (kanıt) ve Coulomb terazisinin duyarlılığı; ters-kare sapmasında ($1/r^{2+\delta}$) yüklü
  kabuk içindeki potansiyel farkının $\delta$'ya birinci mertebede hesabı (Maxwell 1873 / Cavendish 1773 sıfır deneyinin kuramı,
  kanıt); Plimpton–Lawton 1936 ve Williams–Faller–Hill 1971 sınırları (sayılar doğrulanarak). ≈+4–6 KB.
- **b03 Elektrik alanı** (70,0 / 8 / 7 / 4 / 14 / 7; 20 s.): çıtayı geçiyor. **Yalnızca doğrulama** (en az 4 iddia: Faraday'ın
  ``kuvvet çizgileri'' 1830'lar–1852, Maxwell'in alan kavramına bakışı, sayısal değerler) ve bulunursa küçük düzeltmeler; yeni
  metin gerekmez (isteğe bağlı 1 örnek).
- **b04 Gauss** (58,5 / 11 / 6 / 3 / 13 / 5; 17 s.): +1–2 sayfa: 1–2 örnek (içinde küresel boşluk olan düzgün yüklü kürede
  boşluktaki alanın sabitliği — kanıt; $\rho\propto r$ yoğunluklu küre; kalın kabuk), pgfplots şekli: düzgün yüklü küre ve
  kabuğun $E(r)$ grafiği; tarih: Lagrange 1762, Gauss 1813/1840, Ostrogradski 1826/1831, Green 1828 (diverjans teoreminin
  önceliği; doğrulanarak), Faraday buz kovası 1843.
- **b05 Elektrik potansiyeli** (56,8 / 11 / 4 / 4 / 13 / 6; 17 s.): **+2 örnek**, +1–2 sayfa: yüklü halka ve disk ekseninde
  potansiyel ve alan (örnek), tel ile bağlanan iki iletken kürede $\sigma\propto1/R$ (sivri ucun kanıtı), Van de Graaff
  (1929–31) gerilim sınırı ve havanın $3\,$MV/m delinme alanı (örnek), dipol eşpotansiyelleri (şekil, varsa yinelenmez).
- **b06 Potansiyel kuramı** (40,6 / 10 / 5 / 2 / 13 / 5; 12 s.): **en büyük eksiklerden**: +18–22 KB, +6 sayfa, +1–2 örnek,
  +1–2 şekil. Topraklı iletken küre ve noktasal yük için görüntü (Kelvin 1845–48; kanıt, kuvvet, indüklenen yük); küresel
  koordinatlarda eksenel simetrik Laplace çözümü ve Legendre polinomları (Rodrigues, dikgenlik kanıtı ya da üreteç fonksiyonu
  $1/|\vec r-\vec r'|=\sum r_<^\ell/r_>^{\ell+1}P_\ell(\cos\gamma)$); düzgün alanda iletken küre (kanıt, yüzey yükü
  $3\varepsilon_0E_0\cos\theta$); çok kutup açılımı (monopol, dipol, dört kutup; örnek: CO$_2$ ya da çekirdeğin dört kutup
  momenti); Paul tuzağı (1989 Nobel) eğer yoksa kısa; şekiller: küre görüntüsü, düzgün alanda iletken kürenin alan çizgileri,
  Legendre polinomları, gevşetme yönteminin yakınsaması (python ile hesaplanmış gerçek veri).
- **b07 Kondansatörler** (45,6 / 5 / 8 / 3 / 13 / 5; 14 s.): +12–15 KB, +4 sayfa, +1–2 kanıt. Enerji yoğunluğunun genel kanıtı
  ($\frac12\int\rho V\,\dd\tau=\frac{\varepsilon_0}2\int E^2\dd\tau$; varsa genişlet); sığa katsayıları matrisi ve simetrisi
  (Green karşılıklılığı, kanıt); iki kondansatör paradoksu (enerjinin yarısı nereye gider? direnç ve ışınım; kanıt + devre
  şekli); Kelvin'in mutlak elektrometresi (kuvvetle gerilim ölçmek; örnek); kenar etkisi (Kirchhoff 1877) kısa; Leyden
  şişesinin sığası ve enerjisi (gerçek boyutlarla örnek); şekil: kenar alanı ya da enerji yoğunluğu.
- **b08 Dielektrikler** (36,4 / 7 / 4 / 2 / 13 / 5; 11 s.): **en büyük eksiklerden**: +20–25 KB, +7 sayfa, +2 örnek, +1 şekil.
  Sınır koşulları ($D_\perp$, $E_\parallel$; kanıt) ve alan çizgilerinin kırılması $\tan\theta_1/\tan\theta_2=\varepsilon_1/
  \varepsilon_2$; düzgün alanda dielektrik küre (kanıt; b06'daki Legendre çözümüne düz metinle gönder); Langevin–Debye kutupsal
  molekül $\langle\cos\theta\rangle=L(x)$ (kanıt) ve sıcaklık bağımlılığı (Debye 1912; şekil: $L(x)$); Debye gevşemesi ve suyun
  $\varepsilon(\omega)$'sı (şekil, gerçek değerlerle; mikrodalga fırın 2,45 GHz bağlantısı); dielektrik sıvının kondansatörde
  yükselmesi (kuvvet kanıtı, örnek); Faraday 1837 ``özgül endüktif kapasite''; Curie kardeşler 1880 piezoelektrik, kuvars saat
  32\,768 Hz (örnek: $2^{15}$).
- **b09 Akım** (44,3 / 8 / 4 / 2 / 13 / 8; 13 s.): +12–15 KB, +5 sayfa, +2 örnek, +1 şekil. Ohm 1826–27 (``Die galvanische
  Kette'', termoelemanlı deney, Ohm'un formülü ve verisi; şekil: Ohm'un verisi ya da $I$–$V$ eğrileri); bakır telde sürüklenme hızı
  (örnek); Drude modelinden Wiedemann–Franz oranı (kanıt; Drude'nin şanslı hata telafisi ve Sommerfeld'in $\pi^2/3$'ü); en az
  ısı ilkesi: kararlı akım dağılımı Joule ısısını en küçükler (kanıt); Matthiessen kuralı; platin direnç termometresi (örnek,
  Callendar 1887); Onnes 1911 civa 4,2 K (sayılar doğrulanarak).
- **b10 DC devreler** (32,3 / 11 / 5 / 2 / 13 / 4; 11 s.): **en büyük eksiklerden**: +25 KB, +7 sayfa, +1–2 örnek, +1–2 şekil.
  Kirchhoff 1845 ve 1847 (çizge kuramı: bağımsız döngü sayısı $b-n+1$, kanıt; ağaçlar ve matris-ağaç teoremi kısa); sonsuz merdiven
  (örnek, altın oran), direnç küpü (simetri, örnek), sonsuz kare ızgarada komşu düğümler arası $R/2$ (süperpozisyon kanıtı);
  en büyük güç aktarımı (kanıt, şekil: $P(R_L)$); Wheatstone 1843 / Christie 1833; RC zamanlayıcı ve kalp pili örneği; şekiller:
  sonsuz merdiven ve küp (circuitikz), RC dolma–boşalma eğrisi (varsa yinelenmez).
- **b11 Manyetik alan** (55,6 / 6 / 7 / 4 / 13 / 7; 16 s.): +2–3 sayfa: kütle spektrometresi (Aston 1919, neon izotopları;
  örnek), manyetik ayna ve adyabatik değişmez $\mu=mv_\perp^2/(2B)$ (kanıt), Van Allen kuşakları (Explorer 1, 1958); Thomson'un
  1897 $e/m$ sayıları (doğrulanarak; F4~b04'ü yineleme), Lawrence siklotronu 1931 boyutu.
- **b12 Biot–Savart ve Ampère** (32,8 / 10 / 4 / 1 / 13 / 4; 11 s.): **en büyük eksiklerden**: +25 KB, +7 sayfa, +2 örnek,
  +2 şekil. Biot–Savart 1820 deneyi (Ekim 1820; $1/r$ yasası), Ampère'in 1820–1826 dengesel deneyleri ve 1826 *Mémoire*'ı;
  Helmholtz bobinleri ($d=R$ koşulunun kanıtı, şekil: eksen boyunca $B(z)$); sonlu solenoit ekseni (kanıt), toroid; Biot–Savart'tan
  $\diver\vB=0$ ve $\curl\vB=\mu_0\vJ$ kanıtı (varsa genişlet); sonsuz akım levhası; amperin 1948 ve 2019 tanımları; şekiller:
  tel çevresinde $B$, Helmholtz profili, solenoit alan çizgileri.
- **b13 Faraday** (50,3 / 7 / 5 / 3 / 13 / 7; 15 s.): +8–10 KB, +3 sayfa, +1–2 örnek. Faraday günlüğü 29 Ağustos 1831 halka deneyi
  ve 17 Ekim 1831 mıknatıs–bobin (doğrulanarak); Henry 1831–32; Arago diski 1824; bakır boruda düşen mıknatısın limit hızı (örnek),
  betatron koşulu (Wideröe, Kerst 1940; $B_{\text{yörünge}}=\frac12\langle B\rangle$ kanıtı); elektrik gitar manyetiği (örnek).
- **b14 İndüktans** (31,2 / 10 / 5 / 1 / 14 / 4; 10 s.): **en büyük eksiklerden**: +25 KB, +8 sayfa, +1–2 örnek, +2 şekil.
  Neumann formülü (1845) ve $M_{12}=M_{21}$ kanıtı; koaksiyel kablo ve paralel iki telin indüktansı (enerji yöntemiyle, kanıt);
  Henry 1832 öz-indüksiyon ve birimin adı (1893 Chicago kongresi, doğrulanarak); şekiller: RL akım–zaman grafiği, RLC'de az/kritik/
  aşırı sönüm (pgfplots); örnekler: arabanın ateşleme bobini, LHC dipol mıknatıslarının depoladığı enerji (doğrulanarak), MR
  mıknatısı; Tesla bobini kısa.
- **b15 Alternatif akım** (62,6 / 9 / 5 / 3 / 14 / 6; 18 s.): yalnızca **+1 örnek** ve doğrulama (ör. güç faktörü düzeltme
  kondansatörü ya da empedans uyumlama, gerçek sayılarla). ≈+3–4 KB.
- **b16 Maddede manyetizma** (33,4 / 9 / 4 / 2 / 13 / 5; 10 s.): **en büyük eksiklerden**: +25 KB, +8 sayfa, +2 örnek, +1–2
  şekil. Curie yasası (Pierre Curie 1895 tezi), Langevin 1905 paramanyetizması (kanıt; $L(x)$), Weiss 1907 ortalama alan kuramı ve
  Curie–Weiss yasasının türetimi (kanıt); histerezis ve domenler, Barkhausen 1919; Einstein–de Haas 1915 ($g$'nin ölçümü ve
  sonradan anlaşılan 2 çarpanı); diyamanyetik kaldırma: Geim–Berry kurbağası (1997; Ig Nobel 2000) ve $B\,\dd B/\dd z$ koşulu
  (kanıt, örnek); düzgün mıknatıslanmış küre (kanıt); Meissner 1933 kısa; şekiller: histerezis eğrisi, $1/\chi$–$T$ (Curie–Weiss),
  Langevin eğrisi.
- **b17 Maxwell denklemleri** (46,9 / 9 / 4 / 3 / 13 / 6; 14 s.): +12–15 KB, +4 sayfa, +2 örnek. Maxwell 1861–62 ``On Physical
  Lines of Force'' çark modeli ve Kohlrausch–Weber 1856 sayısından ışık hızına (sayılar doğrulanarak); 1865 ``Dynamical Theory'',
  1873 *Treatise*; Heaviside ve Hertz'in dört denklemli biçimi (1884–85); dolan kondansatörün içindeki manyetik alan (örnek,
  sayısal; yer değiştirme akımının doğrudan ölçümleri varsa doğrulanarak); Maxwell'den yük korunumunun çıkışı (kanıt, varsa
  genişlet); Lorenz 1867 ayarı; şekil: kondansatör ve iki Ampère yüzeyi.
- **b18 Elektromanyetik dalgalar** (31,7 / 8 / 4 / 3 / 13 / 4; 10 s.): **en büyük eksiklerden**: +25 KB, +8 sayfa, +2 örnek.
  Hertz 1886–88 (düzenek, frekans ve dalga boyu, duran dalga ile hız; doğrulanarak); Lebedev 1900 ve Nichols–Hull 1901 ışık basıncı;
  güneş yelkeni IKAROS 2010 (örnek: ivme); Larmor formülü (1897; türetim) ve dipol ışıma deseni $\sin^2\theta$ (şekil); Rayleigh
  saçılması ve gökyüzünün mavisi ($\omega^4$, kanıt); plazma frekansı ve iyonosfer, Marconi 1901 transatlantik (kanıt + örnek);
  mikrodalga fırın; şekiller: düzlem dalga $\vE$–$\vB$, ışıma deseni, tayf.
- **b19 Eterden göreliliğe** (46,5 / 8 / 4 / 3 / 13 / 7; 14 s.): +12–15 KB, +4 sayfa, +2 örnek. Michelson–Morley 1887 sayıları
  (kol uzunluğu, beklenen ve gözlenen saçak kayması; doğrulanarak); Fizeau 1851 sürüklenme katsayısı $1-1/n^2$'nin göreli hız
  toplamından kanıtı; düzgün hareketli yükün alanı (Heaviside 1888; alan dönüşümünden kanıt) ve şekil (sıkışmış alan çizgileri);
  $E^2-c^2B^2$ ve $\vE\cdot\vB$ değişmezleri (kanıt); Trouton–Noble 1903 kısa; Dirac 1931 kuantlama koşulu (kanıt) ve Cabrera
  14 Şubat 1982 adayı (doğrulanarak). F4 b01–b03'ü yineleme.

## İlerleme

| Bölüm | Durum | olc.py (KB / kanıt / örnek / şekil / alıştırma / kutu) | Test s. |
|---|---|---|---|
| b01 | ✅ 31 Aralık | 76,7 / 6 / 6 / 4 / 14 / 9 (tamam) | 20 |
| b02 | ✅ 31 Aralık | 73,4 / 6 / 7 / 3 / 14 / 7 (tamam) | 20 |
| b03 | ✅ 31 Aralık | 70,0 / 8 / 7 / 4 / 14 / 7 (tamam) | 20 |
| b04 | ✅ 31 Aralık | 70,4 / 13 / 7 / 5 / 16 / 5 (tamam) | 20 |
| b05 | ✅ 31 Aralık | 66,0 / 12 / 6 / 5 / 15 / 6 (tamam) | 20 |
| b06 | ✅ 31 Aralık | 68,7 / 14 / 8 / 4 / 17 / 6 (tamam) | 20 |
| b07 | ✅ 31 Aralık | 67,3 / 9 / 10 / 5 / 15 / 6 (tamam) | 19 |
| b08 | ✅ 31 Aralık | 64,9 / 11 / 9 / 5 / 16 / 5 (tamam) | 18 |
| b09 | ✅ 31 Aralık | 69,0 / 13 / 6 / 4 / 16 / 8 (tamam) | 20 |
| b10 | ✅ 31 Aralık | 62,3 / 19 / 8 / 6 / 19 / 5 (tamam) | 18 |
| b11 | ✅ 31 Aralık | 74,0 / 8 / 9 / 6 / 16 / 9 (tamam) | 20 |
| b12 | ✅ 31 Aralık | 59,2 / 15 / 9 / 4 / 17 / 4 (tamam) | 18 |
| b13 | ✅ 31 Aralık | 66,1 / 8 / 7 / 4 / 13 / 7 (tamam) | 18 |
| b14 | ✅ 31 Aralık | 63,3 / 15 / 10 / 4 / 16 / 5 (tamam) | 18 |
| b15 | ✅ 31 Aralık | 65,8 / 9 / 6 / 3 / 14 / 6 (tamam) | 19 |
| b16 | ✅ 31 Aralık | 66,2 / 16 / 9 / 4 / 18 / 6 (tamam) | 19 |
| b17 | ✅ 31 Aralık | 65,2 / 12 / 6 / 4 / 16 / 8 (tamam) | 19 |
| b18 | ✅ 31 Aralık | 60,8 / 15 / 9 / 4 / 15 / 6 (tamam) | 18 |
| b19 | ✅ 31 Aralık | 63,8 / 12 / 7 / 4 / 14 / 7 (tamam) | 18 |
| ekler, kaynakça, bütün kitap, yayım | ✅ 31 Aralık | ortalama 67,0 KB; 221 kanıt, 146 örnek, 82 şekil, 295 alıştırma; 19/19 tamam | kitap 447 |
