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

## Gece düzeni (paralel yapım)

- Simülasyonlar alt ajanlarla paralel hazırlanır: her ajana `AJAN-YONERGESI.md` ve konuya özel kısa bir not verilir; ajan yalnızca
  kendi `NN/` klasörüne, iki yazıya ve `static/bilim-lab/ekran/NN.jpg`'e dokunur, yayımlamaz ve commit etmez.
- Koordinatör her biten simülasyonu inceler (ekran görüntüsü, rapor), `NN/index.html`'i ana sayfa URL'siyle derler, artifact olarak
  yayımlar, downloads bildirir, sonra `python3 tools/bilim-lab/entegre.py ...` ile bağlar, `site.py` çalıştırır, commit + push eder.
- `site.py` yalnızca `links.json`'da yolu olan klasörleri derler; yapımı süren klasörlere dokunmaz.
- Aynı gece yapılan sayfalar birbirine "yakında" kartıyla atıf yaptıysa, hepsi bitince bu kartlar gerçek bağlantıya çevrilir.

## Konu listesinin devamı: 100–123 (18 Aralık 2026, kullanıcının onayıyla)

Zamanlanmış görevin prompt'undaki sıralı liste 99'da biter. Kullanıcı 18 Aralık 2026'da aşağıdaki 24 konuyu da seriye ekledi
(doğa ve matematik ağırlıklı; `hub/topics.js` ve `hub/data.js` içinde de var). 99'dan sonra listeyi bunlarla, aynı kurallarla sürdür;
prompt'taki "listedeki her şey yapıldıysa görevi kapat" adımı ancak 123 de bittiğinde uygulanır. Kullanıcının sonra onayladığı konular 124'ten itibaren eklenir.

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

## Kullanım sınırı (19 Aralık 2026'da eklendi)

18/19 Aralık gecesi altı ajan aynı anda çalışırken hesabın 5 saatlik kullanım sınırı doldu ve hepsi yarıda durdu; sınır sıfırlandığında
kimse onları sürdürmediği için simülasyonlar sabaha bitmedi. Bundan sonra:
- Aynı anda en fazla **3** ajan çalıştır (biri bitince sıradakini başlat).
- Bir ajan "usage limit / rate limit" hatasıyla durursa hata mesajındaki sıfırlanma saatini oku ve `send_later` ile o saatten
  birkaç dakika sonrasına kendine bir hatırlatma kur; hatırlatma gelince duran ajanları `SendMessage` ile kaldıkları yerden sürdür
  (yeni ajan başlatma; yaptıkları kayıtlı). Sabah raporunda durmayı ve gecikmeyi açıkça yaz.
