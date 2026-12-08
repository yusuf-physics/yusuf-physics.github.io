/* Kimya Simülatörü — madde veritabanı (1/2): asitler, bazlar, yükseltgenler
 * nfpa: [sağlık, yanıcılık, kararsızlık, özel]  ghs: piktogram numaraları  risk: 0–4
 * formlar: tip 'sol' (çözelti, mL, w = kütlece %, d = g/mL), 'saf' (saf sıvı, mL), 'kati' (g), 'gaz' (L)
 * havuz: 1 mol madde çözeltiye ne katar (güçlü iyonlar / asit-baz sistemleri / diğer türler)
 */
(function (root) {
  var V = root.KIMYA_VERI = root.KIMYA_VERI || {};
  var L = V.liste = V.liste || [];
  function K(o) { L.push(o); }

  /* =================== ASİTLER =================== */
  K({
    id: 'hcl', ad: 'Hidroklorik asit', diger: ['Tuz ruhu', 'Muriatik asit', 'Klorhidrik asit'], formul: 'HCl', kat: 'asit', mm: 36.46,
    gorunum: 'Renksiz ya da hafif sarımsı, keskin kokulu, derişikken havada beyaz duman çıkaran sıvı.',
    formlar: [
      { ad: 'Tuz ruhu (ev tipi, %15)', tip: 'sol', w: 15, d: 1.075, vars: 100 },
      { ad: 'Derişik (%37)', tip: 'sol', w: 37, d: 1.18, vars: 50, risk: 4, cp: 2.5 },
      { ad: 'Laboratuvar 1 M (%3,6)', tip: 'sol', w: 3.589, d: 1.016, vars: 100, risk: 2 }
    ],
    havuz: { ion: { Cl: 1 } }, isi: { H: -17.5, a: 2 },
    etiket: ['asit', 'asit-guclu', 'klorur', 'ucucu-asit'],
    nfpa: [3, 0, 1, 'COR'], ghs: ['05', '07'], h: ['H290', 'H314', 'H335'], risk: 3,
    sinir: { TWA: '2 ppm (tavan, ACGIH)', IDLH: '50 ppm' },
    kullanim: 'Kireç ve pas sökücüler, tuvalet ve fayans temizleyicileri ("tuz ruhu"), metal temizleme, havuz pH düşürücü, gıda ve ilaç sanayii. Midede de %0,5 civarında doğal olarak bulunur.',
    bilesim: 'Hidrojen klorür gazının (HCl) sudaki çözeltisidir. Suda tamamen H₃O⁺ ve Cl⁻ iyonlarına ayrışır; bu yüzden kuvvetli asittir. Ticari tuz ruhu %10–20, derişik laboratuvar asidi %36–38 HCl içerir. Sarı renk eser demir(III) safsızlığından gelir.',
    aciklama: 'Kuvvetli, uçucu, oksitleyici olmayan bir asittir. Karbonatları (kireç, mermer) köpürterek çözer, çinko-demir gibi metallerle hidrojen verir. Derişik çözelti HCl gazı buharlaştırır; nemli havayla birleşince beyaz asit sisi oluşur. Hipokloritle (çamaşır suyu) karışınca klor gazı çıkarır: evdeki kimyasal zehirlenmelerin en sık nedenidir.',
    zarar: ['Cildi ve gözü yakar; gözde kalıcı hasar ve körlük yapabilir.', 'Buharı burun, boğaz ve akciğerleri tahriş eder; öksürük, nefes darlığı, yüksek derişimde akciğer ödemi.', 'Yutulursa ağız, yemek borusu ve midede ağır yanık ve delinme.', 'Diş minesini aşındırır; metalleri paslandırır.'],
    korunma: ['Kimyasal gözlük ve nitril/neopren eldiven kullanın.', 'İyi havalandırılan yerde, kapalı alanda değil açık pencereyle çalışın.', 'Asla çamaşır suyu, klorlu ürünler veya metal tozlarıyla karıştırmayın.', 'Seyreltirken asidi suya ekleyin.'],
    ilkyardim: ['Cilt/göz: en az 15–20 dakika bol akan suyla yıkayın, kirli giysiyi çıkarın.', 'Solunum: temiz havaya çıkın; nefes darlığı varsa 112.', 'Yutma: kusturmayın; ağzı çalkalayın, bilinç açıksa küçük yudumlarla su verin, hemen 112 / 114 UZEM.'],
    depolama: 'Sıkı kapalı plastik (PE) kapta, serin ve havadar yerde; bazlardan, hipokloritlerden, metallerden ve oksitleyicilerden ayrı.',
    uyumsuz: 'Çamaşır suyu ve klorlu ürünler (Cl₂), permanganat (Cl₂), siyanür ve sülfürler (HCN, H₂S), aktif metaller (H₂), bazlar (ısı), formaldehit (kanserojen eter).'
  });
  K({
    id: 'h2so4', ad: 'Sülfürik asit', diger: ['Zaç yağı', 'Akü asidi', 'Vitriol'], formul: 'H2SO4', kat: 'asit', mm: 98.08,
    gorunum: 'Renksiz, kokusuz, yağ kıvamında ağır sıvı (derişikken yoğunluğu 1,84 g/mL).',
    formlar: [
      { ad: 'Akü asidi (%35)', tip: 'sol', w: 35, d: 1.26, vars: 100 },
      { ad: 'Derişik (%98)', tip: 'sol', w: 98, d: 1.84, vars: 20, risk: 4, cp: 1.42 },
      { ad: 'Asidik lavabo açıcı (%90)', tip: 'sol', w: 90, d: 1.81, vars: 30, risk: 4, cp: 1.5 },
      { ad: 'Laboratuvar 1 M (%9,3)', tip: 'sol', w: 9.3, d: 1.06, vars: 100, risk: 2 }
    ],
    havuz: { sys: { SO4: 1 } }, isi: { H: -74.7, a: 1.8 }, // Thomsen seyrelme ısısı
    etiket: ['asit', 'asit-guclu', 'dehidrate', 'oksitleyici-derisik', 'sulfat'],
    nfpa: [3, 0, 2, 'W'], ghs: ['05'], h: ['H290', 'H314'], risk: 4,
    sinir: { TWA: '0,2 mg/m³ (sis, ACGIH)', IDLH: '15 mg/m³' },
    kullanim: 'Kurşun-asit aküler, gübre üretimi (dünyada en çok üretilen kimyasal), petrol rafinasyonu, metal işleme, bazı lavabo açıcılar, deterjan ve boya üretimi.',
    bilesim: 'Bir kükürt, dört oksijen ve iki hidrojen atomundan oluşur. Kükürdün yakılıp SO₂\'ye, onun da katalizörle SO₃\'e yükseltgenip suda tutulmasıyla (kontakt yöntemi) üretilir. Birinci protonu tamamen, ikincisini kısmen (pKa ≈ 2) verir.',
    aciklama: 'Kuvvetli, iki protonlu bir asittir ve aynı zamanda güçlü bir su çekicidir (dehidrate edici). Şekeri, kâğıdı, pamuğu ve deriyi kömürleştirir. Suyla karışırken çok büyük ısı açığa çıkar: suyu aside dökmek ani kaynama ve asit sıçramasına yol açar. Derişik ve sıcakken yükseltgendir; bakırı çözer, SO₂ çıkarır.',
    zarar: ['Ciltte çok hızlı, derin kimyasal ve ısıl yanık; dokuyu kömürleştirir.', 'Gözde kalıcı körlük.', 'Sisi solunum yollarını ve dişleri tahrip eder; kronik maruziyette gırtlak kanseri riski (IARC Grup 1: kuvvetli inorganik asit sisleri).', 'Yutulması ölümcül olabilir.'],
    korunma: ['Yüz siperi + gözlük, asit dayanımlı eldiven ve önlük.', 'Daima ASİDİ SUYA ince akışla ve karıştırarak ekleyin.', 'Organik maddeler, şeker, kâğıt, metal tozları ve bazlardan uzak tutun.', 'Döküntüyü sodyum bikarbonatla yavaşça nötürleştirin.'],
    ilkyardim: ['Cilt: önce fazlasını kuru bezle hafifçe alıp hemen en az 20 dakika bol suyla yıkayın.', 'Göz: göz kapaklarını açık tutarak 20 dakika yıkayın, acil göz muayenesi.', 'Yutma: kusturmayın, ağzı çalkalayın, 112.'],
    depolama: 'Cam ya da uygun plastik kapta, kilitli ve alçak rafta; su, bazlar, organikler, nitratlar, klorat ve permanganatlardan ayrı.',
    uyumsuz: 'Su (sıçrama), bazlar, şeker ve organik maddeler (kömürleşme), permanganat (patlayıcı Mn₂O₇), klorür tuzları (HCl gazı), nitratlar (HNO₃ dumanı), hidrojen peroksit (piranha çözeltisi), siyanür/sülfürler, metal tozları.'
  });
  K({
    id: 'hno3', ad: 'Nitrik asit', diger: ['Kezzap', 'Kuvvetli su (aqua fortis)'], formul: 'HNO3', kat: 'asit', mm: 63.01,
    gorunum: 'Renksiz ya da sarımsı (ışıkta bozunup NO₂ oluşturduğu için), boğucu kokulu, havada dumanlanan sıvı.',
    formlar: [
      { ad: 'Derişik (%65)', tip: 'sol', w: 65, d: 1.39, vars: 30, risk: 4, cp: 2.6 },
      { ad: 'Seyreltik (%10)', tip: 'sol', w: 10, d: 1.054, vars: 100, risk: 3 }
    ],
    havuz: { ion: { NO3: 1 } }, isi: { H: -33.3, a: 1.5 },
    etiket: ['asit', 'asit-guclu', 'oksitleyici', 'oksitleyici-guclu', 'nitrat'],
    nfpa: [4, 0, 0, 'OX'], ghs: ['03', '05', '06'], h: ['H272', 'H290', 'H314', 'H331'], risk: 4,
    sinir: { TWA: '2 ppm', STEL: '4 ppm', IDLH: '25 ppm' },
    kullanim: 'Gübre (amonyum nitrat) üretimi, patlayıcı ve boya sanayii, metal dağlama ve temizleme, kuyumculukta altın ayarı testi ("mihenk taşı" asitleri).',
    bilesim: 'Bir azot, üç oksijen ve bir hidrojenden oluşur. Amonyağın platin katalizör üzerinde yakılmasıyla (Ostwald yöntemi) üretilir. Suda tamamen ayrışır; nitrat iyonu derişik ve asidik ortamda güçlü bir yükseltgendir.',
    aciklama: 'Hem kuvvetli asit hem güçlü yükseltgendir. Hidrojenden daha soy olan bakır ve gümüşü bile çözer ve bu sırada zehirli kahverengi NO₂ gazı çıkarır. Demir ve alüminyumu derişikken pasifleştirir. Ciltteki proteinlerle sarı renk verir (ksantoproteik tepkime). Organik maddeler, alkoller, terebentin ve aminlerle şiddetli ve patlayıcı tepkimeler verebilir. HCl ile 1:3 karışımı kral suyudur.',
    zarar: ['Cilt ve gözde ağır yanık; cildi sarıya boyar.', 'Buharı ve NO₂ dumanı akciğerde gecikmeli ödem yapar (belirtiler 4–24 saat sonra çıkabilir).', 'Yutulması ölümcüldür.', 'Organik maddelerle temasında yangın.'],
    korunma: ['Çeker ocak, yüz siperi, asit dayanımlı eldiven (butil/neopren).', 'Organik çözücüler, alkoller, metal tozları ve indirgenlerden uzak tutun.', 'Kapalı kapta ısıtmayın; ışıktan koruyun.'],
    ilkyardim: ['Cilt/göz: 20 dakika bol su.', 'Solunum: temiz hava; belirti olmasa bile 24 saat gözlem için doktora başvurun (gecikmeli ödem).', 'Yutma: kusturmayın, 112.'],
    depolama: 'Kahverengi cam şişede, serin, karanlık ve havadar; yanıcılar, organikler, bazlar ve metallerden ayrı.',
    uyumsuz: 'Alkoller, aseton, terebentin, organik maddeler (yangın/patlama), metaller (NOx), HCl (kral suyu), bazlar, sülfürler, siyanürler.'
  });
  K({
    id: 'h3po4', ad: 'Fosforik asit', diger: ['Ortofosforik asit', 'Pas sökücü'], formul: 'H3PO4', kat: 'asit', mm: 98.00,
    gorunum: 'Renksiz, kokusuz, şurup kıvamında sıvı.',
    formlar: [
      { ad: 'Pas sökücü / kireç çözücü (%20)', tip: 'sol', w: 20, d: 1.11, vars: 100 },
      { ad: 'Derişik (%85)', tip: 'sol', w: 85, d: 1.685, vars: 30, risk: 3, cp: 2.0 }
    ],
    havuz: { sys: { PO4: 1 } }, isi: { H: -11.7, a: 2 },
    etiket: ['asit', 'asit-orta', 'fosfat'],
    nfpa: [3, 0, 0, ''], ghs: ['05'], h: ['H290', 'H314'], risk: 2,
    sinir: { TWA: '1 mg/m³', STEL: '3 mg/m³', IDLH: '1000 mg/m³' },
    kullanim: 'Pas dönüştürücü ve sökücüler, kireç çözücüler, kola içecekleri (asitlik düzenleyici, ~%0,05), gübre, diş hekimliğinde mine dağlama, deterjanlar.',
    bilesim: 'Bir fosfor, dört oksijen ve üç hidrojen. Fosfat kayasının sülfürik asitle işlenmesiyle üretilir. Üç protonlu, orta kuvvette bir asittir (pKa 2,15 / 7,20 / 12,35).',
    aciklama: 'Oksitleyici olmayan, uçucu olmayan bir asittir; pası (demir oksit) suda çözünmeyen demir fosfata çevirerek yüzeyi korur. Seyreltik hâli görece güvenlidir ama derişik hâli aşındırıcıdır. Kalsiyum, demir ve alüminyumla çözünmeyen fosfatlar oluşturur.',
    zarar: ['Derişik çözelti cildi ve gözü yakar.', 'Seyreltik çözelti tahriş edicidir.', 'Yutulursa ağız ve sindirim yolunda yanık.'],
    korunma: ['Eldiven ve gözlük.', 'Çamaşır suyu ve siyanür/sülfür içeren maddelerle karıştırmayın.'],
    ilkyardim: ['Cilt/göz: 15 dakika bol su.', 'Yutma: ağzı çalkalayın, su için, kusturmayın; doktora başvurun.'],
    depolama: 'Kapalı plastik kapta; bazlar ve aktif metallerden ayrı.',
    uyumsuz: 'Bazlar (ısı), hipokloritler (Cl₂), aktif metaller (H₂), siyanür ve sülfürler.'
  });
  K({
    id: 'asetik', ad: 'Asetik asit (sirke)', diger: ['Sirke', 'Sirke ruhu', 'Etanoik asit', 'Glasiyel asetik asit'], formul: 'CH3COOH', kat: 'asit', mm: 60.05,
    gorunum: 'Renksiz, keskin sirke kokulu sıvı; saf hâli 16,6 °C\'de buz gibi donar ("glasiyel").',
    formlar: [
      { ad: 'Sofra sirkesi (%5)', tip: 'sol', w: 5, d: 1.005, vars: 100, risk: 1 },
      { ad: 'Temizlik sirkesi (%10)', tip: 'sol', w: 10, d: 1.013, vars: 100, risk: 1 },
      { ad: 'Sirke esansı (%25)', tip: 'sol', w: 25, d: 1.03, vars: 50, risk: 2 },
      { ad: 'Glasiyel (%99,8)', tip: 'saf', w: 99.8, d: 1.049, vars: 20, risk: 3, cp: 2.04 }
    ],
    havuz: { sys: { Ac: 1 } }, isi: { H: -1.5, a: 1 },
    etiket: ['asit', 'asit-zayif', 'organik', 'yanici-saf'],
    nfpa: [3, 2, 0, ''], ghs: ['02', '05'], h: ['H226', 'H314'], risk: 1,
    sinir: { TWA: '10 ppm', STEL: '15 ppm', IDLH: '50 ppm' },
    kullanim: 'Mutfakta sirke, kireç ve sabun kalıntısı temizliği, turşu, vinil asetat ve asetat lifleri üretimi, fotoğraf banyosu (durdurma banyosu).',
    bilesim: 'İki karbon, dört hidrojen, iki oksijen. Sirke, etil alkolün Acetobacter bakterilerince yükseltgenmesiyle oluşur; sanayide metanolün karbonillenmesiyle üretilir. Zayıf asittir (pKa 4,76): %5\'lik sirkenin pH\'ı yaklaşık 2,4\'tür.',
    aciklama: 'Zayıf ama gündelik hayatta en yaygın asittir. Karbonat ve bikarbonatla CO₂ köpürtür, kireci çözer. Seyreltik hâli zararsızdır; glasiyel hâli yanıcı ve aşındırıcıdır. Çamaşır suyuyla karışınca klor gazı çıkar; hidrojen peroksitle perasetik asit oluşturur.',
    zarar: ['Sirke: gözde yanma, uzun temasta ciltte tahriş.', 'Derişik/glasiyel: ağır cilt ve göz yanığı, keskin buhar solunum yolunu yakar.', 'Glasiyel asetik asit yanıcıdır (parlama noktası 39 °C).'],
    korunma: ['Derişik formlarda eldiven ve gözlük.', 'Çamaşır suyuyla asla karıştırmayın.', 'Glasiyel formu ısı kaynaklarından uzak tutun.'],
    ilkyardim: ['Göz: 15 dakika bol su.', 'Derişik yutma: kusturmayın, su için, 114 UZEM.'],
    depolama: 'Kapalı kapta, oksitleyicilerden ve bazlardan uzak.',
    uyumsuz: 'Hipokloritler (Cl₂), kuvvetli oksitleyiciler (kromat, permanganat, peroksitler, nitrik asit), bazlar.'
  });
  K({
    id: 'sitrik', ad: 'Sitrik asit (limon tuzu)', diger: ['Limon tuzu', 'E330'], formul: 'C6H8O7', kat: 'asit', mm: 192.12,
    gorunum: 'Beyaz, kokusuz kristal toz; ekşi tadı vardır.',
    formlar: [
      { ad: 'Katı (limon tuzu)', tip: 'kati', w: 100, vars: 20 },
      { ad: '%10 çözelti (kireç çözücü)', tip: 'sol', w: 10, d: 1.04, vars: 100 },
      { ad: 'Limon suyu (~%5)', tip: 'sol', w: 5, d: 1.03, vars: 100, risk: 0 }
    ],
    havuz: { sys: { Cit: 1 } }, isi: { H: 22, a: 10 },
    etiket: ['asit', 'asit-zayif', 'organik', 'gida'],
    nfpa: [2, 1, 0, ''], ghs: ['07'], h: ['H319'], risk: 1,
    sinir: {},
    kullanim: 'Gıdalarda ekşitici ve koruyucu, kireç çözücü (su ısıtıcısı, çamaşır makinesi), banyo bombaları (karbonatla), kozmetik, metal temizleme.',
    bilesim: 'Altı karbon, sekiz hidrojen, yedi oksijen. Doğada limon ve turunçgillerde bulunur; sanayide Aspergillus niger küfüyle şeker fermantasyonundan üretilir. Üç protonlu zayıf asittir.',
    aciklama: 'Gıda güvenliği yüksek, zayıf bir organik asittir. Kalsiyumu bağlayarak (şelatlama) kireci etkili çözer. Karbonatla köpürür. Yine de çamaşır suyuyla klor gazı çıkarır.',
    zarar: ['Toz ve derişik çözelti gözü tahriş eder.', 'Uzun temasta cilt tahrişi; diş minesini aşındırabilir.'],
    korunma: ['Gözle temastan kaçının.', 'Çamaşır suyuyla karıştırmayın.'],
    ilkyardim: ['Göz: 10–15 dakika su.'],
    depolama: 'Kuru, kapalı kapta.',
    uyumsuz: 'Hipokloritler (Cl₂), kuvvetli oksitleyiciler, bazlar, nitratlar.'
  });
  K({
    id: 'oksalik', ad: 'Oksalik asit', diger: ['Okzalik asit', 'Tuz ruhu yerine pas lekesi çıkarıcı', 'Kuzukulağı asidi'], formul: 'C2H2O4·2H2O', kat: 'asit', mm: 126.07,
    gorunum: 'Beyaz, kokusuz kristaller.',
    formlar: [{ ad: 'Katı (dihidrat)', tip: 'kati', w: 100, vars: 10 }, { ad: '%8 çözelti', tip: 'sol', w: 8, d: 1.03, vars: 100 }],
    havuz: { sys: { Ox: 1 } }, isi: { H: 35.5, a: 20 },
    etiket: ['asit', 'asit-orta', 'toksik', 'indirgen'],
    nfpa: [3, 1, 0, ''], ghs: ['05', '07'], h: ['H302', 'H312', 'H318'], risk: 2,
    sinir: { TWA: '1 mg/m³', STEL: '2 mg/m³', IDLH: '500 mg/m³' },
    kullanim: 'Pas ve mürekkep lekesi çıkarma, ahşap ağartma, mermer parlatma, arıcılıkta varroa mücadelesi, analitik kimya.',
    bilesim: 'En basit dikarboksilik asit: iki karbon, iki hidrojen, dört oksijen (+2 kristal suyu). Ispanak, pazı, kuzukulağı ve ravent yaprağında doğal olarak bulunur.',
    aciklama: 'Görece kuvvetli bir organik asittir (pKa₁ 1,25). Kalsiyumla çok az çözünen kalsiyum oksalat oluşturur: bu, böbrek taşlarının ana bileşenidir ve zehirlenmede kandaki kalsiyumu düşürür. Demir pasını çözünür demir oksalat kompleksine çevirir.',
    zarar: ['Yutulursa zehirlidir: kan kalsiyumunu düşürür (kas krampı, kalp ritim bozukluğu), böbrek hasarı yapar.', 'Gözde ağır hasar.', 'Ciltten emilebilir.'],
    korunma: ['Eldiven ve gözlük; tozunu solumayın.', 'Gıdalardan ayrı saklayın.'],
    ilkyardim: ['Yutma: süt veya kalsiyum içeren sıvı verilebilir, hemen 114 UZEM / 112.', 'Göz: 15 dakika su, doktor.'],
    depolama: 'Kapalı, etiketli kapta, gıdalardan uzak.',
    uyumsuz: 'Kuvvetli oksitleyiciler (permanganat, kloratlar), gümüş bileşikleri (patlayıcı gümüş oksalat), hipokloritler, bazlar.'
  });
  K({
    id: 'hf', ad: 'Hidroflorik asit', diger: ['Fluorhidrik asit', 'Cam asidi'], formul: 'HF', kat: 'asit', mm: 20.01,
    gorunum: 'Renksiz, keskin kokulu, dumanlanan sıvı.',
    formlar: [{ ad: 'Pas/jant temizleyici (%5)', tip: 'sol', w: 5, d: 1.02, vars: 50, risk: 4 }, { ad: 'Derişik (%48)', tip: 'sol', w: 48, d: 1.15, vars: 20, risk: 4 }],
    havuz: { sys: { F: 1 } }, isi: { H: -18, a: 2 },
    etiket: ['asit', 'asit-zayif', 'toksik', 'florur', 'cam-asindirir'],
    nfpa: [4, 0, 1, 'COR'], ghs: ['05', '06'], h: ['H300', 'H310', 'H330', 'H314'], risk: 4,
    sinir: { TWA: '0,5 ppm', STEL: '2 ppm (tavan)', IDLH: '30 ppm' },
    kullanim: 'Cam dağlama ve buzlama, yarı iletken (silisyum) işleme, paslanmaz çelik temizleme, bazı jant ve pas temizleyiciler, florlu kimyasalların üretimi.',
    bilesim: 'Bir hidrojen ve bir flor. Florit (CaF₂) minerali sülfürik asitle işlenerek üretilir. Kimyasal olarak zayıf asittir (pKa 3,17) ama biyolojik olarak en tehlikeli asitlerden biridir.',
    aciklama: 'Camı (silikatları) çözebilen tek yaygın asittir; bu yüzden plastik kapta saklanır. Zayıf asit olduğu için ciltte ilk anda acı vermeyebilir, ama florür iyonu dokuya derinlemesine işler, kalsiyum ve magnezyumu bağlar: kemik hasarı ve kalp ritim bozukluğuyla ölüme yol açabilir. Avuç içi büyüklüğünde derişik HF yanığı öldürücü olabilir.',
    zarar: ['Ağrısız başlayıp saatler sonra ortaya çıkan derin doku ve kemik hasarı.', 'Sistemik florür zehirlenmesi: kanda kalsiyum düşmesi, ölümcül aritmi.', 'Buharı akciğer ödemi yapar.'],
    korunma: ['Yalnızca eğitimli kişiler, çeker ocakta, HF\'ye dayanıklı eldiven (neopren/nitril çift kat) ve yüz siperiyle.', 'Ortamda kalsiyum glukonat jeli bulundurulmalı.', 'Cam kap kullanılmaz.'],
    ilkyardim: ['Cilt: 5 dakika bol su, ardından hemen kalsiyum glukonat jeli sürün ve 112\'yi arayın; belirti olmasa bile hastaneye gidin.', 'Göz: 15 dakika su, acil göz.', 'Yutma: kusturmayın, süt/kalsiyum verilebilir, 112.'],
    depolama: 'PE veya PTFE kapta, kilitli dolapta; cam, metal, bazlardan uzak.',
    uyumsuz: 'Cam ve silikatlar, metaller (H₂), bazlar, siyanürler, sülfürler, hipokloritler.'
  });
  K({
    id: 'formik', ad: 'Formik asit', diger: ['Karınca asidi', 'Metanoik asit'], formul: 'HCOOH', kat: 'asit', mm: 46.03,
    gorunum: 'Renksiz, çok keskin kokulu sıvı.',
    formlar: [{ ad: '%85', tip: 'sol', w: 85, d: 1.195, vars: 20, risk: 3 }, { ad: 'Kireç çözücü (%10)', tip: 'sol', w: 10, d: 1.02, vars: 100, risk: 2 }],
    havuz: { sys: { For: 1 } }, isi: { H: -0.9, a: 1 },
    etiket: ['asit', 'asit-zayif', 'organik', 'indirgen', 'yanici-saf'],
    nfpa: [3, 2, 0, ''], ghs: ['02', '05', '06'], h: ['H226', 'H302', 'H314', 'H331'], risk: 3,
    sinir: { TWA: '5 ppm', STEL: '10 ppm', IDLH: '30 ppm' },
    kullanim: 'Kireç çözücüler, deri tabaklama, tekstil boyama, hayvan yemi koruyucu, arıcılıkta varroa mücadelesi. Karınca ve ısırgan otundaki yakıcı maddedir.',
    bilesim: 'En basit karboksilik asit: bir karbon, iki hidrojen, iki oksijen. Asetik asitten yaklaşık 10 kat kuvvetlidir (pKa 3,75).',
    aciklama: 'Hem asit hem indirgen bir maddedir (aldehit grubu taşır). Derişik sülfürik asitle karbon monoksit (CO) gazı açığa çıkarır. Buharı yakıcıdır.',
    zarar: ['Cilt ve gözde ağır yanık.', 'Buharı solunum yolunu yakar.', 'Derişik H₂SO₄ ile ölümcül CO gazı.'],
    korunma: ['Eldiven, gözlük, havalandırma.', 'Oksitleyiciler ve derişik sülfürik asitle karıştırmayın.'],
    ilkyardim: ['Cilt/göz: 15–20 dakika su.', 'Solunum: temiz hava, 112.'],
    depolama: 'Havalandırmalı kapakla (bozunarak CO basıncı yapabilir), serin yerde.',
    uyumsuz: 'Oksitleyiciler, derişik sülfürik asit (CO), bazlar, hipokloritler.'
  });
  K({
    id: 'borik', ad: 'Borik asit', diger: ['Asit borik', 'Ortoborik asit'], formul: 'H3BO3', kat: 'asit', mm: 61.83,
    gorunum: 'Beyaz, kokusuz, kaygan kristal toz.',
    formlar: [{ ad: 'Katı', tip: 'kati', w: 100, vars: 10 }, { ad: 'Borik su (%3)', tip: 'sol', w: 3, d: 1.01, vars: 100, risk: 1 }],
    havuz: { sys: { Bor: 1 } }, isi: { H: 21.8, a: 20 },
    etiket: ['asit', 'asit-zayif', 'ureme-toksik'],
    nfpa: [2, 0, 0, ''], ghs: ['08'], h: ['H360FD'], risk: 2,
    sinir: { TWA: '2 mg/m³ (inhalable)', STEL: '6 mg/m³' },
    kullanim: 'Antiseptik (borik su), hamam böceği ve karınca zehiri, alev geciktirici, cam elyaf ve borosilikat cam (Türkiye dünyanın en büyük bor üreticisidir), nükleer santrallerde nötron soğurucu.',
    bilesim: 'Bir bor, üç oksijen, üç hidrojen. Boraks ya da kolemanit gibi bor minerallerinin asitle işlenmesiyle elde edilir. Proton vermez; suyun OH⁻ iyonunu bağlayarak çok zayıf asit gibi davranır (pKa 9,24).',
    aciklama: 'Çok zayıf bir asittir; aşındırıcı değildir. Ancak AB\'de üreme sistemine toksik (doğurganlığı ve doğmamış çocuğu etkileyebilir) olarak sınıflandırılmıştır. Gliserin ve şekerlerle birleşince asitliği artar.',
    zarar: ['Çocuklarda yutma/geniş yaralı cilde uygulama ile zehirlenme (kusma, kızarıklık, "haşlanmış ıstakoz" görünümü).', 'Üreme toksisitesi.'],
    korunma: ['Çocuklardan ve gıdalardan uzak tutun; hamilelikte maruziyetten kaçının.', 'Tozunu solumayın.'],
    ilkyardim: ['Yutma: 114 UZEM.', 'Göz: su ile yıkayın.'],
    depolama: 'Kuru, kapalı, etiketli kapta.',
    uyumsuz: 'Kuvvetli bazlar, potasyum, asetik anhidrit.'
  });
  K({
    id: 'askorbik', ad: 'Askorbik asit (C vitamini)', diger: ['C vitamini', 'E300'], formul: 'C6H8O6', kat: 'asit', mm: 176.12,
    gorunum: 'Beyaz ya da açık sarı kristal toz; ışık ve havada sararır.',
    formlar: [{ ad: 'Katı', tip: 'kati', w: 100, vars: 5 }, { ad: 'Efervesan tablet (1 g C vit. + bikarbonat)', tip: 'kati', w: 25, vars: 4, ekstra: { ion: { Na: 2.1 }, sys: { CO3: 2.1, Cit: 0.9 } } }],
    havuz: { sys: { Asc: 1 } }, isi: { H: 18, a: 15 },
    etiket: ['asit', 'asit-zayif', 'indirgen', 'gida', 'organik'],
    nfpa: [1, 1, 0, ''], ghs: [], h: [], risk: 0,
    sinir: {},
    kullanim: 'Vitamin takviyesi, gıda antioksidanı (meyve kararmasını önler), fotoğraf banyosu, iyot ve klor nötürleştirici (akvaryum, laboratuvar).',
    bilesim: 'Altı karbon, sekiz hidrojen, altı oksijen; glukozdan türeyen bir lakton. İnsan vücudu üretemez.',
    aciklama: 'Hem zayıf asit hem güçlü indirgen (antioksidan) bir maddedir. İyodu, kloru ve permanganatı renksizleştirir; demir(III)\'ü demir(II)\'ye indirger. Zararsızdır.',
    zarar: ['Çok yüksek dozda ishal, böbrek taşı eğilimi.'], korunma: ['Özel önlem gerekmez.'], ilkyardim: ['Göz: su ile yıkayın.'],
    depolama: 'Işıktan ve nemden koruyun.', uyumsuz: 'Kuvvetli oksitleyiciler (ısı, ama tehlikesiz miktarlarda), demir/bakır iyonları (bozunmayı hızlandırır).'
  });
  K({
    id: 'sulfamik', ad: 'Sülfamik asit', diger: ['Amidosülfonik asit', 'Kireç sökücü toz'], formul: 'H3NSO3', kat: 'asit', mm: 97.09,
    gorunum: 'Beyaz, kokusuz kristal toz.',
    formlar: [{ ad: 'Katı (kireç sökücü)', tip: 'kati', w: 100, vars: 20 }, { ad: '%10 çözelti', tip: 'sol', w: 10, d: 1.06, vars: 100 }],
    havuz: { sys: { Sulf: 1 } }, isi: { H: 19, a: 20 },
    etiket: ['asit', 'asit-guclu-katı'],
    nfpa: [2, 0, 0, ''], ghs: ['07'], h: ['H315', 'H319', 'H412'], risk: 2,
    sinir: {},
    kullanim: 'Kombi, kazan ve ısı eşanjörü kireç sökücüleri, kahve makinesi temizleyicileri, fayans temizleyiciler.',
    bilesim: 'Bir azot, bir kükürt, üç oksijen, üç hidrojen. Katı hâlde taşınabilen, neredeyse kuvvetli (pKa 1,0) bir asittir.',
    aciklama: 'Katı olduğu için tuz ruhuna göre daha güvenli taşınır, buhar çıkarmaz ama sudaki çözeltisi kuvvetli asidiktir. Çamaşır suyuyla klor, nitritlerle azot gazı ve ısı verir.',
    zarar: ['Göz ve cilt tahrişi; derişik çözelti yakıcı.'], korunma: ['Eldiven, gözlük.', 'Çamaşır suyuyla karıştırmayın.'], ilkyardim: ['Göz/cilt: 15 dakika su.'],
    depolama: 'Kuru, kapalı.', uyumsuz: 'Hipokloritler (Cl₂), nitritler, kuvvetli oksitleyiciler, bazlar, metaller.'
  });

  /* =================== BAZLAR =================== */
  K({
    id: 'naoh', ad: 'Sodyum hidroksit', diger: ['Kostik soda', 'Sud kostik', 'Lavabo açıcı', 'Lye'], formul: 'NaOH', kat: 'baz', mm: 40.00,
    gorunum: 'Beyaz pul, granül ya da çubuk; havadan nem çeker (higroskopik). Çözeltisi renksiz ve kaygandır.',
    formlar: [
      { ad: 'Katı (granül/pul)', tip: 'kati', w: 98, vars: 10, risk: 4 },
      { ad: 'Lavabo açıcı jel (%5)', tip: 'sol', w: 5, d: 1.06, vars: 100, risk: 3 },
      { ad: '%25 çözelti', tip: 'sol', w: 25, d: 1.27, vars: 50, risk: 4, cp: 3.3 },
      { ad: 'Laboratuvar 1 M (%3,9)', tip: 'sol', w: 3.846, d: 1.04, vars: 100, risk: 3 }
    ],
    havuz: { ion: { Na: 1 } }, isi: { H: -44.5, a: 4 },
    etiket: ['baz', 'baz-guclu', 'kostik'],
    nfpa: [3, 0, 1, 'ALK'], ghs: ['05'], h: ['H290', 'H314'], risk: 3,
    sinir: { TWA: '2 mg/m³ (tavan)', IDLH: '10 mg/m³' },
    kullanim: 'Lavabo ve gider açıcılar, fırın temizleyiciler, sabun yapımı, kâğıt ve tekstil, alüminyum üretimi, gıdada (pretzel, zeytin acılığını alma), biyodizel.',
    bilesim: 'Bir sodyum, bir oksijen, bir hidrojen. Tuzlu suyun elektroliziyle (klor-alkali yöntemi) klor gazıyla birlikte üretilir. Suda tamamen Na⁺ ve OH⁻ iyonlarına ayrışır.',
    aciklama: 'En yaygın kuvvetli bazdır. Yağları sabuna, saçı ve proteinleri sıvılaştırarak gideri açar. Çözünürken çok ısı verir. Alüminyum ve çinkoyla hidrojen gazı çıkarır. Bazik yanıklar asit yanıklarından daha derindir, çünkü baz dokuyu sabunlaştırarak ilerler (likefaksiyon nekrozu) ve ilk anda az acıtır.',
    zarar: ['Gözde çok hızlı, kalıcı körlük yapabilen hasar: en tehlikeli ev kimyasallarındandır.', 'Ciltte derin, kaygan his veren yanık.', 'Yutulursa yemek borusunda ağır yanık ve daralma.'],
    korunma: ['Mutlaka gözlük/yüz siperi ve eldiven.', 'Katıyı soğuk suya yavaşça ekleyin; sıcak suya ya da az suya katı dökmeyin.', 'Alüminyum kapta çözmeyin.'],
    ilkyardim: ['Göz: hemen, en az 30 dakika bol akan suyla yıkayın ve acil göz servisine gidin.', 'Cilt: kaygan his geçene kadar uzun süre su.', 'Yutma: kusturmayın, ağzı çalkalayın, 112.'],
    depolama: 'Sıkı kapalı plastik kapta, kuru; asitlerden, alüminyumdan ve çinkodan ayrı.',
    uyumsuz: 'Asitler (şiddetli ısı), alüminyum/çinko/kalay (H₂), amonyum tuzları (NH₃), klorlu çözücüler, şekerler (sıcakta CO).'
  });
  K({
    id: 'koh', ad: 'Potasyum hidroksit', diger: ['Potas kostik', 'Kostik potas'], formul: 'KOH', kat: 'baz', mm: 56.11,
    gorunum: 'Beyaz, nem çeken pul ya da granüller.',
    formlar: [{ ad: 'Katı', tip: 'kati', w: 90, vars: 10, risk: 4 }, { ad: '%45 çözelti', tip: 'sol', w: 45, d: 1.45, vars: 30, risk: 4, cp: 2.9 }],
    havuz: { ion: { K: 1 } }, isi: { H: -57.6, a: 4 },
    etiket: ['baz', 'baz-guclu', 'kostik'],
    nfpa: [3, 0, 1, 'ALK'], ghs: ['05', '07'], h: ['H290', 'H302', 'H314'], risk: 3,
    sinir: { TWA: '2 mg/m³ (tavan)' },
    kullanim: 'Sıvı sabun ve şampuan yapımı, alkalin pillerde elektrolit, biyodizel katalizörü, gübre, gıda katkısı (E525).',
    bilesim: 'Bir potasyum, bir oksijen, bir hidrojen. Potasyum klorürün elektroliziyle üretilir.',
    aciklama: 'Sodyum hidroksite çok benzer, ondan daha çözünür ve daha çok ısı verir. Potasyum sabunları yumuşak/sıvı olduğu için sıvı sabun yapımında kullanılır.',
    zarar: ['Ağır göz ve cilt yanıkları; yutulursa ölümcül olabilir.'], korunma: ['Gözlük, eldiven; katıyı yavaşça suya ekleyin.'], ilkyardim: ['Göz: 30 dakika su, acil.', 'Yutma: kusturmayın, 112.'],
    depolama: 'Sıkı kapalı, kuru plastik kap.', uyumsuz: 'Asitler, alüminyum/çinko, amonyum tuzları, nitro bileşikleri, klorlu çözücüler.'
  });
  K({
    id: 'nh3', ad: 'Amonyak çözeltisi', diger: ['Amonyum hidroksit', 'Nişadır ruhu', 'Ev amonyağı'], formul: 'NH3', kat: 'baz', mm: 17.03,
    gorunum: 'Renksiz, çok keskin ve göz yaşartıcı kokulu sıvı.',
    formlar: [
      { ad: 'Ev tipi temizlik amonyağı (%5)', tip: 'sol', w: 5, d: 0.977, vars: 100 },
      { ad: 'Derişik (%25)', tip: 'sol', w: 25, d: 0.91, vars: 50, risk: 3 }
    ],
    havuz: { sys: { NH4: 1 } }, isi: { H: -30.5, a: 3 },
    etiket: ['baz', 'baz-zayif', 'amonyak', 'ucucu-baz'],
    nfpa: [3, 1, 0, ''], ghs: ['05', '07', '09'], h: ['H314', 'H335', 'H400'], risk: 2,
    sinir: { TWA: '25 ppm', STEL: '35 ppm', IDLH: '300 ppm' },
    kullanim: 'Cam ve yüzey temizleyicileri, saç boyaları, fırın temizleyici, gübre (dünyadaki amonyağın %80\'i), soğutma sistemleri (R717).',
    bilesim: 'Bir azot ve üç hidrojen. Havadaki azot ve hidrojenin demir katalizör üzerinde yüksek basınçta birleştirilmesiyle (Haber-Bosch) üretilir. Suda kısmen NH₄⁺ ve OH⁻ verir (pKa NH₄⁺ = 9,25).',
    aciklama: 'Zayıf ama uçucu bir bazdır: çözeltiden sürekli gaz hâlinde buharlaşır. Çamaşır suyuyla karıştığında zehirli kloramin gazları, hatta patlayıcı azot triklorür oluşur. Derişik HCl buharıyla karşılaşınca beyaz amonyum klorür dumanı yapar. Bakır iyonlarıyla koyu lacivert kompleks verir.',
    zarar: ['Buharı gözü, burnu ve akciğeri tahriş eder; yüksek derişimde akciğer ödemi.', 'Derişik çözelti ağır göz ve cilt yanığı.', 'Sucul canlılar için çok toksik.'],
    korunma: ['Havalandırılmış ortamda kullanın.', 'ASLA çamaşır suyu, klorlu tabletler ve havuz kloruyla karıştırmayın.', 'Gözlük ve eldiven.'],
    ilkyardim: ['Solunum: temiz hava; nefes darlığında 112.', 'Göz: 20 dakika su.', 'Yutma: kusturmayın, 114/112.'],
    depolama: 'Serin yerde, sıkı kapalı (basınç yapabilir); asitlerden ve klorlu ürünlerden ayrı.',
    uyumsuz: 'Hipokloritler ve havuz kloru (kloraminler, NCl₃), halojenler, gümüş/cıva bileşikleri (patlayıcı tuzlar), asitler.'
  });
  K({
    id: 'caoh2', ad: 'Kalsiyum hidroksit', diger: ['Sönmüş kireç', 'Kireç kaymağı', 'Kireç suyu'], formul: 'Ca(OH)2', kat: 'baz', mm: 74.09,
    gorunum: 'Beyaz, ince toz; sudaki süspansiyonu "kireç sütü", berrak doygun çözeltisi "kireç suyu"dur.',
    formlar: [{ ad: 'Katı (sönmüş kireç)', tip: 'kati', w: 95, vars: 10 }, { ad: 'Kireç suyu (doygun, %0,16)', tip: 'sol', w: 0.16, d: 1.0, vars: 100, risk: 1 }],
    havuz: { ion: { Ca: 1 } }, isi: { H: -16.7, a: 50 },
    etiket: ['baz', 'baz-guclu', 'kalsiyum'],
    nfpa: [3, 0, 0, ''], ghs: ['05', '07'], h: ['H315', 'H318', 'H335'], risk: 2,
    sinir: { TWA: '5 mg/m³' },
    kullanim: 'İnşaat harcı ve badana, toprak asitliğini düzeltme, su arıtma, şeker rafinasyonu, kireç suyuyla CO₂ testi, bazı geleneksel gıdalarda (mısır nikstamalizasyonu).',
    bilesim: 'Bir kalsiyum, iki oksijen, iki hidrojen. Kireç taşının (CaCO₃) yakılmasıyla elde edilen sönmemiş kirecin (CaO) suyla söndürülmesiyle elde edilir.',
    aciklama: 'Suda az çözünen kuvvetli bir bazdır (doygun çözeltinin pH\'ı ≈ 12,4). Havadaki CO₂ ile yavaşça kalsiyum karbonata dönüşür: harç böyle sertleşir, kireç suyu CO₂ ile bulanıklaşır.',
    zarar: ['Gözde ağır hasar (inşaatta en sık göz kazası).', 'Cilt kuruması ve yanığı.', 'Tozu solunum yolunu tahriş eder.'],
    korunma: ['Gözlük ve eldiven; tozu solumayın.'], ilkyardim: ['Göz: hemen 20 dakika su, doktor.'],
    depolama: 'Kuru, kapalı torbada (havadan CO₂ çeker).', uyumsuz: 'Asitler, amonyum tuzları (NH₃), nitro bileşikleri, maleik anhidrit.'
  });
  K({
    id: 'cao', ad: 'Kalsiyum oksit', diger: ['Sönmemiş kireç', 'Kaymak taşı'], formul: 'CaO', kat: 'baz', mm: 56.08,
    gorunum: 'Beyaz-grimsi taş ya da toz.',
    formlar: [{ ad: 'Katı', tip: 'kati', w: 95, vars: 10, risk: 3 }],
    havuz: { sp: { CaO: 1 } },
    etiket: ['baz', 'baz-guclu', 'su-reaktif', 'kalsiyum'],
    nfpa: [3, 0, 1, 'W'], ghs: ['05', '07'], h: ['H315', 'H318', 'H335'], risk: 3,
    sinir: { TWA: '2 mg/m³', IDLH: '25 mg/m³' },
    kullanim: 'Kireç üretimi, çelik sanayii (cüruf), su ve atık arıtma, kendi kendini ısıtan yemek kapları.',
    bilesim: 'Bir kalsiyum, bir oksijen. Kireç taşının 900 °C\'nin üzerinde yakılmasıyla (CaCO₃ → CaO + CO₂) üretilir.',
    aciklama: 'Suyla büyük ısı vererek birleşir (sönme): az suyla 100 °C\'yi aşar, buhar çıkarır ve sıçrar. Kapalı kapta ıslanırsa basınç ve yangın riski oluşturur. Ürün kalsiyum hidroksittir.',
    zarar: ['Gözdeki nemle ısınarak hem kimyasal hem ısıl yanık.', 'Ciltte yanık; tozu solunum yolunu yakar.'],
    korunma: ['Gözlük, toz maskesi, eldiven.', 'Islanmayacak şekilde kuru saklayın.'], ilkyardim: ['Göz: önce görünen tanecikleri uzaklaştırıp bol suyla 20+ dakika yıkayın.'],
    depolama: 'Kesinlikle kuru, kapalı kapta; yanıcılardan uzak.', uyumsuz: 'Su (ısı), asitler, halojenler, borik asit.'
  });
  K({
    id: 'na2co3', ad: 'Sodyum karbonat', diger: ['Çamaşır sodası', 'Soda külü', 'Natron'], formul: 'Na2CO3', kat: 'baz', mm: 105.99,
    gorunum: 'Beyaz toz ya da kristal.',
    formlar: [{ ad: 'Katı (çamaşır sodası)', tip: 'kati', w: 99, vars: 10 }, { ad: '%10 çözelti', tip: 'sol', w: 10, d: 1.1, vars: 100 }],
    havuz: { ion: { Na: 2 }, sys: { CO3: 1 } }, isi: { H: -26.7, a: 15 },
    etiket: ['baz', 'baz-orta', 'karbonat'],
    nfpa: [2, 0, 0, ''], ghs: ['07'], h: ['H319'], risk: 1,
    sinir: {},
    kullanim: 'Çamaşır yumuşatma ve yağ çözme, cam üretimi (en büyük kullanım), havuzda pH yükseltme, deterjanlar, kâğıt üretimi.',
    bilesim: 'İki sodyum, bir karbon, üç oksijen. Solvay yöntemiyle tuz ve kireç taşından ya da trona mineralinden (Türkiye\'de Beypazarı) üretilir.',
    aciklama: 'Orta kuvvette bir bazdır (çözeltisinin pH\'ı ≈ 11,5). Sert sudaki kalsiyum ve magnezyumu karbonat olarak çöktürerek suyu yumuşatır. Asitlerle şiddetli CO₂ köpürmesi verir.',
    zarar: ['Göz tahrişi; derişik çözelti cildi kurutur.'], korunma: ['Gözlük, eldiven.'], ilkyardim: ['Göz: 15 dakika su.'],
    depolama: 'Kuru, kapalı.', uyumsuz: 'Asitler (CO₂ köpürmesi, kapalı kapta patlama), alüminyum tozu, flor.'
  });
  K({
    id: 'nahco3', ad: 'Sodyum bikarbonat', diger: ['Karbonat', 'Yemek sodası', 'Kabartma tozu bileşeni'], formul: 'NaHCO3', kat: 'baz', mm: 84.01,
    gorunum: 'Beyaz, ince toz; hafif tuzlu tat.',
    formlar: [{ ad: 'Katı (karbonat)', tip: 'kati', w: 100, vars: 10 }, { ad: 'Doygun çözelti (%8)', tip: 'sol', w: 8, d: 1.06, vars: 100 }],
    havuz: { ion: { Na: 1 }, sys: { CO3: 1 } }, isi: { H: 16.7, a: 30 },
    etiket: ['baz', 'baz-zayif', 'karbonat', 'gida'],
    nfpa: [1, 0, 0, ''], ghs: [], h: [], risk: 0,
    sinir: {},
    kullanim: 'Hamur kabartma, mide ekşimesi (antasit), koku giderme, hafif aşındırıcı temizlik, yangın söndürücü tozları, asit döküntülerini nötürleştirme.',
    bilesim: 'Bir sodyum, bir hidrojen, bir karbon, üç oksijen. Amfoterdir: hem asitlerle hem bazlarla tepkime verir. Çözeltisinin pH\'ı ≈ 8,3.',
    aciklama: 'Gündelik hayatın en güvenli kimyasallarındandır. Asitlerle CO₂ köpürür (sirke + karbonat volkanı). 50 °C\'nin üzerinde ısıtılınca kendisi de CO₂ verir; bu yüzden kek kabartır.',
    zarar: ['Çok yüksek miktarda yutma: metabolik alkaloz, mide gerilmesi.'], korunma: ['Özel önlem gerekmez.'], ilkyardim: ['Göz: su ile yıkayın.'],
    depolama: 'Kuru yerde.', uyumsuz: 'Asitler (CO₂ – kapalı kapta basınç).'
  });
  K({
    id: 'mgoh2', ad: 'Magnezyum hidroksit', diger: ['Magnezya sütü'], formul: 'Mg(OH)2', kat: 'baz', mm: 58.32,
    gorunum: 'Beyaz toz; sudaki süspansiyonu süt görünümündedir.',
    formlar: [{ ad: 'Magnezya sütü (%8 süspansiyon)', tip: 'sol', w: 8, d: 1.07, vars: 50 }, { ad: 'Katı', tip: 'kati', w: 100, vars: 5 }],
    havuz: { ion: { Mg: 1 } },
    etiket: ['baz', 'baz-zayif', 'antasit'],
    nfpa: [1, 0, 0, ''], ghs: [], h: [], risk: 0, sinir: {},
    kullanim: 'Mide asidi giderici (antasit), müshil, alev geciktirici dolgu, atık su nötürleştirme.',
    bilesim: 'Bir magnezyum, iki oksijen, iki hidrojen. Deniz suyundaki magnezyumun kireçle çöktürülmesiyle üretilir.',
    aciklama: 'Suda çok az çözündüğü için güvenli bir bazdır (pH ≈ 10,5). Mide asidini nötürleştirir ama kendisi aşındırıcı değildir.',
    zarar: ['Fazla kullanımda ishal; böbrek yetmezliğinde magnezyum birikimi.'], korunma: ['Özel önlem gerekmez.'], ilkyardim: ['—'],
    depolama: 'Kapalı.', uyumsuz: 'Kuvvetli asitler (ısı).'
  });
  K({
    id: 'tsp', ad: 'Trisodyum fosfat', diger: ['TSP', 'Fosfatlı temizleyici'], formul: 'Na3PO4', kat: 'baz', mm: 163.94,
    gorunum: 'Beyaz granül ya da kristal.',
    formlar: [{ ad: 'Katı', tip: 'kati', w: 100, vars: 10 }],
    havuz: { ion: { Na: 3 }, sys: { PO4: 1 } }, isi: { H: -59, a: 30 },
    etiket: ['baz', 'baz-guclu', 'fosfat'],
    nfpa: [2, 0, 0, ''], ghs: ['05', '07'], h: ['H315', 'H318'], risk: 2, sinir: {},
    kullanim: 'Boya öncesi yüzey yağ temizliği, eski tip deterjanlar (çevre nedeniyle sınırlandı), gıda katkısı (E339 grubu).',
    bilesim: 'Üç sodyum, bir fosfor, dört oksijen. Fosforik asidin sodyum karbonat ve NaOH ile nötürleştirilmesiyle elde edilir.',
    aciklama: 'Kuvvetli bazik (pH ≈ 12) ve yağ çözücü bir tuzdur. Fosfatlar göl ve nehirlerde aşırı yosunlaşmaya (ötrofikasyon) yol açtığından deterjanlarda sınırlandırılmıştır.',
    zarar: ['Göz hasarı, cilt tahrişi.'], korunma: ['Eldiven, gözlük.'], ilkyardim: ['Göz: 20 dakika su.'],
    depolama: 'Kuru, kapalı.', uyumsuz: 'Asitler, alüminyum ve çinko yüzeyler.'
  });
  K({
    id: 'boraks', ad: 'Boraks', diger: ['Sodyum tetraborat', 'Tenekar'], formul: 'Na2B4O7·10H2O', kat: 'baz', mm: 381.37,
    gorunum: 'Beyaz, yumuşak kristaller ya da toz.',
    formlar: [{ ad: 'Katı', tip: 'kati', w: 100, vars: 10 }],
    havuz: { ion: { Na: 2 }, sys: { Bor: 4 } }, isi: { H: 110, a: 200 },
    etiket: ['baz', 'baz-zayif', 'ureme-toksik'],
    nfpa: [1, 0, 0, ''], ghs: ['08'], h: ['H360FD'], risk: 1, sinir: { TWA: '2 mg/m³' },
    kullanim: 'Slaym yapımı (PVA tutkalıyla), çamaşır güçlendirici, kaynak ve lehim pastası, cam ve seramik sırları, böcek ilacı.',
    bilesim: 'İki sodyum, dört bor, yedi oksijen ve on kristal suyu. Türkiye\'de Kırka\'da (Eskişehir) çıkarılan tinkal mineralinden üretilir.',
    aciklama: 'Hafif bazik (pH ≈ 9,2) bir tampon tuzdur. Borat iyonları PVA zincirlerini çapraz bağlayarak slaym oluşturur. AB\'de üreme toksisitesi nedeniyle sınıflandırılmıştır.',
    zarar: ['Yutulursa bulantı, kusma; uzun süreli yüksek maruziyette üreme toksisitesi.'], korunma: ['Çocukların elle uzun süre oynaması sınırlandırılmalı, eller yıkanmalı.'], ilkyardim: ['Yutma: 114 UZEM.'],
    depolama: 'Kuru, çocuklardan uzak.', uyumsuz: 'Kuvvetli asitler, metal tozları.'
  });
  K({
    id: 'silikat', ad: 'Sodyum silikat', diger: ['Su camı', 'Sıvı cam'], formul: 'Na2SiO3', kat: 'baz', mm: 122.06,
    gorunum: 'Renksiz, şurup kıvamında sıvı ya da beyaz toz.',
    formlar: [{ ad: 'Su camı (%35)', tip: 'sol', w: 35, d: 1.38, vars: 50 }],
    havuz: { ion: { Na: 2 }, sys: { Sil: 1 } },
    etiket: ['baz', 'baz-guclu'],
    nfpa: [2, 0, 0, ''], ghs: ['05', '07'], h: ['H315', 'H318', 'H335'], risk: 2, sinir: {},
    kullanim: 'Yapıştırıcı, çimento ve beton katkısı, yumurta koruma (eski yöntem), deterjan, döküm kalıpları, "kimyasal bahçe" deneyi.',
    bilesim: 'İki sodyum, bir silisyum, üç oksijen (değişken oranlı). Kumun sodyum karbonatla eritilmesiyle üretilir.',
    aciklama: 'Kuvvetli bazik bir tuzdur. Asitle karıştırılınca silika jeli çöker. Metal tuzu kristalleri atılınca renkli "kimyasal bahçe" yapıları büyür.',
    zarar: ['Göz hasarı, cilt tahrişi.'], korunma: ['Gözlük, eldiven.'], ilkyardim: ['Göz: 20 dakika su.'],
    depolama: 'Kapalı.', uyumsuz: 'Asitler (jel + ısı), alüminyum ve çinko.'
  });
  K({
    id: 'sabun', ad: 'Sabun (sodyum stearat)', diger: ['Kalıp sabun', 'Arap sabunu'], formul: 'C18H35NaO2', kat: 'baz', mm: 306.46,
    gorunum: 'Beyaz-krem katı; çözeltisi bulanık ve köpüklü.',
    formlar: [{ ad: 'Sabun çözeltisi (%2)', tip: 'sol', w: 2, d: 1.0, vars: 100 }, { ad: 'Katı (rende)', tip: 'kati', w: 90, vars: 10 }],
    havuz: { ion: { Na: 1 }, sys: { Fat: 1 } },
    etiket: ['baz', 'baz-zayif', 'yuzey-aktif', 'organik'],
    nfpa: [1, 1, 0, ''], ghs: [], h: [], risk: 0, sinir: {},
    kullanim: 'Temizlik ve kişisel bakım.',
    bilesim: 'Uzun bir hidrokarbon zinciri (yağ asidi) ve sodyum iyonu. Hayvansal ya da bitkisel yağların NaOH ile sabunlaştırılmasıyla üretilir.',
    aciklama: 'Bir ucu suyu, diğer ucu yağı seven molekülleri yağı misel adı verilen kürecikler içine alarak suyla taşınmasını sağlar. Hafif bazik (pH 9–10). Sert sudaki Ca²⁺/Mg²⁺ ile çözünmeyen "kireç sabunu" tortusu yapar; asitle yağ asidi olarak çöker.',
    zarar: ['Göz tahrişi.'], korunma: ['—'], ilkyardim: ['Göz: su ile yıkayın.'],
    depolama: '—', uyumsuz: 'Asitler (yağ asidi ayrılır), sert su.'
  });

  /* =================== YÜKSELTGENLER =================== */
  K({
    id: 'naocl', ad: 'Sodyum hipoklorit (çamaşır suyu)', diger: ['Çamaşır suyu', 'Javel suyu', 'Ağartıcı', 'Klor'], formul: 'NaOCl', kat: 'oksitleyici', mm: 74.44,
    gorunum: 'Açık sarı-yeşil, klor kokulu sıvı.',
    formlar: [
      { ad: 'Çamaşır suyu (%5)', tip: 'sol', w: 5, d: 1.08, vars: 100, ekstra: { ion: { Na: 1.03, Cl: 0.95 } } },
      { ad: 'Sanayi tipi (%12,5)', tip: 'sol', w: 12.5, d: 1.2, vars: 100, risk: 3, ekstra: { ion: { Na: 1.03, Cl: 0.95 } } },
      { ad: 'Kalın kıvamlı (jel, %4,5)', tip: 'sol', w: 4.5, d: 1.07, vars: 100, ekstra: { ion: { Na: 1.1, Cl: 0.95 }, sp: { deterjan: 0.15 } } }
    ],
    havuz: { ion: { Na: 1 }, sys: { OCl: 1 } },
    etiket: ['oksitleyici', 'hipoklorit', 'baz', 'baz-orta'],
    nfpa: [3, 0, 1, 'OX'], ghs: ['05', '09'], h: ['H290', 'H314', 'H400', 'EUH031'], risk: 2,
    sinir: { TWA: 'klor olarak 0,5 ppm' },
    kullanim: 'Çamaşır ağartma, yüzey dezenfeksiyonu, içme ve havuz suyu dezenfeksiyonu, küf giderme.',
    bilesim: 'Bir sodyum, bir oksijen, bir klor. Klor gazının sodyum hidroksit çözeltisinde tutulmasıyla üretilir (Cl₂ + 2NaOH → NaOCl + NaCl + H₂O); bu yüzden çamaşır suyunda yaklaşık eşit mol NaCl ve kararlılık için bir miktar NaOH de bulunur (pH 11–13).',
    aciklama: 'Hipoklorit, mikropların protein ve zarlarını yükseltgeyerek öldürür. Çözelti bazik tutulduğu sürece kararlıdır. Asitle (tuz ruhu, sirke, kireç çözücü) karışınca KLOR GAZI; amonyak, amonyum tuzları veya idrarla KLORAMİN gazları; alkol ve asetonla kloroform oluşturur. Isı ve güneş ışığında bozunur.',
    zarar: ['Cilt ve gözde yanık ve tahriş.', 'Asit ya da amonyakla karıştırılınca ölümcül olabilen gazlar.', 'Yutulursa ağız-yemek borusu yanığı.', 'Sucul canlılar için çok toksik.'],
    korunma: ['Başka hiçbir temizlik ürünüyle karıştırmayın; yalnızca suyla seyreltin.', 'Eldiven kullanın, ortamı havalandırın.', 'Asitli ürünle temizlik yapılan yüzeyi önce iyice durulayın.'],
    ilkyardim: ['Gaz solunduysa hemen açık havaya çıkın, 112; öksürük ve göğüs sıkışması saatler sonra artabilir.', 'Göz: 15–20 dakika su.', 'Yutma: kusturmayın, su için, 114 UZEM.'],
    depolama: 'Serin, karanlık yerde, orijinal kapağı (havalandırmalı) ile; asitlerden ve amonyaktan uzak, çocukların ulaşamayacağı yerde.',
    uyumsuz: 'Asitler (Cl₂), amonyak/amonyum/üre (kloraminler, NCl₃), aseton ve alkoller (kloroform), hidrojen peroksit (O₂ + ısı), metaller (bozunma), indirgenler.'
  });
  K({
    id: 'caocl2', ad: 'Kalsiyum hipoklorit (havuz kloru)', diger: ['Havuz kloru (granül)', 'Kireç kaymağı klorlu', 'Kloraminli toz'], formul: 'Ca(OCl)2', kat: 'oksitleyici', mm: 142.98,
    gorunum: 'Beyaz granül ya da tablet; güçlü klor kokulu.',
    formlar: [{ ad: 'Havuz kloru (%65 aktif)', tip: 'kati', w: 65, vars: 10, risk: 4 }],
    havuz: { ion: { Ca: 1 }, sys: { OCl: 2 } }, isi: { H: -15, a: 20 },
    etiket: ['oksitleyici', 'oksitleyici-guclu', 'hipoklorit', 'baz'],
    nfpa: [3, 0, 1, 'OX'], ghs: ['03', '05', '07', '09'], h: ['H272', 'H302', 'H314', 'H400', 'EUH031'], risk: 4,
    sinir: {},
    kullanim: 'Havuz ve su deposu dezenfeksiyonu, büyük ölçekli ağartma, acil durum su arıtma.',
    bilesim: 'Bir kalsiyum, iki oksijen, iki klor. Klor gazının kireç sütünden geçirilmesiyle üretilir. %65–70 aktif klor içerir.',
    aciklama: 'Çok güçlü bir yükseltgendir. Katı hâlde yağ, gliserin, fren hidroliği, alkol, kâğıt, talaş gibi organik maddelerle temas ederse kendiliğinden ısınıp tutuşabilir. Az suyla ıslanması ısı ve klor açığa çıkarır. Asitlerle klor, amonyum bileşikleriyle patlayıcı azot triklorür verir.',
    zarar: ['Ağır cilt ve göz yanığı.', 'Organiklerle yangın/patlama.', 'Klor gazı açığa çıkabilir.'],
    korunma: ['Daima SUYA kloru ekleyin, klora su eklemeyin.', 'Trikloroizosiyanürik asit (tablet klor) ile ASLA karıştırmayın: patlama.', 'Organik maddelerden, asitlerden uzak, kuru tutun.'],
    ilkyardim: ['Cilt/göz: 20 dakika su.', 'Solunum: temiz hava, 112.'],
    depolama: 'Kuru, serin, orijinal kapta; yağlar, asitler, amonyak ve diğer havuz kimyasallarından ayrı.',
    uyumsuz: 'Organik maddeler (yangın), asitler (Cl₂), amonyum bileşikleri/üre (NCl₃), trikloroizosiyanürik asit (patlama), az miktarda su.'
  });
  K({
    id: 'tcca', ad: 'Trikloroizosiyanürik asit (tablet klor)', diger: ['TCCA', 'Havuz klor tableti', '90\'lık klor'], formul: 'C3Cl3N3O3', kat: 'oksitleyici', mm: 232.41,
    gorunum: 'Beyaz tablet ya da granül; klor kokulu.',
    formlar: [{ ad: 'Tablet/granül (%90 aktif)', tip: 'kati', w: 99, vars: 10, risk: 4 }],
    havuz: { sys: { OCl: 3, Cya: 1 } },
    etiket: ['oksitleyici', 'oksitleyici-guclu', 'hipoklorit', 'asit'],
    nfpa: [3, 0, 2, 'OX'], ghs: ['03', '07', '09'], h: ['H272', 'H302', 'H319', 'H335', 'H410', 'EUH031'], risk: 4, sinir: {},
    kullanim: 'Havuz ve spa suyu dezenfeksiyonu (yavaş çözünen tabletler), tuvalet tabletleri.',
    bilesim: 'Siyanürik asit halkasına bağlı üç klor atomu. Suda yavaşça hipokloröz aside (HOCl) ve siyanürik aside ayrışır; siyanürik asit kloru güneşten korur.',
    aciklama: 'Asidik karakterli, güçlü bir klor kaynağıdır. Kalsiyum hipokloritle karışırsa şiddetli ısınma, yangın ve patlama olur: havuz işletmelerindeki ciddi kazaların başlıca nedenidir. Amonyum tuzları ve üreyle patlayıcı NCl₃ oluşturur.',
    zarar: ['Göz tahrişi, solunum yolu tahrişi; nemle klor gazı çıkar.'], korunma: ['Kalsiyum hipoklorit, amonyak ve asitlerden kesinlikle ayrı tutun; ayrı kepçe kullanın.'], ilkyardim: ['Solunum: temiz hava.', 'Göz: 15 dakika su.'],
    depolama: 'Kuru, serin, ayrı dolapta.', uyumsuz: 'Kalsiyum hipoklorit (patlama), amonyak/amonyum/üre (NCl₃), az su, organikler, bazlar.'
  });
  K({
    id: 'h2o2', ad: 'Hidrojen peroksit', diger: ['Oksijenli su', 'Perhidrol', 'Saç açıcı'], formul: 'H2O2', kat: 'oksitleyici', mm: 34.01,
    gorunum: 'Renksiz, kokusuz ya da hafif keskin kokulu sıvı.',
    formlar: [
      { ad: 'Oksijenli su (%3)', tip: 'sol', w: 3, d: 1.0, vars: 100, risk: 1 },
      { ad: 'Saç açıcı / ağartıcı (%12)', tip: 'sol', w: 12, d: 1.04, vars: 50, risk: 2 },
      { ad: 'Perhidrol (%35)', tip: 'sol', w: 35, d: 1.13, vars: 30, risk: 4 }
    ],
    havuz: { sys: { H2O2: 1 } }, isi: { H: -3.4, a: 2 },
    etiket: ['oksitleyici', 'peroksit'],
    nfpa: [3, 0, 1, 'OX'], ghs: ['03', '05', '07'], h: ['H271', 'H302', 'H314', 'H332'], risk: 2,
    sinir: { TWA: '1 ppm', IDLH: '75 ppm' },
    kullanim: 'Yara temizliği (%3), saç ağartma, diş beyazlatma, kâğıt ve tekstil ağartma, oksijenli çamaşır ağartıcılar, akvaryum, roket yakıtı (%90+).',
    bilesim: 'İki hidrojen ve iki oksijen (O–O bağı). Antrakinon yöntemiyle üretilir. Kararlılık için eser miktarda fosfat/kalay stabilizatörleri içerir.',
    aciklama: 'Yavaşça su ve oksijene bozunur; ışık, ısı, metal iyonları, mangan dioksit, iyodür ve katalaz enzimi (kan, maya, patates) bozunmayı çok hızlandırır. %3\'lük çözelti görece zararsızdır; %30 ve üzeri ciltte beyaz yanıklar yapar ve organik maddelerle tutuşabilir. Asetonla ve asitle birlikte patlayıcı organik peroksitler oluşabilir.',
    zarar: ['%3: göz tahrişi.', '%30+: ağır cilt/göz yanığı, organiklerle yangın, kapalı kapta basınç patlaması.', 'Yutulursa mide içinde oksijen çıkararak gaz embolisi.'],
    korunma: ['Yüksek derişimlerde yüz siperi, eldiven.', 'Havalandırmalı kapakla, karanlıkta saklayın.', 'Metal tozları, organik çözücüler, aseton ve çamaşır suyuyla karıştırmayın.'],
    ilkyardim: ['Cilt/göz: 15–20 dakika su.', 'Yutma: kusturmayın, 114/112.'],
    depolama: 'Serin, karanlık, havalandırmalı kapaklı orijinal kapta.',
    uyumsuz: 'Metaller ve iyonları, MnO₂, KI, permanganat, çamaşır suyu, aseton/organik maddeler (patlayıcı peroksitler), indirgenler, bazlar.'
  });
  K({
    id: 'kmno4', ad: 'Potasyum permanganat', diger: ['Permanganat', 'Hipermangan'], formul: 'KMnO4', kat: 'oksitleyici', mm: 158.03,
    gorunum: 'Koyu mor-siyah, metalik parlak kristaller; çözeltisi yoğun mor.',
    formlar: [{ ad: 'Katı', tip: 'kati', w: 99, vars: 2, risk: 3 }, { ad: 'Seyreltik (%0,1, antiseptik)', tip: 'sol', w: 0.1, d: 1.0, vars: 100, risk: 1 }, { ad: '%5 çözelti', tip: 'sol', w: 5, d: 1.03, vars: 50 }],
    havuz: { ion: { K: 1, MnO4: 1 } }, isi: { H: 43.6, a: 50 },
    etiket: ['oksitleyici', 'oksitleyici-guclu', 'permanganat'],
    nfpa: [1, 0, 0, 'OX'], ghs: ['03', '07', '09', '08'], h: ['H272', 'H302', 'H361d', 'H410'], risk: 3, sinir: { TWA: 'Mn olarak 0,2 mg/m³' },
    kullanim: 'Su arıtma (demir/mangan giderme), seyreltik antiseptik banyolar (dermatoloji), meyve-sebze dezenfeksiyonu (eski yöntem), analitik kimya, akvaryum.',
    bilesim: 'Bir potasyum, bir mangan, dört oksijen. Mangan +7 yükseltgenme basamağındadır.',
    aciklama: 'Çok güçlü yükseltgendir. Asidik ortamda renksiz Mn²⁺\'ye, nötr ortamda kahverengi MnO₂\'ye indirgenir. Gliserin ve etilen glikol gibi organiklerle kendiliğinden tutuşur; derişik sülfürik asitle patlayıcı Mn₂O₇ oluşturur; derişik HCl ile klor gazı verir. Cildi kahverengiye boyar.',
    zarar: ['Katı/derişik çözelti cilt ve gözde yanık.', 'Yutulursa ağır yanık ve sistemik toksisite.', 'Organiklerle yangın.'],
    korunma: ['Gliserin, alkoller, şeker, kâğıt ve asitlerden uzak tutun.', 'Eldiven ve gözlük.'], ilkyardim: ['Göz/cilt: 15 dakika su.', 'Yutma: 112.'],
    depolama: 'Kuru, kapalı, organik maddelerden ve asitlerden ayrı.',
    uyumsuz: 'Gliserin, etilen glikol, alkoller, aseton (yangın), derişik H₂SO₄ (patlama), HCl (Cl₂), peroksitler, indirgenler, metal tozları.'
  });
  K({
    id: 'k2cr2o7', ad: 'Potasyum dikromat', diger: ['Dikromat'], formul: 'K2Cr2O7', kat: 'oksitleyici', mm: 294.18,
    gorunum: 'Parlak turuncu kristaller.',
    formlar: [{ ad: 'Katı', tip: 'kati', w: 99, vars: 2, risk: 4 }, { ad: '%5 çözelti', tip: 'sol', w: 5, d: 1.035, vars: 50, risk: 4 }],
    havuz: { ion: { K: 2, Cr2O7: 1 } }, isi: { H: 69.7, a: 100 },
    etiket: ['oksitleyici', 'oksitleyici-guclu', 'toksik', 'kanserojen', 'agir-metal'],
    nfpa: [4, 0, 1, 'OX'], ghs: ['03', '05', '06', '08', '09'], h: ['H272', 'H301', 'H312', 'H314', 'H317', 'H330', 'H334', 'H340', 'H350', 'H360FD', 'H372', 'H410'], risk: 4,
    sinir: { TWA: 'Cr(VI) olarak 0,0002 mg/m³ (ACGIH)', IDLH: 'Cr(VI) 15 mg/m³' },
    kullanim: 'Eski yöntem deri tabaklama, metal kaplama, analitik kimya, eski alkol ölçüm tüpleri. Pek çok ülkede kullanımı kısıtlanmıştır.',
    bilesim: 'İki potasyum, iki krom, yedi oksijen. Krom +6 yükseltgenme basamağındadır.',
    aciklama: 'Güçlü yükseltgen ve kanıtlanmış insan kanserojenidir (Cr(VI)). Asidik ortamda yeşil Cr³⁺\'e indirgenir; bazik ortamda sarı kromata dönüşür. Ciltte alerji ve derin, iyileşmeyen yaralar yapar.',
    zarar: ['Kanser (akciğer), genetik hasar, üreme toksisitesi.', 'Ciltte ülser ve alerji.', 'Yutulursa ölümcül.'],
    korunma: ['Ev ortamında kullanılmamalıdır; laboratuvarda çeker ocak, eldiven, maske.'], ilkyardim: ['Cilt: bol su, doktor.', 'Yutma/solunum: 112.'],
    depolama: 'Kilitli, kanserojen dolabında.', uyumsuz: 'Organikler, indirgenler, hidrazin, metal tozları.'
  });
  K({
    id: 'kno3', ad: 'Potasyum nitrat', diger: ['Güherçile', 'Salpetre', 'E252'], formul: 'KNO3', kat: 'oksitleyici', mm: 101.10,
    gorunum: 'Beyaz, kokusuz kristaller.',
    formlar: [{ ad: 'Katı (gübre)', tip: 'kati', w: 99, vars: 10 }],
    havuz: { ion: { K: 1, NO3: 1 } }, isi: { H: 34.9, a: 30 },
    etiket: ['oksitleyici', 'nitrat'],
    nfpa: [1, 0, 0, 'OX'], ghs: ['03'], h: ['H272'], risk: 2, sinir: {},
    kullanim: 'Gübre (potasyum ve azot kaynağı), et ürünlerinde kür (E252), diş macunlarında hassasiyet giderici, kara barut ve havai fişek (yükseltgen bileşen).',
    bilesim: 'Bir potasyum, bir azot, üç oksijen.',
    aciklama: 'Suda çözünürken ısı alır. Kendisi yanmaz ama ısıtılınca oksijen verir; yakıtlarla (şeker, kükürt, kömür, metal tozları) karışımı hızla ve şiddetle yanar ya da patlar.',
    zarar: ['Büyük miktarda yutma: methemoglobinemi, bebeklerde "mavi bebek sendromu" riski.'], korunma: ['Yanıcı maddelerden ayrı saklayın.'], ilkyardim: ['Göz: su.'],
    depolama: 'Kuru, yanıcılardan uzak.', uyumsuz: 'Yakıtlar, şeker, kükürt, metal tozları, derişik sülfürik asit, indirgenler.'
  });
  K({
    id: 'nh4no3', ad: 'Amonyum nitrat', diger: ['Nitrat gübresi (AN)', 'Soğuk kompres maddesi'], formul: 'NH4NO3', kat: 'oksitleyici', mm: 80.04,
    gorunum: 'Beyaz, nem çeken granüller.',
    formlar: [{ ad: 'Katı', tip: 'kati', w: 99, vars: 10, risk: 3 }],
    havuz: { sys: { NH4: 1 }, ion: { NO3: 1 } }, isi: { H: 25.7, a: 15 },
    etiket: ['oksitleyici', 'oksitleyici-guclu', 'nitrat', 'amonyak'],
    nfpa: [2, 0, 3, 'OX'], ghs: ['03', '07'], h: ['H272', 'H319'], risk: 3, sinir: {},
    kullanim: 'Azotlu gübre, madencilikte patlayıcı bileşeni, anlık soğuk kompreslerde (çözünürken ısı alır).',
    bilesim: 'Amonyum (NH₄⁺) ve nitrat (NO₃⁻) iyonlarından oluşan bir tuz: iki azot, dört hidrojen, üç oksijen.',
    aciklama: 'Suda çözünürken çok ısı alır: soğuk kompreslerin ilkesi. Büyük kütleler hâlinde depolandığında yangınla birlikte patlayabilir (Beyrut 2020, Teksas 1947). Yakıtlarla, toz metallerle, asitlerle ve klorlu maddelerle tehlikeli karışımlar oluşturur.',
    zarar: ['Göz tahrişi.', 'Isı/yangınla patlama, zehirli NOx dumanı.'], korunma: ['Yanıcılardan, kirden, metal tozlarından ve asitlerden uzak, serin ve kuru saklayın.'], ilkyardim: ['Göz: 15 dakika su.'],
    depolama: 'Mevzuata uygun, ayrılmış alanda, ısıdan uzak.', uyumsuz: 'Yakıtlar ve organik maddeler, metal tozları, asitler, klorat/hipokloritler, bazlar (NH₃).'
  });
  K({
    id: 'perkarbonat', ad: 'Sodyum perkarbonat', diger: ['Oksijenli ağartıcı', 'Oksi toz'], formul: '2Na2CO3·3H2O2', kat: 'oksitleyici', mm: 314.02,
    gorunum: 'Beyaz granül toz.',
    formlar: [{ ad: 'Katı (oksijenli ağartıcı)', tip: 'kati', w: 95, vars: 10 }],
    havuz: { ion: { Na: 4 }, sys: { CO3: 2, H2O2: 3 } },
    etiket: ['oksitleyici', 'peroksit', 'baz', 'karbonat'],
    nfpa: [2, 0, 1, 'OX'], ghs: ['03', '05', '07'], h: ['H272', 'H302', 'H318'], risk: 2, sinir: {},
    kullanim: 'Renkli çamaşırlar için oksijenli leke çıkarıcılar, bulaşık makinesi tabletleri, takma diş temizleyiciler.',
    bilesim: 'Sodyum karbonat ve hidrojen peroksitin katı kristal birleşimi (2:3). Suda çözünce çamaşır sodası ve hidrojen peroksit açığa çıkarır.',
    aciklama: 'Suda hem bazik ortam hem de peroksit oluşturur; klor içermez. Asitle karışınca CO₂ köpürür. Organik maddeler ve metal tozlarıyla ısıtılınca yangın çıkarabilir.',
    zarar: ['Ciddi göz hasarı.'], korunma: ['Gözlük; çamaşır suyuyla karıştırmayın.'], ilkyardim: ['Göz: 20 dakika su.'],
    depolama: 'Kuru, kapalı.', uyumsuz: 'Asitler, çamaşır suyu, organik maddeler, metal tozları.'
  });
})(typeof window !== 'undefined' ? window : globalThis);
