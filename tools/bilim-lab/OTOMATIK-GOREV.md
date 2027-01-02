# Bilim Lab: gece görevi yöntemi

Kullanıcının isteği (13 Aralık 2026): her gece **altı** Bilim Lab simülasyonu yapılır (18 Aralık 2026 itibarıyla; önceden üç, sonra altı, kısa süre on beş; kullanıcı kalite düşmesin diye altıya indirdi: geç bitsin ama iyi olsun — acele etme, her birini tam incele); her biri bitince hem claude.ai artifact'i olarak
yayımlanır hem de bu sitede açıklamalı bir yazıyla yayımlanır. Konu sırası ve simülasyon gereklilikleri zamanlanmış görevin
prompt'undadır; bu dosya yalnızca site tarafının yöntemidir.

## Klasörler

- `tools/bilim-lab/NN/` — her simülasyonun kaynağı (`template.html`, `core.js`, `build.py`, doğrulama betikleri, `static.json`).
  `python3 build.py <ana-sayfa-URL>` aynı klasöre `index.html` üretir (artifact'e bu yayımlanır, ana sayfa URL'si claude.ai bağlantısıdır).
- `tools/bilim-lab/hub/` — ana sayfa (`tpl.html` + `topics.js` + `data.js`).
- `tools/bilim-lab/links.json` — claude.ai artifact bağlantısı → site yolu eşlemesi. Her yeni simülasyonda bir satır eklenir.
- `tools/bilim-lab/site.py` — hepsini `static/bilim-lab/` içine derler: ana sayfa bağlantısı `/bilim-lab/`, claude.ai bağlantıları
  site yollarına çevrilir, sitede karşılığı olmayan özel bağlantılar kaldırılır, `window.claude` yoksa CSV/PNG indirme tarayıcıdan yapılır.
- `static/bilim-lab/ekran/NN.jpg` — yazılardaki ekran görüntüsü (1280×800, simülasyon alanı, JPEG kalite ~82).

## Her simülasyon bitince

1. Kaynağı `tools/bilim-lab/NN/` altına koy (büyük ham veri ve sanal ortam hariç; çalışma zamanında gereken `data.json` gibi dosyalar dahil).
2. `links.json`'a `"<artifact URL>": "/bilim-lab/NN/"` ekle; `hub/topics.js`'te NN satırına artifact URL'sini, `hub/data.js`'te `D[NN]`'yi ekle.
3. `cd tools/bilim-lab && python3 site.py`
4. Yerel sunucuyla (`python3 -m http.server` static/ içinde) Playwright ile aç: konsol hatası yok, 400 px'te taşma yok. Ekran görüntüsünü al.
5. `content/tr/posts/bilim-lab-NN-<slug>.md` ve `content/en/posts/bilim-lab-NN-<slug>.md` yaz: önceki Bilim Lab yazılarının biçimi
   (front matter: title "Bilim Lab NN · …", date, summary, tags ["Bilim Lab", alan, …], category "Uygulama"/"App", formül varsa `math: true`;
   "Simülasyonu aç" kartı, `app-shots single` görüntü, Neler var, Yöntem ve doğrulama (sayılarla), Basitleştirmeler,
   "Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır." ve dizi bağlantısı). Tarih, yayım anından **önce** olmalı (Hugo gelecek tarihli yazıyı derlemez).
6. `content/*/posts/bilim-lab.md` içindeki "Yayımlananlar" tablosuna satır ekle.

**Nerede görünür (18 Aralık 2026, kullanıcının isteği):** Bilim Lab yazıları "Yazılar" listesinde değil, yalnızca **Simülasyonlar** sayfasında
(`/simulasyonlar/`, İngilizce `/en/simulations/`) kart olarak görünür. Bunu `tags` içindeki `"Bilim Lab"` etiketi sağlar
(`layouts/partials/is-sim.html`); kartın "Simülasyonu aç" bağlantısı yazıdaki ilk `pdf-card` bağlantısından, görseli ilk
`/bilim-lab/ekran/NN.jpg` görselinden alınır. Bu yüzden: etiketi, `pdf-card` kartını ve ekran görüntüsünü asla atlama.
Yayımdan sonra hugo çıktısında `simulasyonlar/index.html` içinde yeni numaranın göründüğünü ve `posts/index.html` içinde görünmediğini kontrol et.
Raporda yazı bağlantısı yerine Simülasyonlar sayfasını (https://yusuf-physics.github.io/simulasyonlar/) ve simülasyon adresini ver.
7. İsteğe bağlı denetim: Hugo 0.147.0 extended ile `hugo --minify -d /tmp/...` hatasız derlenmeli.
8. `main`'e commit ve push (GitHub Actions siteyi yayımlar).

## Gece düzeni (tek tek yapım — 19 Aralık 2026, kullanıcının isteği)

- Simülasyonlar **tek tek, sırayla** yapılır: biri tamamen bitmeden (yapım, inceleme, artifact, entegrasyon, site, commit + push)
  sıradakine başlanmaz. Paralel alt ajan çalıştırılmaz; koordinatör (gece görevi) simülasyonu kendisi yapar.
  `AJAN-YONERGESI.md` artık her simülasyon için kendi kontrol listesi olarak kullanılır.
- `site.py` yalnızca `links.json`'da yolu olan klasörleri derler; yapımı süren klasöre dokunmaz.
- Aynı gece yapılan sayfalar birbirine "yakında" kartıyla atıf yaptıysa, gece sonunda bu kartlar gerçek bağlantıya çevrilir.

## Yeni gece düzeni: 2 yeni + 1 zenginleştirme (21 Aralık 2026, kullanıcının isteği)

- Kullanıcı son sayfaları Kütleçekim Laboratuvarı ve Kimya Simülatörü'ne göre sade buldu.
  Gecelik iş 6 simülasyondan **3 işe** indi: **2 yeni simülasyon** (listedeki sırayla) + **1 eski simülasyonun zenginleştirilmesi**.
- Ölçüt, yöntem ve zenginleştirme sırası `ZENGINLIK.md`'dedir: her işten önce oku ve uy.
- Sıra yine tek tek: önce 1. yeni, sonra 2. yeni, sonra zenginleştirme. Her biri bitip yayımlanmadan sıradakine geçilmez.

## Konu listesinin devamı: 100–123 (18 Aralık 2026, kullanıcının onayıyla)

Zamanlanmış görevin prompt'undaki sıralı liste 99'da biter. Kullanıcı 18 Aralık 2026'da aşağıdaki 24 konuyu da seriye ekledi
(doğa ve matematik ağırlıklı; `hub/topics.js` ve `hub/data.js` içinde de var). 99'dan sonra listeyi bunlarla, aynı kurallarla sürdür;
prompt'taki "listedeki her şey yapıldıysa görevi kapat" adımı ancak listenin son konusu (şu an 185) da bittiğinde uygulanır. Kullanıcının sonra onayladığı konular sona eklenir.

100. Ekoloji · Canlı Orman: bir ormanın 300 yılı — boş araziden ot, çalı ve ağaç evresine ardıl süreç (süksesyon); ağaç ağaç orman modeli (ışık rekabeti, büyüme, ölüm, tohum dağılımı), fırtınayla açılan boşluklarda yenilenme, açılıp kapatılabilen mikoriza (mantar) ağı; Karadeniz kayın, Akdeniz kızılçam ve Doğu Anadolu meşe ormanları arasında geçiş (18 Aralık 2026'da onaylandı)
101. Matematik · Voronoi: zürafanın derisi, bazalt sütunları, yusufçuk kanadı — sürüklenebilir noktalarla Voronoi ve Delaunay bölümlemesi, Lloyd algoritmasıyla düzgün altıgenlere yaklaşma; zürafa deseni, kuruyan çamur çatlakları, bazalt sütunları (Kula), yusufçuk kanadı damarları; hücre kenar sayısı dağılımı (18 Aralık 2026'da onaylandı)
102. Botanik · Bir ağacın hayatı: kökten yaprağa — L-sistemleriyle yıllar içinde dallanarak büyüyen ağaç; suyun kohezyon–gerilim kuramıyla köklerden 40 m yukarı çekilmesi, su potansiyeli, kuraklıkta su sütununun kopması (kavitasyon); yıllık halkalar ve kurak yılların ince halkaları, halkalardan geçmiş iklimi okuma (dendrokronoloji) (18 Aralık 2026'da onaylandı)
103. Matematik · Selçuklu ve Osmanlı geometrik desenleri (girih) — pergel ve cetvelle adım adım yıldız desenleri (Divriği Ulu Camii, Konya Karatay Medresesi, İznik çinileri), 17 duvar kâğıdı simetri grubunun desen üzerinde gösterilmesi, girih karoları ve Penrose benzeri yarı-periyodik döşemeler (18 Aralık 2026'da onaylandı)
104. Biyomekanik · Hayvanların boyutu: fil neden fare gibi tasarlanamaz? — bir hayvanı büyütüp küçülten kaydırıcı; kare–küp yasası, kemik gerilmesi, ısı kaybı, Kleiber yasası (metabolizma ∝ M^3/4), kalp atışı ve ömür, düşme son hızı; fareden mavi balinaya gerçek hayvan verileri (18 Aralık 2026'da onaylandı)
105. Matematik · Sabun köpükleri ve minimal yüzeyler — bükülebilir tel çerçevede sabun zarının en küçük alanlı yüzeyi bulması (ortalama eğrilik akışı), Young–Laplace basıncı, Plateau kuralları (120° birleşme), köpük kabarcıklarının büyüyüp küçülmesi; arı peteği ve kuş kemiği iç yapısı (18 Aralık 2026'da onaylandı)
106. Oşinografi · Mercan resifi ve okyanus asitlenmesi — atmosferdeki CO₂ ile deniz suyunun karbonat kimyası (pH, aragonit doygunluğu), deniz suyu sıcaklığına göre mercan beyazlaması ve toparlanma, resif büyümesi ile aşınma dengesi; zaman içinde değişen resif yaşamı (18 Aralık 2026'da onaylandı)
107. Matematik · Rastgele yürüyüşler ve Lévy uçuşu — Brown hareketi ve rastgele yürüyüşten difüzyona geçiş (ortalama kare yer değiştirme ∝ t), Lévy uçuşu ile sıradan yürüyüşün yiyecek arama verimliliği karşılaştırması (albatros, köpekbalığı), seyrek ve yoğun besin senaryoları (18 Aralık 2026'da onaylandı)
108. Ekoloji · Çölleşme ve kaplan çalısı desenleri — kurak bölgelerde bitkilerin kendiliğinden şerit ve benek desenlerine dizilmesi (Klausmeier modeli), yağış azaldıkça desen değişimi ve bir eşikte ani çölleşme (kritik geçiş, histerezis); Sahel ve İç Anadolu (18 Aralık 2026'da onaylandı)
109. Matematik · Hiperbolik geometri: Escher'in dünyası — Poincaré diski ve üst yarı düzlem modelinde dolaşma, iç açıları toplamı 180°'den küçük üçgenler, sonsuz çok paralel, Escher tarzı döşemeler çizme; mercan ve marul yapraklarının kırışık kenarlarında hiperbolik geometri (18 Aralık 2026'da onaylandı)
110. Limnoloji · Tuz Gölü ve Van Gölü: tuzlu göllerin kimyası — sığ gölde buharlaşma ve tuz çökelmesi, tuz kabuğunun altıgen çatlakları (konveksiyon hücreleri), mevsimlik su seviyesi; Van Gölü'nün sodalı suyu, mikrobiyalit kulelerinin büyümesi, flamingoların yaşam alanı (18 Aralık 2026'da onaylandı)
111. Matematik · Eğri yüzeylerde geometri: jeodezikler ve eğrilik — küre, simit ve eyer yüzeylerinde en kısa yollar (jeodezikler), uçak rotalarının kuzeyden dolaşması, paralel taşımada vektörün dönmesi, Gauss eğriliği ve Gauss–Bonnet teoremi; genel göreliliğe hazırlık (18 Aralık 2026'da onaylandı)
112. Oşinografi · Okyanusta bahar patlaması: planktonun mevsimi — ışık, besin ve karışım derinliğine göre fitoplanktonun her bahar patlaması (Sverdrup kritik derinlik modeli), zooplankton otlaması, besin tükenmesi; uydudan görülen klorofil girdapları (18 Aralık 2026'da onaylandı)
113. Matematik · Optimizasyon manzaraları: dağcı, karınca ve tavlama — bir arazinin en alçak noktasını gradyan inişi, benzetimli tavlama ve karınca kolonisi algoritmasıyla aramak; yerel çukurlara takılma, sıcaklık programı, yöntemlerin aynı arazide yarışı (18 Aralık 2026'da onaylandı)
114. Ekoloji · Caretta carettaların kumsalı: sıcaklık ve cinsiyet — yuvadaki kum sıcaklığının yavruların cinsiyetini belirlemesi (sıcaklığa bağlı cinsiyet belirlenimi, pivot sıcaklık ~29 °C), kumsal sıcaklığı, gölge ve yuva derinliği, ısınan iklimde dişi oranının artması; Dalyan İztuzu kumsalı (18 Aralık 2026'da onaylandı)
115. Matematik · Dördüncü boyut: tesseract ve 4B cisimler — tesseract ve diğer 4B düzgün çokyüzlülerin döndürülüp 3B gölge ve kesitlerinin izlenmesi, düzlem dünya (Flatland) benzetmesiyle bir boyut yukarıyı görmek (18 Aralık 2026'da onaylandı)
116. Fenoloji · Mevsimlerin takvimi: bahar ne zaman gelir? — sıcaklık birikimine (gün-derece modeli) göre yaprak açma, çiçeklenme ve kuşların gelişi, ısınan iklimde baharın her yıl öne kayması, don riski; gerçek çiçeklenme tarihi verileriyle karşılaştırma (18 Aralık 2026'da onaylandı)
117. Matematik · Kalkülüs laboratuvarı — limit, türev (kayan teğet doğrusu), Riemann toplamlarıyla integral, Taylor serilerinde terim ekledikçe yaklaşımın iyileşmesi; sürüklenebilir eğriler; Formülün Hikâyesi kitap dizisiyle bağlantılı (18 Aralık 2026'da onaylandı)
118. Biyocoğrafya · Ada biyocoğrafyası: bir adada kaç tür yaşar? — adanın büyüklüğüne ve anakaraya uzaklığına göre türlerin yerleşmesi ve yok olması (MacArthur–Wilson dengesi), tür–alan ilişkisi (S = cA^z); Ege adalarıyla deneme (18 Aralık 2026'da onaylandı)
119. Matematik · Öklid'in pergeli: kanıtın oyunu — yalnızca pergel ve cetvelle bulmacalar (eşkenar üçgen, açıortay, düzgün beşgen ve onyedigen), açıyı üçe bölmenin ve küpü iki katına çıkarmanın imkânsızlığı; Mantık, Kümeler ve Kanıt kitabıyla bağlantılı (18 Aralık 2026'da onaylandı)
120. Biyomekanik · Örümcek ağı laboratuvarı — ağ ipliğinin dayanıklılığıyla (doğrusal olmayan esneklik) kurulan ağ, sineğin çarpmasıyla ağın titreşmesi ve örümceğin titreşimden avın yerini bulması, ağın neden kopmadığı (yerel kopma, yük dağılımı) (18 Aralık 2026'da onaylandı)
121. Matematik · Karmaşık fonksiyonlar laboratuvarı — renk tekerleğiyle fonksiyon boyama (domain coloring), konform dönüşümlerde ızgaranın bükülmesi, kutuplar ve sıfırlar, Riemann zeta fonksiyonunun sıfırları (18 Aralık 2026'da onaylandı)
122. Fizyoloji · Kış uykusu ve enerji bütçesi — ayı, kirpi ve yarasa için kış boyunca yağ deposunun harcanması (enerji modeli), vücut sıcaklığının düşmesi, ara sıra uyanmanın maliyeti, ılık kışların etkisi (18 Aralık 2026'da onaylandı)
123. Matematik · Matematiğin zaman haritası — Babil tabletlerinden Gödel'e etkileşimli zaman çizelgesi (Kozmos benzeri), her durakta küçük oynanabilir gösterim (Arşimet'in π'yi çokgenlerle sıkıştırması gibi); Matematik Tarihi kitabıyla bağlantılı (18 Aralık 2026'da onaylandı)


## Konu listesinin devamı: 124–128 (20 Aralık 2026, kullanıcının onayıyla)

Kullanıcı 20 Aralık 2026 sabahı beş öneriyi de seriye ekledi ("5 inide koy"). 123'ten sonra bunlar, aynı kurallarla:

124. Atmosfer optiği · Gökyüzü neden mavi, gün batımı neden kızıl? — Rayleigh ve Mie saçılması; ışığın atmosferde aldığı yola göre gökyüzü rengi, mavi saat, volkanik külden sonra kızıllaşan gün batımları, Mars'ta mavi gün batımı, gökyüzü ışığının kutuplanması.
125. Fizik · Kum yığınları ve kendiliğinden kritiklik — Bak–Tang–Wiesenfeld kum yığını modeli; çığ boyutlarının güç yasası dağılımı, depremlerde Gutenberg–Richter yasası ve orman yangınlarıyla benzerlik.
126. Meteoroloji · Meltemler ve musonlar — kara ile denizin farklı ısınmasından doğan basınç farkı ve rüzgâr; deniz–kara meltemi, dağ–vadi rüzgârları, mevsimlik musonlar, Coriolis etkisi, Hindistan yağmurları ve Ege'nin etezyen rüzgârları.
127. Coğrafya · Nehir ağları ve dallanma yasaları — Horton–Strahler sıralaması, çatallanma oranı, Hack yasası, yükselti modelinden drenaj ağı çıkarma; Fırat, Kızılırmak ve Amazon havzalarının karşılaştırılması.
128. Astronomi · Güneş saati, zaman denklemi ve analemma — yörüngenin basıklığı ve eksen eğikliğinden doğan zaman denklemi, yıl boyunca aynı saatte Güneş'in çizdiği 8 (analemma), farklı enlemler için güneş saati tasarımı.

## Konu listesinin devamı: 129–137 (21 Aralık 2026, kullanıcının onayıyla)

Kullanıcı 21 Aralık 2026 sabahı 19 Aralık'taki beş öneriyi ve 21 Aralık'taki dört öneriyi seriye ekledi ("4 konuyuda koy 19 aralıktakilerinde hepsini koy"):

129. Atmosfer optiği · Seraplar ve Fata Morgana — sıcaklığı yükseklikle değişen hava katmanlarında ışın izleme: sıcak asfaltta alt serap, terselmede üst serap, Fata Morgana ve ufkun yükselmesi.
130. Akustik · Doğada sesin bükülmesi: gök gürültüsü ve SOFAR kanalı — sıcaklık ve rüzgâr profiline göre ses ışınlarının bükülmesi, gök gürültüsünün duyulma uzaklığı, okyanustaki SOFAR ses kanalı.
131. Hidroloji · Ani seller ve taşkın hidrografı — havzaya düşen yağmurun sızma ve yüzey akışıyla dere yatağında taşkın dalgası oluşturması (birim hidrograf), şehirleşme ve havza biçiminin etkisi.
132. Gezegen bilimi · Atmosfer kaçışı: gezegenler havasını nasıl kaybeder? — Maxwell–Boltzmann dağılımının hızlı kuyruğu ve kaçış hızı (Jeans kaçışı), Güneş rüzgârıyla aşınma, Mars, Venüs ve Titan.
133. Jeoloji · Kayaçların yaşı: radyometrik tarihleme — radyoaktif bozunmayla ana ve ürün izotopların değişimi, U–Pb, K–Ar ve C-14 yöntemleri, izokron çizgisi.
134. Fizik · Bénard konveksiyonu ve bulut sokakları — Rayleigh sayısı eşiği, altıgen ve rulo konveksiyon hücreleri, hücresel bulutlar, bulut sokakları, Güneş granülasyonu.
135. Gök mekaniği · Gelgit sürtünmesi: Ay uzaklaşıyor, günler uzuyor — gelgit kabarıklarının Dünya'nın dönüşünü frenlemesi, açısal momentumun Ay'a aktarılması (yılda 3,8 cm), Devoniyen mercanlarında yılda ~400 gün, eş zamanlı dönme.
136. Atmosfer kimyası · Ozon tabakası ve ozon deliği — Chapman döngüsü, klor ve bromun zincirleme yıkımı, Antarktika kutup bulutları, Montreal Protokolü sonrası iyileşme ve UV dozu.
137. Oşinografi · Rüzgâr dalgaları: deniz nasıl dalgalanır? — rüzgâr hızı, süresi ve açık deniz mesafesine (fetch) göre dalga yüksekliği ve periyodu, dalga tayfı (Pierson–Moskowitz, JONSWAP), soluğan, dev dalgalar.

## Konu listesinin devamı: 138–141 (22 Aralık 2026, kullanıcının onayıyla)

Kullanıcı 22 Aralık 2026 sabahı o günün dört önerisinin hepsini seriye ekledi ("Ekle hepsini"):

138. Fizik · Yalnız dalgalar: solitonlar, Morning Glory bulutu ve gelgit dalgası — sığ suda şeklini bozmadan ilerleyen tek dalga (Korteweg–de Vries denklemi), iki solitonun birbirinin içinden geçip aynı çıkması, uzun dalganın soliton dizisine bölünmesi; John Scott Russell'ın 1834'te kanalda izlediği dalga, Avustralya'daki Morning Glory rulo bulutu, nehirlere geri yürüyen gelgit dalgaları (bor). Dağılma ile dikleşmenin dengesi kaydırıcılarla; rüzgâr dalgaları (137) ve tsunami (38) ile bağlantılı.
139. Fizik · Yüzey gerilimi: su üstünde yürüyen böcekler, kılcallık ve damlalar — su kayanı böceğinin (Gerris) bacaklarının yüzeyi büküp ağırlığını taşıması, ince borularda suyun yükselmesi (Jurin yasası), damla biçimi ve kılcal uzunluk (suda ≈ 2,7 mm), sabun ve sıcaklığın gerilimi düşürmesi; sabun köpükleri konusunun deneysel tamamlayıcısı.
140. Kimya · Denizde oksijen: ötrofikasyon ve Marmara müsilajı — suda çözünen oksijenin sıcaklık ve tuzlulukla değişimi (Henry yasası), azot ve fosfor yükünün fitoplankton patlamasına yol açması, ölen organik maddenin ayrışırken oksijeni tüketmesi, tabakalı denizde dipte oksijensiz bölge; 2021 baharındaki Marmara müsilajı ve Karadeniz'in oksijensiz derinlikleri. Atık su arıtımı ve ısınma senaryoları.
141. Astrofizik · Kuyruklu yıldızların iki kuyruğu — buzun süblimleşip koma oluşturması; iyon kuyruğunun güneş rüzgârıyla Güneş'in tersine düz, toz kuyruğunun ışınım basıncıyla yörünge boyunca kavisli uzaması; tane boyutuna göre ışınım basıncı/çekim oranı (β); Biermann'ın 1951'de iyon kuyruklarından güneş rüzgârını çıkarması; Halley ve Hale–Bopp örnekleri.

## Konu listesinin devamı: 142–145 (23 Aralık 2026, kullanıcının onayıyla)

Kullanıcı 23 Aralık 2026 sabahı o günün dört önerisinin hepsini seriye ekledi ("4 ünüde koy"):

142. Fizik · Foucault sarkacı ve Coriolis: Dünya'nın dönüşünü görmek — uzun bir sarkacın salınım düzleminin enleme bağlı dönmesi (ω sin φ: kutupta 24 saatte, İstanbul'da yaklaşık 36 saatte bir tur, ekvatorda hiç); dönen sahnede Coriolis kuvvetiyle sapan toplar; siklonların dönüş yönü ve lavabo efsanesinin neden yanlış olduğu; sarkacı farklı şehirlere taşıyıp periyodu ölçme; 1851 Panthéon deneyi.
143. Jeoloji · Akdeniz'in kuruması: Messiniyen tuzluluk krizi — yaklaşık 5,9–5,3 milyon yıl önce Cebelitarık geçidinin daralmasıyla Akdeniz'in buharlaşıp kilometrelerce alçalması; dipte kilometre kalınlığında tuz ve jips birikmesi; nehirlerin (Nil, Rhône) derin kanyonlar kazması; Zanclean taşkınıyla denizin yeniden dolması; su bütçesi (buharlaşma, nehir, boğaz akışı) modeli ve tuz katmanlarının sırası.
144. Matematik · Bilardo matematiği: elips, stadyum ve periyodik yörüngeler — farklı biçimli masalarda yansıyan top: dairede düzenli, elipste odaktan geçen yollar ve korunan büyüklük (fısıltı galerisi), stadyumda kaos; faz uzayı (Birkhoff kesiti), periyodik yörüngeler, kare masada rasyonel ve irrasyonel eğim.
145. Fizik · Sürtünme ve yapış-kay: keman yayı, gıcırdayan kapı ve fay — statik ve kinetik sürtünme, eğik düzlemde kayma açısı, yayla çekilen bloğun yapış-kay hareketi; keman telinin Helmholtz hareketi, kapı gıcırtısı ve fayların depremler arasında enerji biriktirmesi; yay–blok zincirinde (Burridge–Knopoff) deprem büyüklüklerinin dağılımı.


## Konu listesinin devamı: 146–149 (24 Aralık 2026, kullanıcının onayıyla)

Kullanıcı 24 Aralık 2026 sabahı o günün dört önerisinin hepsini seriye ekledi ("Hepsini ekle"):

146. Fizik · Topaç ve jiroskop: presesyon ve nütasyon — dönen topacın düşmek yerine yalpalaması; açısal momentum, tork ve presesyon hızı Ω = mgr/(Iω); dönüş yavaşlayınca nütasyonun büyümesi ve devrilme (ağır simetrik topaç, Euler denklemleri); jiroskop, bisikletin dengesi ve Dünya ekseninin yaklaşık 26 000 yıllık presesyonu (kutup yıldızının değişmesi).
147. Matematik · Olasılık paradoksları: Monty Hall, doğum günü ve Simpson — kapı değiştirmenin kazanma şansını 2/3'e çıkarması, 23 kişide ortak doğum günü olasılığının %50'yi geçmesi, Simpson paradoksu, yanlış pozitif testler (Bayes) ve kumarbaz yanılgısı; her biri için binlerce denemelik simülasyon ve kesin hesap yan yana.
148. Kimya · Polimerler: lastik neden esner, plastik neden erir? — zincir moleküllerin rastgele yürüyüş gibi kıvrılması, lastik esnekliğinin entropiden gelmesi (gerilen lastik ısınır, ısıtılan gerili lastik kısalır), çapraz bağ yoğunluğu, camsı geçiş ve erime sıcaklığı; polietilen, PET, kauçuk ve naylon karşılaştırması.
149. Jeoloji · Jeotermal enerji: yerin ısısı ve Ege'nin sıcak suları — jeotermal gradyan, kabukta ısı iletimi ve radyoaktif ısı üretimi, fay boyunca yükselen sıcak su dolaşımı ve buhar bölgesi; jeotermal santral kuyusu, verimi ve rezervuarın zamanla soğuması; Büyük Menderes ve Gediz grabenlerindeki sahalar.

## Kullanım sınırı (19 Aralık 2026'da eklendi)

18/19 Aralık gecesi altı ajan aynı anda çalışırken hesabın 5 saatlik kullanım sınırı doldu ve hepsi yarıda durdu; sınır sıfırlandığında
kimse onları sürdürmediği için simülasyonlar sabaha bitmedi. Kullanıcı bunun üzerine tek tek yapımı istedi (yukarıya bak). Ayrıca:
- Sınır yine dolarsa hata mesajındaki sıfırlanma saatini oku ve `send_later` ile o saatten birkaç dakika sonrasına kendine bir hatırlatma kur;
  hatırlatma gelince kaldığın yerden sürdür. Sabah raporunda durmayı ve gecikmeyi açıkça yaz.

## Konu listesinin devamı: 150–161 (27 Aralık 2026, kullanıcının onayıyla)

Kullanıcı 27 Aralık 2026 sabahı 25, 26 ve 27 Aralık önerilerinin hepsini seriye ekledi ("Eksik bıraktıklarıma da baktım, hepsini ekle"):

150. Fizik · Bağlı salınıcılar: Huygens’in saatleri ve metronomların senkronizasyonu — Yayla ya da ortak bir zeminle bağlı sarkaçlar: enerjinin iki sarkaç arasında gidip gelmesi (vuru), normal modlar ve frekansları, hareketli bir tahta üzerindeki metronomların kendiliğinden aynı tempoya girmesi (Kuramoto modeli). Huygens’in 1665’te fark ettiği saat senkronizasyonu ve köprülerin yaya yüküyle sallanması (Millennium Köprüsü, 2000).
151. Matematik · Sürekli kesirler: π ≈ 355/113, altın oran ve takvimdeki artık yıllar — Bir sayıyı iç içe kesirlerle yazmak ve en iyi rasyonel yaklaşımları bulmak: π için 22/7 ve 355/113, √2 ve altın oranın sonsuz düzenli açılımları, yılın 365,2422 günü için Jülyen ve Gregoryen takvimin artık yıl kuralları, müzikte 12 perdeli gamın neden işe yaradığı. Öklid algoritması ve Farey dizileriyle birlikte.
152. Kimya · Yanma ve alev: bir mumun içinde neler olur? — Fitilde yükselen erimiş mumun buharlaşması, alevin bölgeleri ve sıcaklıkları, kurum parçacıklarının sarı ışıması, tam ve eksik yanma (CO), yangın üçgeni ve söndürme yöntemleri. Yanma ısıları, adyabatik alev sıcaklığı ve yakıt karşılaştırması (odun, doğalgaz, hidrojen); yerçekimsiz ortamda küresel mavi alev.
153. Coğrafya · Deltalar: Kızılırmak, Göksu ve Nil deltası nasıl büyür? — Denize ulaşan akarsuyun hızının düşüp yükünü bırakması; kuş ayağı, yay biçimli ve sivri deltalar; dalga, gelgit ve akarsu gücünün dengesi (Galloway üçgeni), kol değiştirme (avulsiyon), barajların delta kıyısını aşındırması. Türkiye’den Kızılırmak, Yeşilırmak, Göksu, Seyhan–Ceyhan ve Büyük Menderes deltaları.
154. Fizik · Işığın polarizasyonu: güneş gözlüğü, gökyüzü ve plastik cetveldeki renkler — Işığın titreşim yönü: polarizörlerden geçen ışığın Malus yasasıyla (cos²θ) azalması, üç polarizör şaşırtmacası, yansımada Brewster açısı ve parlamayı kesen güneş gözlükleri, gökyüzü ışığının Güneş’e 90° yönde en çok polarize olması, gerilmiş plastikte renkli fotoelastik desenler, LCD ekranların çalışması. Polarizörleri döndürüp şiddeti ölçen bir tezgâh ve gökyüzünün polarizasyon haritası.
155. Matematik · Lojistik harita ve kaos: tek satırlık bir formül nasıl öngörülemez olur? — Nüfusun xₙ₊₁ = r·xₙ(1 − xₙ) ile değişmesi: r arttıkça sabit nokta, 2, 4, 8 dönemli salınımlar ve kaos. Örümcek ağı (cobweb) diyagramı, çatallanma diyagramı ve içindeki dönem 3 penceresi, Feigenbaum sabiti (4,669…) ölçümü, Lyapunov üssü ve başlangıçtaki milyonda birlik farkın büyümesi. Musluktan damlayan su ve hayvan nüfusu örnekleri.
156. Kimya · Sabun, miseller ve yüzey gerilimi: yağ suyla nasıl temizlenir? — Bir ucu suyu seven, öbür ucu yağı seven sabun molekülleri: yüzeyde dizilip yüzey gerilimini düşürmeleri, kritik misel derişiminin üstünde misel oluşturmaları ve yağ damlacığını içine alıp suda taşımaları. Yüzey gerilimi ölçümü (damla sayma ve halka yöntemi), su üstünde duran ataş ve su örümceği, biber deneyi, sert suda sabunun çökmesi ve deterjanın farkı. Moleküllerin kendiliğinden misele toplandığı bir parçacık simülasyonu.
157. Jeoloji · Katmanların dili: stratigrafi, Steno ilkeleri ve uyumsuzluklar — Tortul katmanların üst üste birikmesi ve okunması: Steno’nun üst üste gelme, ilk yataylık ve yanal devamlılık ilkeleri, kesen–kesilen ilişkisi, kıvrımlar ve faylar, uyumsuzluk yüzeyleri (Hutton’un Siccar Point’i). Kullanıcı katman biriktirir, kıvırır, aşındırır, mağma sokar; sonra karışık bir kesitin olay sırasını bulmaya çalışır. Büyük Kanyon ve Türkiye’den kesit örnekleri, fosillerle göreli yaşlandırma.
158. Fizik · Çift sarkaç: kelebek etkisinin elle tutulur hâli — İki çubuklu sarkacın Lagrange denklemleri ve enerjiyi koruyan sayısal çözümü (Runge–Kutta, simplektik yöntem). Küçük açılarda iki düzenli normal mod, büyük açılarda kaos: milyonda bir farkla başlayan iki sarkacın ayrışması, Lyapunov üsteli, Poincaré kesiti, “ters dönme süresi” haritası ve enerjinin korunma testi.
159. Fizik · Isı denklemi: sıcaklık nasıl yayılır, toprak neden gecikir? — Fourier’nin ısı denklemi (1822) ve sonlu farklarla çözümü: çubukta, levhada ve iki malzemenin birleştiği yerde sıcaklığın yayılması; kararlılık koşulu. Toprak sıcaklığının derinlikle sönmesi ve gecikmesi: günlük dalga yaklaşık yarım metrede, yıllık dalga birkaç metrede kaybolur, mevsimler derinde aylarca geç yaşanır. Kuyu ve mağara sıcaklıkları, permafrost.
160. Fizik · Uzay aracı yörüngeleri: Hohmann transferi ve kütleçekim yardımı — Dünya’dan Mars’a en az yakıtla gitmek: iki itkili Hohmann transfer elipsi, Δv bütçesi, roket denklemi ve fırlatma pencereleri (Mars için yaklaşık 26 ayda bir). Bir gezegenin yanından geçerken hız kazanma (sapan etkisi), Voyager’ın Jüpiter ve Satürn geçişleri, Lagrange noktaları.
161. Matematik · Zincir eğrisi ve brakistokron: en iyi eğriyi bulmak — Asılı bir zincirin aldığı şekil (katener, cosh) ile parabolün farkı; ters çevrilmiş katenerin kemerlerde kullanılması (Gaudí). Bernoulli’nin 1696 sorusu: bir bilye hangi eğri üzerinde en çabuk iner? Sikloid ve tautokron özelliği; doğru, çember ve sikloid boyunca yarışan bilyeler, varyasyonlar hesabına giriş.

## Konu listesinin devamı: 162–165 (28 Aralık 2026, kullanıcının onayıyla)

Kullanıcı 28 Aralık 2026 sabahı 28 Aralık önerilerinin hepsini seriye ekledi ("Ekle hepsini"):

162. Fizik · Elektromanyetik indüksiyon: dinamo, transformatör ve düşen mıknatıs — Faraday yasası ve Lenz kuralı: halkadan geçen akı değişince akım doğar. Dönen bobinle alternatif akım üreten jeneratör, sarım oranıyla gerilimi değiştiren transformatör ve iletim hatlarında yüksek gerilimin nedeni (I²R kaybı). Bakır borudan yavaş düşen mıknatıs (girdap akımları, limit hız ölçümü), indüksiyonlu ocak ve bisiklet dinamosu.
163. Matematik · Origami matematiği: katlayarak küp kökü almak ve Miura katlaması — Kâğıt katlamanın aksiyomları (Huzita–Hatori) ve pergel–cetvelle yapılamayan işlerin katlayarak yapılması: açıyı üçe bölmek, 2’nin küp kökü. Bir noktada buluşan katların Maekawa ve Kawasaki kuralları, düz katlanabilirlik, uydu güneş panellerinde kullanılan Miura katlaması ve tek kesikle şekil kesme.
164. Kimya · Kromatografi: siyah mürekkep kaç renkten oluşur? — Kâğıt ve ince tabaka kromatografisinde maddelerin hareketli ve sabit faz arasında dağılması; Rf değeri, polarite ve çözücü seçimi. Kolonda bantların yayılması (van Deemter denklemi), gaz kromatografisinde alıkonma süresi; mürekkep, yaprak pigmentleri (klorofil a ve b, karoten) ve gıda boyalarının ayrılması.
165. Coğrafya · Yamaçların iklimi: bakı, eğim ve Güneş’in açısı — Bir yamaca düşen güneş enerjisinin enlem, mevsim, eğim ve bakıyla hesaplanması; kuzeye bakan yamaçların neden daha soğuk, nemli ve ormanlık olduğu, karın hangi yamaçta geç eridiği. Gölge haritası, sabah ve akşam yamaçlarının farkı; Kaçkar ve Toroslar’da üzüm bağı, orman sınırı ve kayak pistlerinin yerleşimi.

## Konu listesinin devamı: 166–169 (29 Aralık 2026, kullanıcının onayıyla)

Kullanıcı 29 Aralık 2026 sabahı 29 Aralık önerilerinin hepsini seriye ekledi ("Hepsi çok güzel hepsini ekle"):

166. Fizik · Rezonans: salıncak, kırılan kadeh ve Tacoma köprüsü — Zorlanmış ve sönümlü salınıcının genlik ve faz eğrileri; doğal frekans, kalite faktörü Q ve rezonans genişliği. Salıncağı doğru anda itmek, sesle kadeh kırmak, askerlerin köprüde adım bozması; Tacoma Narrows (1940) çöküşünün aslında rezonans değil aeroelastik çırpınma olması. Parametrik rezonans (Kapitza sarkacı) ve deprem yalıtımlı binalar.
167. Matematik · Penrose döşemeleri ve yarı kristaller: hiç tekrarlamayan desen — Düzlemi beşli simetriyle ama periyodik olmadan kaplamak: Penrose’un uçurtma ve ok taşları (1974), eşleşme kuralları ve şişirme–söndürme ile büyüme; desende altın oranın her yerde çıkması. Shechtman’ın yarı kristali (1982, Nobel 2011), kırınım deseninde ‘yasak’ on katlı simetri; 2023’te bulunan tek taşlı ‘şapka’ döşemesi ve Selçuklu–İran girihleriyle karşılaştırma.
168. Kimya · Gazların çözünürlüğü: gazoz neden köpürür, dalgıç neden vurgun yer? — Henry yasası: sıvıda çözünen gaz miktarı kısmi basınçla orantılı, sıcaklık arttıkça azalır. Açılan şişede CO₂’nin kabarcıklaşması ve çekirdeklenme, Mentos–kola, sıcak gölde balık ölümleri. Dalışta derinlikle dokulara azot dolması, dekompresyon tablosu ve vurgun; Nyos Gölü (1986) faciası; okyanusun CO₂ tutması.
169. Coğrafya · Deniz buzu ve buzdağları: tuzlu su nasıl donar? — Tuzlu suyun donma noktası ve en yoğun olduğu sıcaklık; buz oluşurken tuzun dışarı atılması (tuzlu su kanalları) ve dibe çöken soğuk, tuzlu suyun okyanus dolaşımını sürmesi. Buzdağının ne kadarının suyun altında kaldığı (Arşimet), devrilen buzdağları, Titanik; Arktik deniz buzunun mevsimlik döngüsü, albedo geri beslemesi ve son 45 yılın uydu ölçümleri.

## Konu listesinin devamı: 170–177 (31 Aralık 2026, kullanıcının onayıyla)

Kullanıcı 31 Aralık 2026 sabahı 30 ve 31 Aralık önerilerinin hepsini seriye ekledi ("eksik bıraktıklarımın hepsini okudum ... hepsini ekle ellerine sağlık çok beğendim. Böyle devam"):

170. Fizik · Kara cisim ışıması: demir neden önce kızarır, sonra beyazlaşır? — Planck yasası, Wien kayması ve Stefan–Boltzmann yasası; ısıtılan bir metalin rengi, ampullerin renk sıcaklığı (2700 K – 6500 K), yıldız renkleri, termal kamerada insan vücudu (≈ 9,4 µm), kızılötesi ve “morötesi felaketi”. Bir fırın deliğinden çıkan ışığın tayfı ölçülüp sıcaklık bulunur.
171. Matematik · Müziğin matematiği: harmonikler, akort sistemleri ve Pisagor koması — Telin titreşim kipleri ve harmonik dizisi; frekans oranları ve kulağa hoş gelen aralıklar (sönüm ve vuru); Pisagor akordu, saf akort ve eşit tamperaman; 12 beşlinin 7 oktavı neden tutmadığı (koma), sürekli kesirlerle 12, 19 ve 53 bölmeli sistemler; Türk makam müziğinin 53 koma düzeni.
172. Jeoloji · Kuzey Anadolu Fayı: depremler neden batıya doğru göç etti? — 1939 Erzincan’dan 1999 Gölcük ve Düzce’ye uzanan deprem dizisi; GPS ile ölçülen yaklaşık 2,5 cm/yıl kayma, Coulomb gerilme aktarımıyla bir depremin komşu fay parçasını nasıl yüklediği, sismik boşluk ve Marmara; yaylı blok modeli ve tekrarlanma aralıkları.
173. Atmosfer bilimi · Çöl tozunun yolculuğu: Sahra tozu Türkiye’ye nasıl gelir? — Rüzgârın tozu kaldırma eşiği ve sıçrama (saltasyon), tane boyuna göre havada kalma süresi (Stokes çökmesi), toz bulutunun binlerce kilometre taşınması; Türkiye’de kırmızı yağmur ve turuncu gökyüzü, Sahra tozunun Amazon ormanını ve okyanustaki planktonu gübrelemesi, Güneş ışığını azaltması.
174. Fizik · Uçuşun fiziği: kanat havayı nasıl taşır? — Bir kanat kesitinin (NACA profili) çevresindeki akış çizgileri ve basınç dağılımı; hücum açısıyla kaldırma ve sürükleme, tutunma kaybı (stall), Kutta–Joukowski teoremi ve dolaşım. “Üstten giden hava yetişmek için hızlanır” yanılgısının neden yanlış olduğu; kâğıt uçak, kuş, planör ve yolcu uçağının kalkış hızlarının karşılaştırılması.
175. Matematik · Benford yasası: sayıların çoğu neden 1 ile başlar? — Doğadaki pek çok veri setinde ilk basamağın 1 olma olasılığı %30, 9 olma olasılığı %5. Türkiye’nin il ve ilçe nüfusları, nehir uzunlukları, dağ yükseklikleri, fizik sabitleri ve 2ⁿ ile sınanır. Ölçek değişmezliği ve logaritmik dağılımla açıklanır; vergi ve seçim verilerinde hile tespitinde nasıl kullanıldığı ve sınırları.
176. Doğa ve iklim · Ağaç halkaları: geçmişin iklim arşivi — Her yıl eklenen halkanın genişliğinin yağış ve sıcaklığa göre değişmesi; halkaları eşleştirerek (çapraz tarihleme) binlerce yıl geriye uzanan bir takvim kurma; kurak yıllar, volkanik soğumalar ve orman yangınlarının izleri. Anadolu’daki uzun ağaç halkası dizileri ve Gordion’daki ahşap mezar odasının tarihlenmesi; radyokarbon ölçümlerinin ağaç halkalarıyla düzeltilmesi.
177. Astronomi · Gece neden karanlık? Olbers paradoksu ve ışık kirliliği — Sonsuz ve durağan bir evrende gökyüzü neden Güneş kadar parlak olurdu; evrenin yaşı, ışık hızı ve kırmızıya kaymanın bu paradoksu nasıl çözdüğü. İkinci bölümde şehir ışıklarının gökyüzünü aydınlatması: Bortle ölçeği, şehirden uzaklaştıkça görülen yıldız sayısı, Türkiye’nin karanlık gökyüzü bölgeleri ve göçmen kuşlara etkisi.

Kullanıcı 1 Ocak 2027 sabahı 1 Ocak önerilerinin hepsini seriye ekledi ("hepsini ekle"):

178. Fizik · Isı makineleri: buhar makinesinden buzdolabına — Bir gazı pistonlu silindirde ısıtıp soğutarak çevrim kurmak: basınç–hacim çizgesinde Carnot, Otto ve Stirling çevrimleri, yapılan iş ve verim. Entropi neden hep artar, hiçbir motor neden Carnot verimini geçemez? Ters çalışan makine: buzdolabı ve ısı pompası, performans katsayısı ve dış hava soğudukça verimin düşmesi. Termik santraller ve araba motorlarının gerçek verimleriyle karşılaştırma. (21 Gaz yasaları ve 159 Isı denklemi ile tekrara düşmesin; çevrimler, entropi ve verim üzerinde dur.)
179. Kimya · Faz diyagramları: su dağda neden daha erken kaynar? — Basınç–sıcaklık çizgesinde katı, sıvı ve gaz bölgeleri; üçlü nokta ve kritik nokta. Kaynama noktasının yükseklikle düşmesi (Clausius–Clapeyron), düdüklü tencere, Everest’te suyun yaklaşık 70 °C’de kaynaması. Kuru buzun süblimleşmesi, buzun basınçla erimesi, suyun yoğunluk tuhaflığı; CO₂ ve su diyagramları yan yana.
180. Meteoroloji · Föhn rüzgârı: dağın iki yakası neden bu kadar farklı? — Dağa tırmanan havanın kuru ve nemli adyabatik soğuması (yaklaşık 10 ve 6 °C/km), yoğuşma seviyesi, rüzgâraltında inen havanın ısınıp kuruması. Doğu Karadeniz’in yılda 2000 mm’yi aşan yağışıyla Kuzeydoğu Anadolu’nun kurak iç kesimleri; kışın aniden ısınan kentler, eriyen kar ve yangın riski. Dağ yüksekliği, nem ve rüzgâr hızıyla iki yakadaki sıcaklık ve yağışı karşılaştırma. (126 Meltemler ve 165 Yamaçların iklimi ile tekrara düşmesin.)
181. Matematik · Kriptografi: Sezar şifresinden RSA’ya — Harf kaydırma ve yerine koyma şifreleri, harf sıklığı analiziyle kırılmaları (Türkçe metinde harf sıklıkları). Modüler aritmetik saatle görselleştirilir; Diffie–Hellman anahtar değişimi renk karışımıyla; RSA’da iki asalın çarpımını kurmak kolay, çarpanlara ayırmak zor. Anahtar uzunluğu büyüdükçe kırma süresinin patlaması. (47 Asal sayılar ile tekrara düşmesin; şifreleme ve kırma üzerinde dur.)

Kullanıcı 2 Ocak 2027 sabahı 2 Ocak önerilerinin hepsini seriye ekledi ("hepsini ekle"):

182. Astronomi · Kozmik uzaklık merdiveni: yıldızların uzaklığı nasıl ölçülür? — Dünya’nın yörüngesindeki altı aylık yer değiştirmeyle yakın yıldızların paralaksı; Henrietta Leavitt’in Sefeid değişen yıldızlarında periyot–parlaklık ilişkisi; Ia türü süpernovaların standart mum olması ve Hubble yasası. Her basamağın bir öncekine dayandığını, küçük bir hatanın merdivende nasıl büyüdüğünü görmek; Gaia verisiyle yakın yıldızlar ve Hubble sabiti gerginliği.
183. Fizik · Üç cisim problemi: sekiz figürü ve fırlatılan yıldızlar — Üç kütlenin kütleçekimiyle hareketi: Euler ve Lagrange’ın kararlı çözümleri, 1993’te bulunan sekiz figürü yörüngesi, Pisagor problemi (3-4-5 kütleli yıldızlardan birinin fırlatılması). Başlangıç koşulundaki milimetrelik farkın yörüngeyi nasıl değiştirdiği (kaos), hiyerarşik üçlü yıldızlar ve Kozai salınımı.
184. Optik · Yıldızlar neden göz kırpar? Atmosfer türbülansı ve uyarlamalı optik — Sıcak ve soğuk hava paketlerinin ışığı kırarak yıldız görüntüsünü titretmesi; Kolmogorov türbülansı, Fried parametresi ve görüş (seeing). Gezegenlerin neden daha az kırpıştığı, teleskop çapı büyüdükçe çözünürlüğün neden artmadığı ve uyarlamalı optiğin bükülen aynayla bunu nasıl düzelttiği; Erzurum’daki Doğu Anadolu Gözlemevi gibi yüksek ve kuru yerlerin seçilme nedeni.
185. Astronomi · Sarmal galaksiler: kollar neden sarılıp kaybolmaz? — Bir galakside iç kısımlar dış kısımlardan hızlı döndüğü için kolların birkaç turda sarılıp silinmesi gerekirdi (sarılma problemi). Lin ve Shu’nun yoğunluk dalgası kuramı: kollar trafik sıkışıklığı gibi yıldızların içinden geçtiği bir desendir; yeni yıldızların kollarda doğması. Düz dönme eğrisi ve karanlık madde ihtiyacı; Samanyolu’nda Güneş’in yeri.

Aynı sabah kullanıcı eski sayfalardaki güncel olmayan "yakında" kartlarının da bağlantıya çevrilmesini onayladı: 2/3 Ocak gecesi gece sonu adımında 05, 06, 08, 15, 17, 18, 19, 20, 23, 25 ve 27'de yayımlanmış konuları (16, 17, 18, 20, 22, 23, 24, 25, 26, 28, 29, 31, 33) gösteren kartlar bağlantı olacak (her sayfada yayındaki sürümün depoyla aynı olduğu önce denetlenir; 07'ye dokunulmaz).
