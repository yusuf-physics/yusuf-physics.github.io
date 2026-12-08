/* Kimya Simülatörü — madde veritabanı (2/2): tuzlar, metaller, organikler, indikatörler, diğer */
(function (root) {
  var V = root.KIMYA_VERI = root.KIMYA_VERI || {};
  var L = V.liste = V.liste || [];
  function K(o) { L.push(o); }

  /* =================== TUZLAR =================== */
  K({
    id: 'su', ad: 'Su', diger: ['Saf su', 'Damıtık su', 'Musluk suyu'], formul: 'H2O', kat: 'diger', mm: 18.015,
    gorunum: 'Renksiz, kokusuz, tatsız sıvı.',
    formlar: [{ ad: 'Saf su', tip: 'sol', w: 0, d: 1.0, vars: 100 }],
    havuz: {}, etiket: ['su'], nfpa: [0, 0, 0, ''], ghs: [], h: [], risk: 0, sinir: {},
    kullanim: 'Evrensel çözücü; her türlü seyreltme.',
    bilesim: 'İki hidrojen ve bir oksijen; 104,5° açılı, polar bir molekül. Hidrojen bağları sayesinde yüksek ısı kapasitesine (4,18 J/g·°C) sahiptir.',
    aciklama: 'Pek çok tepkimenin ortamıdır ve ısıyı tamponlar. Ancak sodyum, potasyum, sönmemiş kireç, derişik sülfürik asit, katı kostik ve havuz kloru gibi maddelerle tehlikeli ısı ya da gaz verir. Sirkeyle seyreltme gibi işlemlerde pH ancak logaritmik olarak değişir: 10 kat seyreltme pH\'ı kuvvetli asitte yalnızca 1 birim yükseltir.',
    zarar: ['—'], korunma: ['—'], ilkyardim: ['—'], depolama: '—', uyumsuz: 'Alkali metaller, CaO, derişik H₂SO₄ (asit suya!), katı NaOH, kalsiyum hipoklorit (az suyla).'
  });
  K({
    id: 'nacl', ad: 'Sodyum klorür (sofra tuzu)', diger: ['Sofra tuzu', 'Kaya tuzu', 'Deniz tuzu'], formul: 'NaCl', kat: 'tuz', mm: 58.44,
    gorunum: 'Beyaz küp kristaller.',
    formlar: [{ ad: 'Katı', tip: 'kati', w: 99, vars: 10 }, { ad: 'Tuzlu su (%10)', tip: 'sol', w: 10, d: 1.07, vars: 100 }, { ad: 'Deniz suyu (%3,5)', tip: 'sol', w: 3.5, d: 1.025, vars: 100 }],
    havuz: { ion: { Na: 1, Cl: 1 } }, isi: { H: 3.9, a: 10 },
    etiket: ['tuz', 'klorur', 'gida'], nfpa: [1, 0, 0, ''], ghs: [], h: [], risk: 0, sinir: {},
    kullanim: 'Gıda, yol buzlanmasını önleme, su yumuşatıcı rejenerasyonu, klor ve kostik üretimi.',
    bilesim: 'Na⁺ ve Cl⁻ iyonlarından oluşan iyonik kristal. Deniz suyunda %3,5 civarında bulunur.',
    aciklama: 'Nötr bir tuzdur, tek başına tehlikesizdir. Gümüş nitratla beyaz AgCl çökeltisi verir; derişik sülfürik asitle HCl gazı çıkarır. Çözeltisi metallerin korozyonunu hızlandırır.',
    zarar: ['Çok yüksek dozda yutma tuz zehirlenmesi (özellikle çocuklarda).'], korunma: ['—'], ilkyardim: ['—'], depolama: 'Kuru.', uyumsuz: 'Derişik sülfürik asit (HCl gazı), gümüş/kurşun tuzları (çökelti), elektroliz (klor).'
  });
  K({
    id: 'kcl', ad: 'Potasyum klorür', diger: ['Diyet tuzu', 'Silvit'], formul: 'KCl', kat: 'tuz', mm: 74.55,
    gorunum: 'Beyaz kristaller.', formlar: [{ ad: 'Katı', tip: 'kati', w: 99, vars: 10 }],
    havuz: { ion: { K: 1, Cl: 1 } }, isi: { H: 17.2, a: 10 },
    etiket: ['tuz', 'klorur'], nfpa: [1, 0, 0, ''], ghs: [], h: [], risk: 0, sinir: {},
    kullanim: 'Az sodyumlu diyet tuzları, potasyum takviyesi, gübre (potaş).',
    bilesim: 'K⁺ ve Cl⁻ iyonları.', aciklama: 'Nötr bir tuzdur; çözünürken ısı alır. Yüksek doz potasyum kalp ritmini bozabilir.',
    zarar: ['Böbrek hastalarında ve yüksek dozda kalp ritim bozukluğu.'], korunma: ['—'], ilkyardim: ['—'], depolama: 'Kuru.', uyumsuz: 'Derişik sülfürik asit, gümüş tuzları.'
  });
  K({
    id: 'cacl2', ad: 'Kalsiyum klorür', diger: ['Nem alıcı tuz', 'Yol tuzu'], formul: 'CaCl2', kat: 'tuz', mm: 110.98,
    gorunum: 'Beyaz, nem çeken granül ya da pul.', formlar: [{ ad: 'Katı (susuz)', tip: 'kati', w: 96, vars: 10 }, { ad: '%30 çözelti', tip: 'sol', w: 30, d: 1.28, vars: 100 }],
    havuz: { ion: { Ca: 1, Cl: 2 } }, isi: { H: -82.8, a: 20 },
    etiket: ['tuz', 'klorur', 'kalsiyum'], nfpa: [2, 0, 0, ''], ghs: ['07'], h: ['H319'], risk: 1, sinir: {},
    kullanim: 'Nem alıcı kutular, yol buzu çözme (−50 °C\'ye kadar), anlık sıcak kompres, beton hızlandırıcı, peynir yapımı (E509).',
    bilesim: 'Bir kalsiyum, iki klor.',
    aciklama: 'Suda çözünürken çok ısı verir. Karbonat, sülfat ve fosfatlarla beyaz çökeltiler oluşturur; sabunla kir tortusu yapar.',
    zarar: ['Göz tahrişi; ağızda katı hâli yanık yapabilir.'], korunma: ['Gözlük.'], ilkyardim: ['Göz: 15 dakika su.'], depolama: 'Sıkı kapalı (nem çeker).', uyumsuz: 'Karbonat/sülfat/fosfat çözeltileri (çökelti), çinko (H₂, yavaş), bromür trifluorür.'
  });
  K({
    id: 'mgso4', ad: 'Magnezyum sülfat (İngiliz tuzu)', diger: ['İngiliz tuzu', 'Epsom tuzu', 'Acı tuz'], formul: 'MgSO4·7H2O', kat: 'tuz', mm: 246.47,
    gorunum: 'Renksiz iğne kristaller.', formlar: [{ ad: 'Katı (heptahidrat)', tip: 'kati', w: 99, vars: 10 }],
    havuz: { ion: { Mg: 1 }, sys: { SO4: 1 } }, isi: { H: 16, a: 20 },
    etiket: ['tuz', 'sulfat', 'magnezyum'], nfpa: [1, 0, 0, ''], ghs: [], h: [], risk: 0, sinir: {},
    kullanim: 'Banyo tuzu, müshil, bitki gübresi (magnezyum eksikliği), tıpta preeklampsi tedavisi.',
    bilesim: 'Bir magnezyum, bir sülfat ve yedi kristal suyu.', aciklama: 'Tehlikesiz, nötr bir tuzdur. Bazlarla beyaz Mg(OH)₂ çöker; baryumla BaSO₄ çökeltisi verir.',
    zarar: ['Yüksek dozda ishal.'], korunma: ['—'], ilkyardim: ['—'], depolama: 'Kuru.', uyumsuz: 'Kuvvetli bazlar (çökelti), baryum/kurşun tuzları.'
  });
  K({
    id: 'cuso4', ad: 'Bakır(II) sülfat (göztaşı)', diger: ['Göztaşı', 'Mavi vitriol', 'Gök taşı'], formul: 'CuSO4·5H2O', kat: 'tuz', mm: 249.69,
    gorunum: 'Parlak mavi kristaller; susuz hâli beyazdır.',
    formlar: [{ ad: 'Katı (pentahidrat)', tip: 'kati', w: 99, vars: 5 }, { ad: '%5 çözelti', tip: 'sol', w: 5, d: 1.05, vars: 100 }],
    havuz: { ion: { Cu: 1 }, sys: { SO4: 1 } }, isi: { H: 11.5, a: 20 },
    etiket: ['tuz', 'sulfat', 'agir-metal', 'toksik', 'bakir'], nfpa: [2, 0, 0, ''], ghs: ['07', '09'], h: ['H302', 'H315', 'H319', 'H410'], risk: 2, sinir: { TWA: 'Cu olarak 1 mg/m³' },
    kullanim: 'Bağcılıkta bordo bulamacı (mantar ilacı), yosun önleyici, bakır kaplama, kristal büyütme deneyleri, analitik kimya (Fehling).',
    bilesim: 'Bir bakır, bir kükürt, dört oksijen ve beş kristal suyu. Mavi renk, bakıra bağlı su moleküllerinden gelir; ısıtılınca su uçar ve beyazlaşır.',
    aciklama: 'Bazlarla açık mavi Cu(OH)₂ çökeltisi verir; fazla amonyakta koyu lacivert tetraamin kompleksi oluşur. Demir, çinko ve alüminyum gibi aktif metallerin yüzeyine bakır kaplar. Sucul canlılar için çok zehirlidir.',
    zarar: ['Yutulursa kusma, karın ağrısı; büyük dozda karaciğer-böbrek hasarı, hemoliz.', 'Göz ve cilt tahrişi.'], korunma: ['Eldiven, gözlük; gıdalardan uzak.'], ilkyardim: ['Yutma: 114 UZEM.', 'Göz: 15 dakika su.'],
    depolama: 'Kapalı, etiketli.', uyumsuz: 'Aktif metaller (yer değiştirme), bazlar, hidroksilamin, magnezyum.'
  });
  K({
    id: 'feso4', ad: 'Demir(II) sülfat', diger: ['Yeşil vitriol', 'Demir sülfat (gübre)'], formul: 'FeSO4·7H2O', kat: 'tuz', mm: 278.01,
    gorunum: 'Açık mavi-yeşil kristaller; havada sararıp kahverengileşir.', formlar: [{ ad: 'Katı', tip: 'kati', w: 98, vars: 5 }],
    havuz: { ion: { Fe2: 1 }, sys: { SO4: 1 } }, isi: { H: 12, a: 20 },
    etiket: ['tuz', 'sulfat', 'indirgen', 'demir'], nfpa: [1, 0, 0, ''], ghs: ['07'], h: ['H302', 'H315', 'H319'], risk: 1, sinir: { TWA: 'Fe olarak 1 mg/m³' },
    kullanim: 'Demir eksikliği ilacı, yosun ve çim bakımı (demir gübresi), su arıtma, mürekkep (demir-galat).',
    bilesim: 'Bir demir(II), bir sülfat ve yedi kristal suyu.',
    aciklama: 'İndirgen bir tuzdur; havadaki oksijen, peroksit, hipoklorit ve permanganatla demir(III)\'e yükseltgenir. Bazlarla yeşil Fe(OH)₂ çöker, havada kızıl kahverengiye döner. Hidrojen peroksitle Fenton tepkimesi (hidroksil radikalleri) verir.',
    zarar: ['Çocuklarda demir tableti zehirlenmesi ciddidir (karaciğer hasarı).'], korunma: ['Çocuklardan uzak tutun.'], ilkyardim: ['Yutma: 114 UZEM.'], depolama: 'Kapalı, kuru.', uyumsuz: 'Oksitleyiciler, bazlar.'
  });
  K({
    id: 'fecl3', ad: 'Demir(III) klorür', diger: ['Ferrik klorür', 'Devre kazıma sıvısı', 'Perklorür'], formul: 'FeCl3', kat: 'tuz', mm: 162.20,
    gorunum: 'Koyu kahverengi-turuncu çözelti; katısı siyah-kahverengi, nem çeker.',
    formlar: [{ ad: 'Çözelti (%40)', tip: 'sol', w: 40, d: 1.42, vars: 50 }, { ad: 'Katı (susuz)', tip: 'kati', w: 98, vars: 5 }],
    havuz: { sys: { Fe3: 1 }, ion: { Cl: 3 } }, isi: { H: -132, a: 20 },
    etiket: ['tuz', 'klorur', 'asit', 'demir', 'oksitleyici-zayif'], nfpa: [3, 0, 1, 'COR'], ghs: ['05', '07'], h: ['H290', 'H302', 'H315', 'H318'], risk: 2, sinir: { TWA: 'Fe olarak 1 mg/m³' },
    kullanim: 'Baskılı devre kartı (PCB) bakırını kazıma, su arıtmada pıhtılaştırıcı, kan durdurucu (eski), metal dağlama sanatı.',
    bilesim: 'Bir demir(III), üç klor. Suda hidroliz olarak asidik çözelti verir (pH ≈ 1–2).',
    aciklama: 'Bakırı yükseltgeyerek çözer (2Fe³⁺ + Cu → 2Fe²⁺ + Cu²⁺). Bazlarla kızıl kahverengi Fe(OH)₃ çöker. Asidik ve aşındırıcıdır; giysiyi ve yüzeyleri kalıcı olarak lekeler.',
    zarar: ['Ciddi göz hasarı, cilt tahrişi; yutulursa zararlı.'], korunma: ['Gözlük, eldiven; plastik kap.'], ilkyardim: ['Göz: 20 dakika su.'], depolama: 'Plastik kapta.', uyumsuz: 'Metaller (aşındırır), bazlar, alkali metaller, hipokloritler (Cl₂).'
  });
  K({
    id: 'agno3', ad: 'Gümüş nitrat', diger: ['Cehennem taşı', 'Lapis infernalis'], formul: 'AgNO3', kat: 'tuz', mm: 169.87,
    gorunum: 'Renksiz kristaller; ışıkta kararır.', formlar: [{ ad: '%5 çözelti', tip: 'sol', w: 5, d: 1.04, vars: 20 }, { ad: 'Katı', tip: 'kati', w: 99, vars: 2 }],
    havuz: { ion: { Ag: 1, NO3: 1 } }, isi: { H: 22.6, a: 20 },
    etiket: ['tuz', 'nitrat', 'oksitleyici', 'agir-metal', 'gumus'], nfpa: [3, 0, 0, 'OX'], ghs: ['03', '05', '09'], h: ['H272', 'H314', 'H410'], risk: 3, sinir: { TWA: 'Ag olarak 0,01 mg/m³' },
    kullanim: 'Siğil ve et beni yakma kalemi, yara dağlama, ayna gümüşleme, fotoğrafçılık (tarihsel), klorür analizi.',
    bilesim: 'Bir gümüş, bir azot, üç oksijen.',
    aciklama: 'Klorür, bromür ve iyodürle sırasıyla beyaz, krem ve sarı çökeltiler verir; bu yüzden halojenür testidir. Cildi siyaha boyar (ışıkta indirgenen gümüş). Amonyakla bekletilen çözeltileri patlayıcı gümüş nitrür oluşturabilir. Bakır tele dökülünce gümüş kristalleri büyür.',
    zarar: ['Cilt ve gözde yanık, ciltte siyah leke.', 'Uzun süreli maruziyette arjiri (ciltte kalıcı mavi-gri renk).', 'Sucul canlılar için çok toksik.'],
    korunma: ['Eldiven ve gözlük; amonyakla karışım bekletilmez.'], ilkyardim: ['Göz/cilt: 15 dakika su.'],
    depolama: 'Kahverengi cam şişede, karanlıkta.', uyumsuz: 'Amonyak (patlayıcı tuzlar), organik maddeler, metal tozları, halojenürler (çökelti), alkoller (gümüş fulminat riski nitrik ortamda).'
  });
  K({
    id: 'bacl2', ad: 'Baryum klorür', diger: [], formul: 'BaCl2·2H2O', kat: 'tuz', mm: 244.26,
    gorunum: 'Beyaz kristaller.', formlar: [{ ad: '%5 çözelti', tip: 'sol', w: 5, d: 1.045, vars: 50 }, { ad: 'Katı', tip: 'kati', w: 99, vars: 5 }],
    havuz: { ion: { Ba: 1, Cl: 2 } }, isi: { H: 18, a: 20 },
    etiket: ['tuz', 'klorur', 'toksik', 'agir-metal'], nfpa: [3, 0, 0, ''], ghs: ['06'], h: ['H301', 'H332'], risk: 3, sinir: { TWA: 'Ba olarak 0,5 mg/m³', IDLH: 'Ba 50 mg/m³' },
    kullanim: 'Sülfat analizi (laboratuvar), havai fişeklerde yeşil renk (baryum tuzları), tuz arıtma.',
    bilesim: 'Bir baryum, iki klor, iki kristal suyu.',
    aciklama: 'Suda çözünen baryum tuzları çok zehirlidir: potasyum kanallarını bozarak kas felci ve kalp durmasına yol açar. Sülfatla çökelen BaSO₄ ise çözünmediği için zararsızdır; röntgende "baryumlu ilaç" olarak içilir.',
    zarar: ['Yutulursa ağır zehirlenme: kas güçsüzlüğü, felç, aritmi (1–15 g ölümcül olabilir).'], korunma: ['Eldiven, gıdadan uzak.'], ilkyardim: ['Yutma: 112; magnezyum/sodyum sülfat (İngiliz tuzu) hastane öncesi panzehir olarak verilebilir.'],
    depolama: 'Kilitli, etiketli.', uyumsuz: 'Sülfat/karbonat (çökelti), kuvvetli asitler, bromür trifluorür.'
  });
  K({
    id: 'pbno3', ad: 'Kurşun(II) nitrat', diger: [], formul: 'Pb(NO3)2', kat: 'tuz', mm: 331.21,
    gorunum: 'Beyaz kristaller.', formlar: [{ ad: '%5 çözelti', tip: 'sol', w: 5, d: 1.045, vars: 30 }, { ad: 'Katı', tip: 'kati', w: 99, vars: 2 }],
    havuz: { ion: { Pb: 1, NO3: 2 } }, isi: { H: 37.7, a: 20 },
    etiket: ['tuz', 'nitrat', 'oksitleyici', 'toksik', 'agir-metal', 'kursun'], nfpa: [3, 0, 0, 'OX'], ghs: ['03', '05', '06', '08', '09'], h: ['H272', 'H302', 'H318', 'H332', 'H360Df', 'H373', 'H410'], risk: 4, sinir: { TWA: 'Pb olarak 0,05 mg/m³' },
    kullanim: 'Laboratuvar deneyleri ("altın yağmuru"), eski boya ve kibrit üretimi. Pek çok kullanımı yasaklanmıştır.',
    bilesim: 'Bir kurşun, iki nitrat (iki azot, altı oksijen).',
    aciklama: 'Suda çözünen birkaç kurşun bileşiğinden biridir. İyodürle parlak sarı PbI₂ çöker; sıcakta çözünüp soğurken altın pullar hâlinde yeniden kristallenir ("altın yağmuru"). Kurşun birikimli bir zehirdir.',
    zarar: ['Kurşun zehirlenmesi: sinir sistemi (özellikle çocuklarda zekâ kaybı), böbrek, kan yapımı.', 'Doğmamış çocuğa zarar.'], korunma: ['Eldiven, maske, ayrı atık.'], ilkyardim: ['Yutma: 112.'],
    depolama: 'Kilitli.', uyumsuz: 'İyodür/sülfat/karbonat (çökelti), indirgenler, organik maddeler.'
  });
  K({
    id: 'ki', ad: 'Potasyum iyodür', diger: ['İyodür tableti'], formul: 'KI', kat: 'tuz', mm: 166.00,
    gorunum: 'Beyaz kristaller; havada hafif sararır.', formlar: [{ ad: '%10 çözelti', tip: 'sol', w: 10, d: 1.076, vars: 30 }, { ad: 'Katı', tip: 'kati', w: 99, vars: 5 }],
    havuz: { ion: { K: 1, I: 1 } }, isi: { H: 20.3, a: 20 },
    etiket: ['tuz', 'iyodur', 'indirgen', 'katalizor'], nfpa: [1, 0, 0, ''], ghs: ['08'], h: ['H372'], risk: 1, sinir: {},
    kullanim: 'İyotlu tuz, nükleer kazada tiroid koruma tableti, iyot çözücü (Lugol), fotoğrafçılık, "fil diş macunu" katalizörü.',
    bilesim: 'Bir potasyum, bir iyot.',
    aciklama: 'İyodür, hidrojen peroksitin bozunmasını hızlandırır (katalizör). Yükseltgenlerle (klor, peroksit+asit, permanganat) kahverengi iyoda dönüşür; nişastayla mavi-siyah renk verir. Kurşunla sarı, gümüşle soluk sarı çökelti oluşturur.',
    zarar: ['Uzun süreli yüksek dozda tiroid bozukluğu.'], korunma: ['—'], ilkyardim: ['—'], depolama: 'Işıktan korunmuş.', uyumsuz: 'Yükseltgenler, kurşun/gümüş/cıva tuzları, hidrojen peroksit.'
  });
  K({
    id: 'nh4cl', ad: 'Amonyum klorür', diger: ['Nişadır', 'Salmiak'], formul: 'NH4Cl', kat: 'tuz', mm: 53.49,
    gorunum: 'Beyaz kristal toz.', formlar: [{ ad: 'Katı', tip: 'kati', w: 99, vars: 10 }],
    havuz: { sys: { NH4: 1 }, ion: { Cl: 1 } }, isi: { H: 14.8, a: 20 },
    etiket: ['tuz', 'klorur', 'amonyak', 'asit-zayif'], nfpa: [2, 0, 0, ''], ghs: ['07'], h: ['H302', 'H319'], risk: 1, sinir: { TWA: '10 mg/m³ (duman)', STEL: '20 mg/m³' },
    kullanim: 'Lehim pastası (havyayı temizler), kuru pil elektroliti, öksürük şurupları, salmiak şekerleme (Kuzey Avrupa), gübre.',
    bilesim: 'Amonyum (NH₄⁺) ve klorür (Cl⁻) iyonları. Isıtılınca NH₃ ve HCl gazlarına ayrışır, soğuyunca beyaz duman olarak yeniden birleşir.',
    aciklama: 'Hafif asidik bir tuzdur (pH ≈ 5). Kuvvetli bazlarla amonyak gazı verir. Çamaşır suyuyla kloramin, havuz kloruyla patlayıcı NCl₃ oluşturur.',
    zarar: ['Göz tahrişi; yutulursa zararlı.'], korunma: ['Klorlu ürünlerden ayrı tutun.'], ilkyardim: ['Göz: su.'], depolama: 'Kuru.', uyumsuz: 'Bazlar (NH₃), hipokloritler (kloraminler), nitratlar/kloratlar, gümüş tuzları.'
  });
  K({
    id: 'nh42so4', ad: 'Amonyum sülfat', diger: ['Şeker gübresi (AS)'], formul: '(NH4)2SO4', kat: 'tuz', mm: 132.14,
    gorunum: 'Beyaz granüller.', formlar: [{ ad: 'Katı (gübre)', tip: 'kati', w: 99, vars: 10 }],
    havuz: { sys: { NH4: 2, SO4: 1 } }, isi: { H: 6.6, a: 20 },
    etiket: ['tuz', 'sulfat', 'amonyak'], nfpa: [1, 0, 0, ''], ghs: [], h: [], risk: 0, sinir: {},
    kullanim: 'Azot ve kükürt gübresi, protein çöktürme (biyokimya), un katkısı.', bilesim: 'İki amonyum ve bir sülfat iyonu.',
    aciklama: 'Hafif asidik bir gübredir. Kireç veya kostikle karıştırılınca amonyak kaybı olur; klorlu ürünlerle kloramin verir.',
    zarar: ['Göz ve cilt hafif tahriş.'], korunma: ['—'], ilkyardim: ['Göz: su.'], depolama: 'Kuru.', uyumsuz: 'Bazlar (NH₃), hipokloritler, nitratlar/kloratlar.'
  });
  K({
    id: 'ure', ad: 'Üre', diger: ['Karbamid', 'Üre gübresi', 'AdBlue (%32,5)'], formul: 'CO(NH2)2', kat: 'tuz', mm: 60.06,
    gorunum: 'Beyaz granül ya da kristal.', formlar: [{ ad: 'Katı (gübre)', tip: 'kati', w: 99, vars: 10 }, { ad: 'AdBlue (%32,5)', tip: 'sol', w: 32.5, d: 1.09, vars: 100 }],
    havuz: { sp: { ure: 1 } }, isi: { H: 15.4, a: 20 },
    etiket: ['amonyak-kaynak', 'organik', 'gubre'], nfpa: [1, 0, 0, ''], ghs: [], h: [], risk: 0, sinir: {},
    kullanim: 'En yaygın azot gübresi, dizel araçlarda AdBlue (NOx giderimi), cilt nemlendiricileri, soğuk kompres, reçine üretimi. İdrarın ana azotlu bileşenidir.',
    bilesim: 'Bir karbon, bir oksijen, iki NH₂ grubu. 1828\'de Wöhler tarafından laboratuvarda sentezlenen ilk organik maddedir.',
    aciklama: 'Nötr ve tehlikesiz bir maddedir; suda çözünürken ısı alır. Ancak hipokloritle yavaşça kloraminler ve patlayıcı NCl₃ oluşturur. Katı havuz kloruyla birlikte depolanması patlamalara yol açmıştır.',
    zarar: ['—'], korunma: ['Havuz kloru ve çamaşır suyundan ayrı tutun.'], ilkyardim: ['—'], depolama: 'Kuru.', uyumsuz: 'Hipokloritler ve havuz kloru (NCl₃), nitrik asit, nitritler (N₂).'
  });
  K({
    id: 'nano2', ad: 'Sodyum nitrit', diger: ['Kür tuzu (karışım)', 'E250'], formul: 'NaNO2', kat: 'tuz', mm: 69.00,
    gorunum: 'Beyaz-sarımsı kristaller.', formlar: [{ ad: 'Katı', tip: 'kati', w: 99, vars: 5, risk: 3 }, { ad: '%10 çözelti', tip: 'sol', w: 10, d: 1.07, vars: 50 }],
    havuz: { ion: { Na: 1 }, sys: { NO2: 1 } }, isi: { H: 13.9, a: 20 },
    etiket: ['tuz', 'nitrit', 'oksitleyici', 'toksik'], nfpa: [3, 0, 1, 'OX'], ghs: ['03', '06', '09'], h: ['H272', 'H301', 'H319', 'H400'], risk: 3, sinir: {},
    kullanim: 'Et ürünlerinde (sucuk, salam, pastırma) renk koruyucu ve Clostridium botulinum önleyici (kür tuzunda %0,6), boya sanayii, korozyon önleyici.',
    bilesim: 'Bir sodyum, bir azot, iki oksijen.',
    aciklama: 'Saf hâli çok zehirlidir: hemoglobini oksijen taşıyamayan methemoglobine çevirir (birkaç gram ölümcül olabilir; sofra tuzuyla karıştırılma kazaları olmuştur). Asitle azot oksitleri çıkarır; aminlerle kanserojen nitrozaminler oluşturur.',
    zarar: ['Methemoglobinemi: morarma, baş ağrısı, nefes darlığı, ölüm.'], korunma: ['Gıda tuzlarından ayrı, açıkça etiketli saklayın.'], ilkyardim: ['Yutma: hemen 112 (panzehir: metilen mavisi).'],
    depolama: 'Kilitli, etiketli.', uyumsuz: 'Asitler (NOx), amonyum tuzları ve sülfamik asit (N₂ + ısı), indirgenler, siyanürler.'
  });
  K({
    id: 'metabisulfit', ad: 'Sodyum metabisülfit', diger: ['E223', 'Şarap/meyve koruyucu', 'Kampden tableti'], formul: 'Na2S2O5', kat: 'tuz', mm: 190.11,
    gorunum: 'Beyaz toz; kükürt kokulu.', formlar: [{ ad: 'Katı', tip: 'kati', w: 98, vars: 5 }],
    havuz: { ion: { Na: 2 }, sys: { SO3: 2 } }, isi: { H: 18, a: 20 },
    etiket: ['tuz', 'sulfit', 'indirgen', 'asit-zayif'], nfpa: [2, 0, 0, ''], ghs: ['05', '07'], h: ['H302', 'H318', 'EUH031'], risk: 2, sinir: { TWA: '5 mg/m³' },
    kullanim: 'Şarap ve meyve suyu koruyucu, kuru kayısı (SO₂ ile kükürtleme), ev yapımı şarap ekipmanı dezenfeksiyonu, klor giderme, fotoğrafçılık.',
    bilesim: 'İki sodyum, iki kükürt, beş oksijen. Suda iki bisülfit (HSO₃⁻) iyonuna dönüşür.',
    aciklama: 'İndirgen ve hafif asidik bir tuzdur. Asitlerle boğucu SO₂ gazı verir (EUH031). Astımlılarda sülfit hassasiyeti yaygındır. Oksitleyicileri (klor, peroksit, permanganat) nötürleştirir.',
    zarar: ['Ciddi göz hasarı; SO₂ astım krizi tetikler.'], korunma: ['Asitlerle karıştırmayın; havalandırma.'], ilkyardim: ['Solunum: temiz hava.', 'Göz: 20 dakika su.'],
    depolama: 'Kuru, kapalı.', uyumsuz: 'Asitler (SO₂), oksitleyiciler (ısı).'
  });
  K({
    id: 'tiyosulfat', ad: 'Sodyum tiyosülfat', diger: ['Hipo', 'Fiksaj tuzu', 'Antiklor'], formul: 'Na2S2O3·5H2O', kat: 'tuz', mm: 248.18,
    gorunum: 'Renksiz, büyük kristaller.', formlar: [{ ad: 'Katı (pentahidrat)', tip: 'kati', w: 99, vars: 10 }, { ad: '%10 çözelti', tip: 'sol', w: 10, d: 1.08, vars: 100 }],
    havuz: { ion: { Na: 2, S2O3: 1 } }, isi: { H: 47.4, a: 30 },
    etiket: ['tuz', 'indirgen', 'tiyosulfat'], nfpa: [1, 0, 0, ''], ghs: [], h: [], risk: 0, sinir: {},
    kullanim: 'Fotoğraf fiksajı, akvaryumda klor giderme, iyodometrik titrasyon, siyanür zehirlenmesinde panzehir, anlık sıcak kompres (eriyip kristallenirken).',
    bilesim: 'İki sodyum, iki kükürt, üç oksijen ve beş kristal suyu.',
    aciklama: 'İyot ve kloru indirger. Asitle bulanık sarı kükürt ve SO₂ verir ("kaybolan çarpı" hız deneyi). Çözünürken ısı alır.',
    zarar: ['Düşük toksisite.'], korunma: ['—'], ilkyardim: ['—'], depolama: 'Kapalı.', uyumsuz: 'Asitler (S + SO₂), oksitleyiciler.'
  });
  K({
    id: 'na2s', ad: 'Sodyum sülfür', diger: ['Sülfür tuzu', 'Deri kıl dökücü'], formul: 'Na2S·9H2O', kat: 'tuz', mm: 240.18,
    gorunum: 'Sarımsı pul ya da kristal; çürük yumurta kokulu.', formlar: [{ ad: 'Katı', tip: 'kati', w: 99, vars: 5, risk: 4 }],
    havuz: { ion: { Na: 2 }, sys: { S: 1 } }, isi: { H: 10, a: 30 },
    etiket: ['baz', 'baz-guclu', 'sulfur', 'toksik'], nfpa: [3, 1, 1, ''], ghs: ['05', '06', '09'], h: ['H290', 'H301', 'H314', 'H400', 'EUH031'], risk: 4, sinir: {},
    kullanim: 'Deri sanayinde kıl dökme, kâğıt hamuru (Kraft), madencilikte cevher yüzdürme, boya üretimi.',
    bilesim: 'İki sodyum, bir kükürt ve dokuz kristal suyu.',
    aciklama: 'Kuvvetli bazik ve aşındırıcıdır. Asitlerle son derece zehirli hidrojen sülfür (H₂S) gazı verir. Ağır metallerle siyah sülfür çökeltileri oluşturur.',
    zarar: ['Ağır cilt/göz yanığı; asitle temasında ölümcül H₂S.'], korunma: ['Asitlerden kesinlikle ayrı; havalandırma, eldiven, gözlük.'], ilkyardim: ['Solunum: kurtarıcı kendini korumadan girmemeli; 112.'],
    depolama: 'Kapalı, kuru, asitlerden ayrı.', uyumsuz: 'Asitler (H₂S), oksitleyiciler, ağır metal tuzları.'
  });
  K({
    id: 'nacn', ad: 'Sodyum siyanür', diger: ['Siyanür'], formul: 'NaCN', kat: 'tuz', mm: 49.01,
    gorunum: 'Beyaz granül ya da briket; nemli havada acı badem kokusu.', formlar: [{ ad: '%5 çözelti', tip: 'sol', w: 5, d: 1.03, vars: 20, risk: 4 }, { ad: 'Katı', tip: 'kati', w: 98, vars: 1, risk: 4 }],
    havuz: { ion: { Na: 1 }, sys: { CN: 1 } }, isi: { H: 1.5, a: 20 },
    etiket: ['siyanur', 'toksik', 'baz'], nfpa: [4, 0, 0, ''], ghs: ['05', '06', '09'], h: ['H290', 'H300', 'H310', 'H330', 'H372', 'H410', 'EUH032'], risk: 4, sinir: { TWA: 'CN olarak 5 mg/m³ (tavan)', IDLH: '25 mg/m³' },
    kullanim: 'Altın ve gümüş madenciliği (liç), galvanik kaplama, kimya sanayii. Evde bulunmaz; bu simülatörde asitlerle karışmanın neden ölümcül olduğunu göstermek için yer alır.',
    bilesim: 'Bir sodyum, bir karbon, bir azot.',
    aciklama: 'Çok zehirlidir: hücrelerin oksijen kullanmasını sağlayan sitokrom c oksidazı durdurur (≈ 200 mg ölümcül olabilir). Asitlerle, hatta havadaki CO₂ ile bile hidrojen siyanür gazı verir. Bazik hipokloritle siyanata yükseltgenerek zararsızlaştırılır.',
    zarar: ['Saniyeler-dakikalar içinde bilinç kaybı, kasılma, solunum ve kalp durması.'], korunma: ['Yalnızca yetkili tesislerde; asitlerden kesin ayrım, panzehir (hidroksokobalamin) hazır.'], ilkyardim: ['112; ağızdan ağıza solunum yapılmaz; yetkili ekip panzehir uygular.'],
    depolama: 'Kilitli, asitlerden ayrı, kuru.', uyumsuz: 'Tüm asitler ve asidik tuzlar (HCN), CO₂, oksitleyiciler (asidik ortamda ClCN).'
  });
  K({
    id: 'sap', ad: 'Şap (potasyum alüminyum sülfat)', diger: ['Şap', 'Alum', 'Potas şapı'], formul: 'KAl(SO4)2·12H2O', kat: 'tuz', mm: 474.39,
    gorunum: 'Renksiz, oktahedral kristaller.', formlar: [{ ad: 'Katı', tip: 'kati', w: 99, vars: 10 }],
    havuz: { ion: { K: 1 }, sys: { Al: 1, SO4: 2 } }, isi: { H: 42, a: 30 },
    etiket: ['tuz', 'sulfat', 'asit-zayif', 'aluminyum'], nfpa: [1, 0, 0, ''], ghs: [], h: [], risk: 0, sinir: {},
    kullanim: 'Tıraş sonrası kan durdurucu (şap taşı), doğal deodorant, su berraklaştırma, boya sabitleme (mordan), turşu çıtırlığı, kristal büyütme.',
    bilesim: 'Bir potasyum, bir alüminyum, iki sülfat ve on iki kristal suyu.',
    aciklama: 'Alüminyum iyonu hidroliz olarak hafif asidik çözelti verir (pH ≈ 3,5). Bikarbonatla CO₂ ve jelimsi Al(OH)₃ oluşturur (eski köpüklü yangın söndürücülerin ilkesi). Su arıtmada kirleri pıhtılaştırır.',
    zarar: ['Düşük toksisite.'], korunma: ['—'], ilkyardim: ['—'], depolama: 'Kuru.', uyumsuz: 'Bazlar ve karbonatlar (köpürme, çökelti).'
  });
  K({
    id: 'znso4', ad: 'Çinko sülfat', diger: ['Beyaz vitriol'], formul: 'ZnSO4·7H2O', kat: 'tuz', mm: 287.56,
    gorunum: 'Renksiz kristaller.', formlar: [{ ad: 'Katı', tip: 'kati', w: 99, vars: 5 }, { ad: '%5 çözelti', tip: 'sol', w: 5, d: 1.05, vars: 100 }],
    havuz: { ion: { Zn: 1 }, sys: { SO4: 1 } }, isi: { H: 18, a: 20 },
    etiket: ['tuz', 'sulfat', 'agir-metal'], nfpa: [2, 0, 0, ''], ghs: ['05', '07', '09'], h: ['H302', 'H318', 'H410'], risk: 1, sinir: {},
    kullanim: 'Çinko takviyesi, tarımda çinko gübresi, göz damlası (astrenjan), galvanik kaplama, ahşap koruma.',
    bilesim: 'Bir çinko, bir sülfat, yedi kristal suyu.', aciklama: 'Bazlarla beyaz Zn(OH)₂ çöker, fazla bazda ve amonyakta çözülür (amfoter). Sucul canlılara toksiktir.',
    zarar: ['Ciddi göz hasarı; yutulursa kusma.'], korunma: ['Gözlük.'], ilkyardim: ['Göz: 20 dakika su.'], depolama: 'Kuru.', uyumsuz: 'Bazlar, karbonatlar, sülfürler.'
  });
  K({
    id: 'caco3', ad: 'Kalsiyum karbonat', diger: ['Kireç taşı', 'Tebeşir', 'Mermer', 'Yumurta kabuğu'], formul: 'CaCO3', kat: 'tuz', mm: 100.09,
    gorunum: 'Beyaz toz ya da taş.', formlar: [{ ad: 'Toz / tebeşir', tip: 'kati', w: 98, vars: 10 }],
    havuz: { ion: { Ca: 1 }, sys: { CO3: 1 } },
    etiket: ['tuz', 'karbonat', 'kalsiyum', 'baz-zayif'], nfpa: [0, 0, 0, ''], ghs: [], h: [], risk: 0, sinir: { TWA: '10 mg/m³ (toz)' },
    kullanim: 'İnşaat ve çimento, tebeşir, diş macunu, antasit, kalsiyum takviyesi, kâğıt-plastik dolgusu. Kireçlenmenin (kettle kireci) kendisidir.',
    bilesim: 'Bir kalsiyum, bir karbon, üç oksijen. Kalsit, aragonit (inci, sedef) ve mermer olarak doğada bol bulunur.',
    aciklama: 'Suda neredeyse çözünmez ama asitlerde CO₂ köpürterek çözünür: kireç çözücüler ve asit yağmurunun mermer heykelleri aşındırması bu tepkimedir.',
    zarar: ['—'], korunma: ['—'], ilkyardim: ['—'], depolama: '—', uyumsuz: 'Asitler (CO₂), flor.'
  });

  /* =================== METALLER =================== */
  var metalOrtak = { kat: 'metal', karisim: 'kati', cp: 0.5 };
  K(Object.assign({}, metalOrtak, {
    id: 'na', ad: 'Sodyum (metal)', diger: ['Metalik sodyum'], formul: 'Na', mm: 22.99,
    gorunum: 'Bıçakla kesilebilen, kesilince gümüş parlaklığında olup hemen matlaşan yumuşak metal; gazyağı altında saklanır.',
    formlar: [{ ad: 'Parça', tip: 'kati', w: 100, vars: 0.5, cp: 1.2 }],
    havuz: { sp: { Na0: 1 } }, etiket: ['metal-aktif', 'su-reaktif', 'yanici'],
    nfpa: [3, 3, 2, 'W'], ghs: ['02', '05'], h: ['H260', 'H314', 'EUH014'], risk: 4, sinir: {},
    kullanim: 'Sodyum buharlı sokak lambaları, nükleer reaktör soğutucusu, organik sentez, kurutucu. Evde bulunmaz.',
    bilesim: 'Tek bir elementtir (atom numarası 11). Erimiş sodyum klorürün elektroliziyle üretilir.',
    aciklama: 'Suyla şiddetle tepkimeye girerek hidrojen gazı ve sodyum hidroksit oluşturur; açığa çıkan ısı hidrojeni tutuşturur ve büyük parçalar patlar. Alkollerle daha yavaş tepkime verir. Klorlu çözücülerle (diklorometan, kloroform) temasında patlar.',
    zarar: ['Suyla/nemle yangın ve patlama.', 'Ciltteki nemle kostik yanık.'], korunma: ['Yalnızca eğitimli kişiler; kuru eldiven, yüz siperi, gazyağı altında saklama.', 'Söndürmek için su ya da CO₂ değil, kuru kum / D sınıfı söndürücü.'],
    ilkyardim: ['Ciltteki parçacıkları kuru olarak uzaklaştırın, sonra bol su.'], depolama: 'Mineral yağ/gazyağı altında, kapalı.', uyumsuz: 'Su, asitler, alkoller, klorlu çözücüler, halojenler, CO₂.'
  }));
  K(Object.assign({}, metalOrtak, {
    id: 'k', ad: 'Potasyum (metal)', diger: [], formul: 'K', mm: 39.10,
    gorunum: 'Sodyumdan da yumuşak, gümüşümsü metal.', formlar: [{ ad: 'Parça', tip: 'kati', w: 100, vars: 0.3, cp: 1.0 }],
    havuz: { sp: { K0: 1 } }, etiket: ['metal-aktif', 'su-reaktif', 'yanici'],
    nfpa: [3, 3, 2, 'W'], ghs: ['02', '05'], h: ['H260', 'H314', 'EUH014'], risk: 4, sinir: {},
    kullanim: 'Laboratuvar, özel alaşımlar (NaK). Evde bulunmaz.', bilesim: 'Tek element (atom numarası 19).',
    aciklama: 'Sodyumdan daha tepkimelidir: suyla temas eder etmez mor-leylak alevle tutuşur ve patlar. Uzun süre bekleyen potasyumun yüzeyinde patlayıcı potasyum süperoksit oluşabilir.',
    zarar: ['Yangın, patlama, kostik yanık.'], korunma: ['Sodyumla aynı; kuru kum.'], ilkyardim: ['Sodyumla aynı.'], depolama: 'Yağ altında, argon.', uyumsuz: 'Su, alkoller, asitler, halojenli bileşikler.'
  }));
  K(Object.assign({}, metalOrtak, {
    id: 'li', ad: 'Lityum (metal)', diger: [], formul: 'Li', mm: 6.94,
    gorunum: 'En hafif metal; gümüşümsü, yağda yüzer.', formlar: [{ ad: 'Parça', tip: 'kati', w: 100, vars: 0.3, cp: 3.6 }],
    havuz: { sp: { Li0: 1 } }, etiket: ['metal-aktif', 'su-reaktif', 'yanici'],
    nfpa: [3, 2, 2, 'W'], ghs: ['02', '05'], h: ['H260', 'H314', 'EUH014'], risk: 4, sinir: {},
    kullanim: 'Lityum pillerin anotu (birincil piller), alaşımlar. Lityum-iyon pillerde metal değil iyon hâlinde bulunur.', bilesim: 'Tek element (atom numarası 3).',
    aciklama: 'Suyla sodyumdan daha yavaş ama yine hidrojen çıkararak tepkimeye girer. Hasarlı lityum pil yangınları suyla kolay söndürülemez.',
    zarar: ['Yangın, kostik yanık.'], korunma: ['Kuru, D sınıfı söndürücü.'], ilkyardim: ['Bol su (parçacıklar uzaklaştırıldıktan sonra).'], depolama: 'Yağ altında ya da argon.', uyumsuz: 'Su, azot (yanarken), asitler.'
  }));
  K(Object.assign({}, metalOrtak, {
    id: 'mg', ad: 'Magnezyum', diger: ['Magnezyum şerit', 'Magnezyum talaşı'], formul: 'Mg', mm: 24.31,
    gorunum: 'Gümüş-gri hafif metal; şerit, talaş ya da toz.', formlar: [{ ad: 'Şerit/talaş', tip: 'kati', w: 100, vars: 1, cp: 1.02 }],
    havuz: { sp: { Mg0: 1 } }, etiket: ['metal', 'metal-toz', 'yanici', 'indirgen'],
    nfpa: [0, 1, 1, 'W'], ghs: ['02'], h: ['H228', 'H252', 'H261'], risk: 2, sinir: {},
    kullanim: 'Hafif alaşımlar (jant, laptop kasası), havai fişek ve işaret fişeği (beyaz ışık), tankların katodik koruma anodu, kamp ateşi çubukları.',
    bilesim: 'Tek element (atom numarası 12).',
    aciklama: 'Asitlerde, hatta sirkede hızla hidrojen çıkararak çözünür. Tutuşunca göz kamaştırıcı beyaz alevle 3000 °C\'nin üzerinde yanar; su ve CO₂ ile söndürülemez (suyu ayrıştırıp hidrojen verir).',
    zarar: ['Yanan magnezyum ciddi yanık ve göz hasarı (bakılmamalı).'], korunma: ['Toz hâli kıvılcımdan uzak; yangında kuru kum.'], ilkyardim: ['Yanık: soğuk su, doktor.'], depolama: 'Kuru.', uyumsuz: 'Asitler (H₂), oksitleyiciler, klorlu çözücüler, su (yanarken).'
  }));
  K(Object.assign({}, metalOrtak, {
    id: 'al', ad: 'Alüminyum', diger: ['Alüminyum folyo', 'Alüminyum tozu'], formul: 'Al', mm: 26.98,
    gorunum: 'Gümüş renkli, hafif metal.', formlar: [{ ad: 'Folyo parçaları', tip: 'kati', w: 100, vars: 2, cp: 0.9 }],
    havuz: { sp: { Al0: 1 } }, etiket: ['metal', 'metal-toz', 'amfoter', 'indirgen'],
    nfpa: [0, 1, 1, ''], ghs: [], h: [], risk: 1, sinir: { TWA: '1 mg/m³ (solunabilir)' },
    kullanim: 'Folyo, kutu, pencere profili, uçak ve otomobil, elektrik iletkenleri. Toz hâli boya ve patlayıcılarda.',
    bilesim: 'Tek element (atom numarası 13). Boksit cevherinden elektrolizle (Hall-Héroult) üretilir; büyük enerji ister.',
    aciklama: 'Yüzeyindeki ince oksit tabakası onu korur. Kuvvetli bazlarda (kostik soda, lavabo açıcı) bu tabaka çözülür ve metal şiddetle hidrojen çıkararak tepkimeye girer. HCl\'de de çözünür. Cıva ile temasında oksit tabakası oluşamaz ve metal hızla aşınır. Toz hâli yükseltgenlerle tehlikeli karışımlar yapar.',
    zarar: ['Folyo tehlikesizdir; ince toz patlayıcı toz bulutu oluşturabilir.'], korunma: ['Kostik ürünleri alüminyum kapta saklamayın.'], ilkyardim: ['—'], depolama: '—', uyumsuz: 'Kuvvetli bazlar (H₂), HCl, cıva, klorlu çözücüler (toz), yükseltgenler (toz), bakır tuzları (klorürlü ortamda).'
  }));
  K(Object.assign({}, metalOrtak, {
    id: 'zn', ad: 'Çinko', diger: ['Galvaniz', 'Çinko granül'], formul: 'Zn', mm: 65.38,
    gorunum: 'Mavimsi gri metal.', formlar: [{ ad: 'Granül', tip: 'kati', w: 100, vars: 2, cp: 0.39 }],
    havuz: { sp: { Zn0: 1 } }, etiket: ['metal', 'amfoter', 'indirgen'],
    nfpa: [0, 0, 0, ''], ghs: ['09'], h: ['H410'], risk: 1, sinir: {},
    kullanim: 'Çeliği paslanmaya karşı galvanizleme, pil anotu, pirinç alaşımı (bakır + çinko), madeni paralar.',
    bilesim: 'Tek element (atom numarası 30).',
    aciklama: 'Asitlerde hidrojen çıkararak çözünür (laboratuvarda hidrojen elde etmenin klasik yolu). Kuvvetli bazlarda da çözünür. Bakır ve gümüş iyonlarını metal olarak çöktürür. Galvanizli çelik kaynatılırken çıkan çinko oksit dumanı "metal dumanı ateşi" yapar.',
    zarar: ['Duman: grip benzeri metal dumanı ateşi.'], korunma: ['—'], ilkyardim: ['—'], depolama: 'Kuru.', uyumsuz: 'Asitler ve kuvvetli bazlar (H₂), oksitleyiciler, kükürt (toz).'
  }));
  K(Object.assign({}, metalOrtak, {
    id: 'fe', ad: 'Demir', diger: ['Çivi', 'Demir tozu', 'Çelik yünü'], formul: 'Fe', mm: 55.85,
    gorunum: 'Gri metal; toz hâli siyah.', formlar: [{ ad: 'Çivi / tel', tip: 'kati', w: 100, vars: 5, cp: 0.45 }],
    havuz: { sp: { Fe0: 1 } }, etiket: ['metal', 'indirgen'],
    nfpa: [0, 0, 0, ''], ghs: [], h: [], risk: 0, sinir: {},
    kullanim: 'Çelik, inşaat, makineler; demir tozu el ısıtıcıları ve oksijen tutucularda.',
    bilesim: 'Tek element (atom numarası 26). Yerkürenin kütlece en bol elementidir (çekirdek).',
    aciklama: 'Nemli havada paslanır. Seyreltik asitlerde yavaşça hidrojen çıkararak çözünür; bakır sülfat çözeltisinde yüzeyi bakırla kaplanır. Derişik nitrik asitte pasifleşir.',
    zarar: ['—'], korunma: ['—'], ilkyardim: ['—'], depolama: 'Kuru.', uyumsuz: 'Asitler (H₂, yavaş), yükseltgenler (toz hâlinde).'
  }));
  K(Object.assign({}, metalOrtak, {
    id: 'cu', ad: 'Bakır', diger: ['Bakır tel'], formul: 'Cu', mm: 63.55,
    gorunum: 'Kızıl-kahverengi parlak metal; zamanla yeşil patina oluşur.', formlar: [{ ad: 'Tel / levha', tip: 'kati', w: 100, vars: 2, cp: 0.385 }],
    havuz: { sp: { Cu0: 1 } }, etiket: ['metal'],
    nfpa: [0, 0, 0, ''], ghs: [], h: [], risk: 0, sinir: { TWA: '1 mg/m³ (toz)' },
    kullanim: 'Elektrik kabloları, su boruları, mutfak kapları, bronz ve pirinç alaşımları.',
    bilesim: 'Tek element (atom numarası 29).',
    aciklama: 'Hidrojenden daha soy olduğu için HCl ya da seyreltik sülfürik asitte çözünmez; ancak nitrik asit (NOx çıkararak), derişik sıcak sülfürik asit ve demir(III) klorür onu çözer. Gümüş nitrat çözeltisinde gümüş kristalleri büyütür.',
    zarar: ['—'], korunma: ['—'], ilkyardim: ['—'], depolama: '—', uyumsuz: 'Nitrik asit, amonyak + hava (çözünür), asetilen (patlayıcı asetilür), hidrojen peroksit (bozunmayı hızlandırır).'
  }));
  K(Object.assign({}, metalOrtak, {
    id: 'hg', ad: 'Cıva', diger: ['Civa', 'Merkür'], formul: 'Hg', mm: 200.59,
    gorunum: 'Oda sıcaklığında sıvı olan tek metal; gümüş renkli, ağır damlacıklar.', formlar: [{ ad: 'Sıvı (damla)', tip: 'kati', w: 100, vars: 2, cp: 0.14, risk: 4 }],
    havuz: { sp: { Hg0: 1 } }, etiket: ['metal', 'toksik', 'agir-metal', 'civa'],
    nfpa: [3, 0, 0, ''], ghs: ['06', '08', '09'], h: ['H330', 'H360D', 'H372', 'H410'], risk: 4, sinir: { TWA: '0,025 mg/m³ (buhar)', IDLH: '10 mg/m³' },
    kullanim: 'Eski termometre, barometre ve tansiyon aletleri, floresan lambalar, diş dolgusu amalgamı; altın madenciliğinde (yasa dışı/küçük ölçek). Kullanımı Minamata Sözleşmesi ile sınırlandırılmıştır.',
    bilesim: 'Tek element (atom numarası 80).',
    aciklama: 'Oda sıcaklığında yavaşça buharlaşır; görünmez ve kokusuz buharı akciğerden kolayca emilir ve beyinde birikir. Altın, gümüş, çinko ve alüminyumla amalgam oluşturur; alüminyumun koruyucu oksit tabakasını bozar. Kırılan bir termometre elektrikli süpürgeyle temizlenmemelidir (buharı yayar).',
    zarar: ['Buhar: titreme, sinirlilik, hafıza bozukluğu, böbrek hasarı.', 'Doğmamış çocuğa zarar.', 'Çevrede metil cıvaya dönüşüp balıklarda birikir.'],
    korunma: ['Dökülürse odayı havalandırın, damlacıkları kartla toplayıp kapalı kavanoza koyun; süpürge kullanmayın; çocukları uzaklaştırın.'], ilkyardim: ['Buhar solunduysa temiz hava, doktor.'],
    depolama: 'Kapalı, kırılmaz kapta.', uyumsuz: 'Alüminyum (amalgam), amonyak (patlayıcı bileşikler), asetilen, nitrik asit, klor.'
  }));

  /* =================== ORGANİKLER / ÇÖZÜCÜLER =================== */
  function O(o) { o.kat = o.kat || 'organik'; K(o); }
  O({
    id: 'etanol', ad: 'Etil alkol (etanol)', diger: ['Alkol', 'Kolonya', 'İspirto', 'Dezenfektan'], formul: 'C2H5OH', mm: 46.07,
    gorunum: 'Renksiz, kendine has kokulu, uçucu sıvı.',
    formlar: [{ ad: '%96 (ispirto)', tip: 'sol', w: 96, d: 0.80, vars: 100, cozucu: 'su', cp: 2.5 }, { ad: '%70 dezenfektan', tip: 'sol', w: 63, d: 0.885, vars: 100, cp: 3.0 }, { ad: 'Kolonya (%80)', tip: 'sol', w: 74, d: 0.86, vars: 100, cp: 2.8 }],
    havuz: { sp: { etanol: 1 } }, isi: { H: -10, a: 3 },
    etiket: ['organik', 'alkol', 'yanici', 'yakit'], nfpa: [2, 3, 0, ''], ghs: ['02', '07'], h: ['H225', 'H319'], risk: 2, sinir: { STEL: '1000 ppm', IDLH: '3300 ppm (%10 LEL)' },
    kullanim: 'El ve yüzey dezenfektanı, kolonya, çözücü, yakıt (biyoetanol), alkollü içecekler, ilaç ve parfüm.',
    bilesim: 'İki karbon, altı hidrojen, bir oksijen. Şekerlerin maya ile fermantasyonu ya da etilenin hidratasyonuyla üretilir.',
    aciklama: 'Suyla her oranda karışır (karışırken hafif ısı verir ve hacim azalır). Çok yanıcıdır; parlama noktası %96\'lık için 13 °C — alevi gün ışığında neredeyse görünmez. Çamaşır suyuyla yavaşça kloroform verir; güçlü yükseltgenlerle (permanganat, nitrik asit, kromat) şiddetli tepkimeye girer.',
    zarar: ['Yanma: buharı havayla %3,3–19 arasında patlayıcıdır.', 'Göz tahrişi.', 'Yutma: alkol zehirlenmesi (çocuklarda kolonya/dezenfektan içme vakaları ciddi).'],
    korunma: ['Isı ve alevden uzak; elde dezenfektan kurumadan ateş yakmayın.', 'Çamaşır suyu ve yükseltgenlerle karıştırmayın.'], ilkyardim: ['Göz: su.', 'Çocuk içtiyse 114 UZEM.'],
    depolama: 'Kapalı, serin, alevden uzak.', uyumsuz: 'Hipokloritler (kloroform), nitrik asit, permanganat, peroksitler, kromatlar, alkali metaller.'
  });
  O({
    id: 'metanol', ad: 'Metil alkol (metanol)', diger: ['Odun ispirtosu', 'Cam suyu katkısı'], formul: 'CH3OH', mm: 32.04,
    gorunum: 'Renksiz, etanole benzer kokulu sıvı.', formlar: [{ ad: 'Saf', tip: 'saf', w: 99.8, d: 0.792, vars: 50, cp: 2.5 }],
    havuz: { sp: { metanol: 1 } }, isi: { H: -7, a: 3 },
    etiket: ['organik', 'alkol', 'yanici', 'toksik', 'yakit'], nfpa: [2, 3, 0, ''], ghs: ['02', '06', '08'], h: ['H225', 'H301', 'H311', 'H331', 'H370'], risk: 3, sinir: { TWA: '200 ppm', STEL: '250 ppm', IDLH: '6000 ppm' },
    kullanim: 'Cam suyu (antifriz), çözücü, biyodizel üretimi, formaldehit üretimi, yakıt hücreleri. Sahte içkilerde bulunması ölümlere yol açar.',
    bilesim: 'Bir karbon, dört hidrojen, bir oksijen. Sentez gazından (CO + H₂) üretilir.',
    aciklama: 'Kokusu ve görünüşü etanole benzer ama çok zehirlidir: vücutta formaldehit ve formik aside dönüşür; 10 mL körlük, 30–100 mL ölüme yol açabilir. Belirtiler 12–24 saat gecikebilir. Çok yanıcıdır, alevi güneşte görünmez.',
    zarar: ['Yutma/ciltten emilme/solunum: körlük, metabolik asidoz, ölüm.', 'Yangın.'], korunma: ['Eldiven, havalandırma; içki şişelerine asla koymayın.'], ilkyardim: ['Şüphede bile hemen 112 / 114 (panzehir: fomepizol veya etanol, hastanede).'],
    depolama: 'Kapalı, etiketli, alevden uzak.', uyumsuz: 'Oksitleyiciler, alkali metaller, hipokloritler.'
  });
  O({
    id: 'ipa', ad: 'İzopropil alkol', diger: ['İzopropanol', 'IPA', 'Elektronik temizleyici'], formul: 'C3H8O', mm: 60.10,
    gorunum: 'Renksiz, keskin kokulu sıvı.', formlar: [{ ad: '%99', tip: 'saf', w: 99, d: 0.786, vars: 100, cp: 2.6 }, { ad: '%70', tip: 'sol', w: 63, d: 0.877, vars: 100, cp: 3.1 }],
    havuz: { sp: { ipa: 1 } }, isi: { H: -13, a: 3 },
    etiket: ['organik', 'alkol', 'yanici', 'yakit'], nfpa: [1, 3, 0, ''], ghs: ['02', '07'], h: ['H225', 'H319', 'H336'], risk: 2, sinir: { TWA: '200 ppm', STEL: '400 ppm', IDLH: '2000 ppm' },
    kullanim: 'Elektronik ve ekran temizliği, dezenfektan, cam temizleyici, çözücü.',
    bilesim: 'Üç karbon, sekiz hidrojen, bir oksijen.',
    aciklama: 'Yanıcıdır; uyuşukluk ve baş dönmesi yapan buhar verir. Çamaşır suyuyla aseton üzerinden kloroform oluşturur. Uzun süre bekleyince az da olsa peroksit oluşturabilir.',
    zarar: ['Yangın; göz tahrişi; baş dönmesi.'], korunma: ['Havalandırma, alevden uzak.'], ilkyardim: ['Göz: su.', 'Yutma: 114.'],
    depolama: 'Kapalı, serin.', uyumsuz: 'Hipokloritler, güçlü yükseltgenler, alkali metaller.'
  });
  O({
    id: 'aseton', ad: 'Aseton', diger: ['Oje çıkarıcı', 'Propanon', 'Dimetil keton'], formul: 'C3H6O', mm: 58.08,
    gorunum: 'Renksiz, tatlımsı keskin kokulu, çok uçucu sıvı.', formlar: [{ ad: 'Saf', tip: 'saf', w: 99.5, d: 0.79, vars: 100, cp: 2.16 }, { ad: 'Oje çıkarıcı (%60)', tip: 'sol', w: 60, d: 0.87, vars: 50, cp: 3.0 }],
    havuz: { sp: { aseton: 1 } }, isi: { H: -5, a: 3 },
    etiket: ['organik', 'keton', 'yanici', 'yakit'], nfpa: [1, 3, 0, ''], ghs: ['02', '07'], h: ['H225', 'H319', 'H336', 'EUH066'], risk: 2, sinir: { TWA: '250 ppm', STEL: '500 ppm', IDLH: '2500 ppm' },
    kullanim: 'Oje çıkarıcı, boya ve yapıştırıcı inceltici, laboratuvar cam temizliği, plastik (akrilik) çözücü.',
    bilesim: 'Üç karbon, altı hidrojen, bir oksijen; en basit keton. Vücutta da yağ yakımında az miktarda oluşur (keton cisimleri).',
    aciklama: 'Suyla her oranda karışır; parlama noktası −20 °C olduğu için oda sıcaklığında bile tutuşabilir. Çamaşır suyuyla hızlı ve ısı veren haloform tepkimesiyle kloroform oluşturur. Derişik hidrojen peroksit ve asitle patlayıcı organik peroksitler oluşabilir: ASLA karıştırılmaz.',
    zarar: ['Yangın; buharı baş dönmesi ve uyuşukluk yapar.', 'Cildi kurutur ve çatlatır.'], korunma: ['Havalandırma, alevden uzak; çamaşır suyu, peroksit ve nitrik asitten ayrı tutun.'], ilkyardim: ['Solunum: temiz hava.', 'Göz: su.'],
    depolama: 'Kapalı, serin.', uyumsuz: 'Hipokloritler (kloroform), hidrojen peroksit (patlayıcı peroksitler), nitrik/sülfürik asit karışımları, kloroform + baz.'
  });
  O({
    id: 'gliserin', ad: 'Gliserin', diger: ['Gliserol', 'E422'], formul: 'C3H8O3', mm: 92.09,
    gorunum: 'Renksiz, kokusuz, tatlı, yoğun ve kıvamlı sıvı.', formlar: [{ ad: 'Saf', tip: 'saf', w: 99, d: 1.26, vars: 20, cp: 2.4 }],
    havuz: { sp: { gliserin: 1 } }, isi: { H: -5.8, a: 3 },
    etiket: ['organik', 'alkol', 'yakit'], nfpa: [1, 1, 0, ''], ghs: [], h: [], risk: 0, sinir: { TWA: '10 mg/m³ (sis)' },
    kullanim: 'Kozmetik nemlendirici, sabun, gıda tatlandırıcı ve nem tutucu, elektronik sigara sıvısı, nitrogliserin üretimi, antifriz.',
    bilesim: 'Üç karbonlu, üç OH grubu taşıyan bir şeker alkolü. Yağların sabunlaşmasından yan ürün olarak elde edilir.',
    aciklama: 'Tek başına zararsızdır. Ancak potasyum permanganat kristalleriyle birkaç saniye-dakika sonra kendiliğinden alev alır. Kalsiyum hipoklorit ve derişik nitrik asit gibi güçlü yükseltgenlerle tehlikeli tepkimeler verir.',
    zarar: ['—'], korunma: ['Permanganat ve havuz klorundan ayrı tutun.'], ilkyardim: ['—'], depolama: 'Kapalı.', uyumsuz: 'Permanganat (tutuşma), kalsiyum hipoklorit, kromatlar, nitrik asit.'
  });
  O({
    id: 'eg', ad: 'Etilen glikol', diger: ['Antifriz', 'Monoetilen glikol (MEG)'], formul: 'C2H6O2', mm: 62.07,
    gorunum: 'Renksiz (antifrizde boyalı), tatlı, kıvamlı sıvı.', formlar: [{ ad: 'Saf', tip: 'saf', w: 99, d: 1.11, vars: 50, cp: 2.4 }, { ad: 'Antifriz (%50)', tip: 'sol', w: 50, d: 1.07, vars: 100, cp: 3.3 }],
    havuz: { sp: { eg: 1 } }, isi: { H: -6, a: 3 },
    etiket: ['organik', 'alkol', 'toksik', 'yakit'], nfpa: [2, 1, 0, ''], ghs: ['07', '08'], h: ['H302', 'H373'], risk: 2, sinir: { TWA: '25 ppm (buhar)', STEL: '50 ppm' },
    kullanim: 'Araç antifrizi ve soğutma sıvısı, kalorifer tesisatı antifrizi, PET plastik üretimi.',
    bilesim: 'İki karbon, iki OH grubu.',
    aciklama: 'Tatlı tadı yüzünden çocuklar ve hayvanlar için çekicidir ama zehirlidir: vücutta glikolik ve oksalik aside dönüşür, böbreklerde kalsiyum oksalat kristalleri oluşturur. Permanganatla kendiliğinden tutuşur.',
    zarar: ['Yutma: sarhoşluk benzeri dönem, ardından asidoz, böbrek yetmezliği (≈ 100 mL ölümcül).'], korunma: ['Çocuk ve hayvanlardan uzak, orijinal kapta.'], ilkyardim: ['Yutma: hemen 112/114 (panzehir hastanede).'],
    depolama: 'Kilitli, etiketli.', uyumsuz: 'Permanganat, güçlü yükseltgenler, kromatlar.'
  });
  O({
    id: 'benzin', ad: 'Benzin', diger: ['Gazolin', 'Kurşunsuz benzin'], formul: 'C8H18', mm: 114.23, karisim: 'organik',
    gorunum: 'Renksiz ya da açık sarı, karakteristik kokulu, sudan hafif sıvı.', formlar: [{ ad: 'Benzin', tip: 'saf', w: 100, d: 0.74, vars: 50, cp: 2.2 }],
    havuz: { sp: { benzin: 1 } },
    etiket: ['organik', 'yanici', 'yakit', 'karismaz', 'hidrokarbon'], nfpa: [1, 3, 0, ''], ghs: ['02', '07', '08', '09'], h: ['H224', 'H304', 'H315', 'H336', 'H340', 'H350', 'H361', 'H411'], risk: 3, sinir: { TWA: '300 ppm' },
    kullanim: 'Motor yakıtı. Leke çıkarıcı ya da çözücü olarak kullanımı çok tehlikelidir.',
    bilesim: 'Yüzlerce hidrokarbonun karışımı: alkanlar (izooktan), aromatikler (benzen, toluen, ksilen – BTEX) ve katkılar. Formül, temsilî bileşen izooktandır.',
    aciklama: 'Parlama noktası −43 °C civarındadır: buharı yerde yayılır ve uzaktaki kıvılcımla tutuşur. Suyla karışmaz, üstte yüzer; yanan benzin suyla söndürülmez. Benzen içeriği nedeniyle kanserojendir.',
    zarar: ['Patlayıcı buhar.', 'Yutulursa akciğere kaçarak kimyasal pnömoni (kusturulmaz!).', 'Kanser (benzen).'], korunma: ['Kapalı alanda kullanmayın; onaylı bidonda saklayın.'], ilkyardim: ['Yutma: KUSTURMAYIN, 112.', 'Cilt: sabunlu su.'],
    depolama: 'Onaylı metal/plastik bidon, havadar ve alevden uzak.', uyumsuz: 'Oksitleyiciler (yangın), statik elektrik ve kıvılcım.'
  });
  O({
    id: 'gazyagi', ad: 'Gazyağı', diger: ['Kerosen', 'Lamba yağı', 'Jet yakıtı'], formul: 'C12H26', mm: 170.33, karisim: 'organik',
    gorunum: 'Renksiz-açık sarı, yağımsı kokulu sıvı.', formlar: [{ ad: 'Gazyağı', tip: 'saf', w: 100, d: 0.80, vars: 50, cp: 2.0 }],
    havuz: { sp: { gazyagi: 1 } },
    etiket: ['organik', 'yanici', 'yakit', 'karismaz', 'hidrokarbon'], nfpa: [2, 2, 0, ''], ghs: ['02', '07', '08', '09'], h: ['H226', 'H304', 'H315', 'H336', 'H411'], risk: 2, sinir: { TWA: '200 mg/m³' },
    kullanim: 'Gaz lambası ve sobalar, jet yakıtı, metal temizleme, sodyum/potasyum saklama sıvısı.',
    bilesim: 'C₁₀–C₁₆ hidrokarbon karışımı. Formül, temsilî bileşen dodekandır.',
    aciklama: 'Benzinden daha az uçucudur (parlama noktası ≈ 40 °C). Suyla karışmaz, üstte yüzer. Yutulursa akciğere kaçma riski çok yüksektir.',
    zarar: ['Kimyasal pnömoni (özellikle çocuklarda).', 'Cilt kuruması.'], korunma: ['İçecek şişelerine koymayın.'], ilkyardim: ['Yutma: kusturmayın, 112.'], depolama: 'Onaylı kap.', uyumsuz: 'Güçlü oksitleyiciler.'
  });
  O({
    id: 'toluen', ad: 'Toluen (tiner)', diger: ['Tiner', 'Metilbenzen'], formul: 'C7H8', mm: 92.14, karisim: 'organik',
    gorunum: 'Renksiz, tatlımsı keskin kokulu sıvı.', formlar: [{ ad: 'Tiner / toluen', tip: 'saf', w: 100, d: 0.867, vars: 50, cp: 1.7 }],
    havuz: { sp: { toluen: 1 } },
    etiket: ['organik', 'yanici', 'yakit', 'karismaz', 'hidrokarbon'], nfpa: [2, 3, 0, ''], ghs: ['02', '07', '08'], h: ['H225', 'H304', 'H315', 'H336', 'H361d', 'H373'], risk: 3, sinir: { TWA: '20 ppm', IDLH: '500 ppm' },
    kullanim: 'Boya inceltici (selülozik tiner), yapıştırıcılar, oto boya, benzin katkısı.',
    bilesim: 'Benzen halkasına bağlı bir metil grubu. Selülozik tinerler toluen, ksilen, aseton, alkoller ve esterlerin karışımıdır.',
    aciklama: 'Çok yanıcıdır, suda çözünmez. Buharı merkezi sinir sistemini baskılar; bağımlılık yapıcı kötüye kullanımı ("tiner çekme") kalıcı beyin hasarına yol açar.',
    zarar: ['Baş dönmesi, bilinç kaybı; kronik beyin ve işitme hasarı; gebelikte zarar.'], korunma: ['Havalandırma, organik buhar filtreli maske, eldiven.'], ilkyardim: ['Temiz hava; yutma: kusturmayın, 112.'], depolama: 'Kapalı, alevden uzak.', uyumsuz: 'Nitrik asit, güçlü oksitleyiciler.'
  });
  O({
    id: 'dcm', ad: 'Diklorometan', diger: ['Metilen klorür', 'Boya sökücü'], formul: 'CH2Cl2', mm: 84.93, karisim: 'organik',
    gorunum: 'Renksiz, tatlımsı kokulu, sudan ağır uçucu sıvı.', formlar: [{ ad: 'Saf / boya sökücü', tip: 'saf', w: 100, d: 1.33, vars: 30, cp: 1.2 }],
    havuz: { sp: { dcm: 1 } },
    etiket: ['organik', 'klorlu-cozucu', 'karismaz', 'toksik'], nfpa: [2, 1, 0, ''], ghs: ['07', '08'], h: ['H315', 'H319', 'H336', 'H351'], risk: 3, sinir: { TWA: '50 ppm', IDLH: '2300 ppm' },
    kullanim: 'Boya ve vernik sökücüler (AB\'de tüketiciye satışı yasak), kafeinsizleştirme (eski), laboratuvar ekstraksiyonu, yapıştırıcı.',
    bilesim: 'Bir karbon, iki hidrojen, iki klor.',
    aciklama: 'Neredeyse yanmaz ama çok uçucudur; buharı havadan ağırdır ve çukurlarda birikir. Vücutta karbon monoksite dönüşür. Suyla karışmaz ve dibe çöker. Alkali metaller ve alüminyum/magnezyum tozlarıyla patlayıcı tepkime verir.',
    zarar: ['Kapalı alanda bilinç kaybı ve ölüm (boya sökme kazaları).', 'Kanserojen şüphesi.'], korunma: ['Yalnızca çok iyi havalandırmada; normal maskeler korumaz.'], ilkyardim: ['Temiz hava, 112.'],
    depolama: 'Kapalı, serin.', uyumsuz: 'Alkali metaller, Al/Mg tozu, güçlü bazlar, nitrik asit.'
  });
  O({
    id: 'eter', ad: 'Dietil eter', diger: ['Eter', 'Etil eter'], formul: 'C4H10O', mm: 74.12, karisim: 'organik',
    gorunum: 'Renksiz, tatlımsı kokulu, son derece uçucu sıvı.', formlar: [{ ad: 'Saf', tip: 'saf', w: 100, d: 0.713, vars: 30, cp: 2.3 }],
    havuz: { sp: { eter: 1 } },
    etiket: ['organik', 'yanici', 'yakit', 'karismaz', 'peroksit-olusturan'], nfpa: [2, 4, 1, ''], ghs: ['02', '07'], h: ['H224', 'H302', 'H336', 'EUH019', 'EUH066'], risk: 3, sinir: { TWA: '400 ppm', IDLH: '1900 ppm' },
    kullanim: 'Laboratuvar çözücüsü, motor marş spreyleri, tarihsel anestezik.',
    bilesim: 'İki etil grubunun bir oksijenle bağlanması.',
    aciklama: 'Kaynama noktası 34,6 °C, parlama noktası −45 °C: en yanıcı sıvılardandır; sıcak bir yüzey (160 °C) bile tutuşturabilir. Havada ve ışıkta beklerken patlayıcı peroksitler biriktirir (EUH019).',
    zarar: ['Patlama/yangın; uyuşukluk, bilinç kaybı.'], korunma: ['Açıldıktan sonra tarih yazılmalı, uzun süre saklanmamalı.'], ilkyardim: ['Temiz hava.'], depolama: 'Kıvılcım korumalı buzdolabı, karanlık.', uyumsuz: 'Oksitleyiciler, hava + ışık (peroksit), halojenler.'
  });
  O({
    id: 'terebentin', ad: 'Terebentin', diger: ['Neft yağı (bitkisel)', 'Ressam tineri'], formul: 'C10H16', mm: 136.23, karisim: 'organik',
    gorunum: 'Renksiz-açık sarı, çam kokulu sıvı.', formlar: [{ ad: 'Saf', tip: 'saf', w: 100, d: 0.86, vars: 30, cp: 1.8 }],
    havuz: { sp: { terebentin: 1 } },
    etiket: ['organik', 'yanici', 'yakit', 'karismaz'], nfpa: [1, 3, 0, ''], ghs: ['02', '07', '08', '09'], h: ['H226', 'H302', 'H304', 'H312', 'H317', 'H332', 'H411'], risk: 2, sinir: { TWA: '20 ppm', IDLH: '800 ppm' },
    kullanim: 'Yağlı boya inceltici, fırça temizliği, cila.', bilesim: 'Çam reçinesinin damıtılmasıyla elde edilen terpenler (α-pinen, β-pinen).',
    aciklama: 'Yanıcıdır; terebentin emdirilmiş bezler havada yükseltgenirken ısınıp kendiliğinden tutuşabilir. Derişik nitrik asit ve halojenlerle şiddetli tepkime verir.',
    zarar: ['Cilt alerjisi, yutulursa akciğere kaçma.'], korunma: ['Kullanılmış bezleri suyla ıslatıp kapalı metal kapta atın.'], ilkyardim: ['Yutma: kusturmayın.'], depolama: 'Kapalı.', uyumsuz: 'Nitrik asit, klor, güçlü oksitleyiciler.'
  });
  O({
    id: 'etilasetat', ad: 'Etil asetat', diger: ['Asetonsuz oje çıkarıcı', 'Ester'], formul: 'C4H8O2', mm: 88.11, karisim: 'organik',
    gorunum: 'Renksiz, meyvemsi kokulu sıvı.', formlar: [{ ad: 'Saf', tip: 'saf', w: 99, d: 0.90, vars: 50, cp: 1.9 }],
    havuz: { sp: { etilasetat: 1 } },
    etiket: ['organik', 'yanici', 'yakit', 'karismaz', 'ester'], nfpa: [1, 3, 0, ''], ghs: ['02', '07'], h: ['H225', 'H319', 'H336', 'EUH066'], risk: 2, sinir: { TWA: '400 ppm', IDLH: '2000 ppm' },
    kullanim: '"Asetonsuz" oje çıkarıcılar, yapıştırıcılar, kahve ve çayda kafein ekstraksiyonu, böcek koleksiyonu kavanozları.',
    bilesim: 'Etanol ve asetik asidin esteri.', aciklama: 'Suda kısmen çözünür (%8). Kuvvetli bazlarla etanol ve asetata hidroliz olur. Yanıcıdır.',
    zarar: ['Yangın; göz tahrişi; baş dönmesi.'], korunma: ['Havalandırma.'], ilkyardim: ['Temiz hava.'], depolama: 'Kapalı.', uyumsuz: 'Güçlü oksitleyiciler, kuvvetli bazlar, nitratlar.'
  });
  O({
    id: 'formaldehit', ad: 'Formaldehit (formalin)', diger: ['Formalin', 'Metanal'], formul: 'CH2O', mm: 30.03,
    gorunum: 'Renksiz, çok keskin ve boğucu kokulu sıvı (gazın sudaki çözeltisi).', formlar: [{ ad: 'Formalin (%37)', tip: 'sol', w: 37, d: 1.09, vars: 30, cp: 3.0 }],
    havuz: { sp: { formaldehit: 1 } },
    etiket: ['organik', 'aldehit', 'toksik', 'kanserojen', 'indirgen'], nfpa: [3, 2, 0, ''], ghs: ['05', '06', '08'], h: ['H301', 'H311', 'H314', 'H317', 'H331', 'H341', 'H350'], risk: 4, sinir: { TWA: '0,1 ppm', STEL: '0,3 ppm', IDLH: '20 ppm' },
    kullanim: 'Biyolojik örneklerin saklanması, tahnit, dezenfektan, yapı panellerinde (MDF, sunta) reçine.',
    bilesim: 'Bir karbon, iki hidrojen, bir oksijen; en basit aldehit. Formalin, polimerleşmeyi önlemek için %10–15 metanol içerir.',
    aciklama: 'İnsan kanserojenidir (nazofarenks kanseri, lösemi). Proteinleri çapraz bağlayarak dokuyu sertleştirir. HCl ile birlikte son derece kanserojen bis(klorometil) eter oluşabilir.',
    zarar: ['Göz, burun ve solunum yolu yanığı; astım ve cilt alerjisi; kanser.'], korunma: ['Çeker ocak, eldiven; yeni mobilya odalarını havalandırın.'], ilkyardim: ['Göz/cilt: 15 dakika su.', 'Solunum: temiz hava.'],
    depolama: 'Kapalı, 15 °C üzerinde (soğukta polimerleşir).', uyumsuz: 'HCl (bis-klorometil eter), oksitleyiciler, bazlar, fenoller.'
  });
  O({
    id: 'yag', ad: 'Bitkisel yağ', diger: ['Ayçiçek yağı', 'Zeytinyağı', 'Trigliserit'], formul: 'C57H104O6', mm: 885.4, karisim: 'organik',
    gorunum: 'Sarı, kokusuz-hafif kokulu, sudan hafif sıvı.', formlar: [{ ad: 'Sıvı yağ', tip: 'saf', w: 100, d: 0.92, vars: 50, cp: 2.0 }],
    havuz: { sp: { yag: 1 } },
    etiket: ['organik', 'yakit', 'karismaz', 'yag', 'gida'], nfpa: [0, 1, 0, ''], ghs: [], h: [], risk: 0, sinir: {},
    kullanim: 'Gıda, sabun, biyodizel, kozmetik.', bilesim: 'Gliserin omurgasına bağlı üç yağ asidi (trigliserit). Formül, temsilî bileşen trioleindir.',
    aciklama: 'Suyla karışmaz, üstte yüzer. Kuvvetli bazla ısıtılınca sabunlaşır. Kızgın yağa su dökülmesi buhar patlaması ve yangın topu yaratır. Yağlı bezler (özellikle keten yağı) kendiliğinden tutuşabilir. Güçlü yükseltgenlerle (havuz kloru, permanganat) yangın çıkarır.',
    zarar: ['Kızgın yağ yanıkları; yağ yangını.'], korunma: ['Yağ yangınına su dökmeyin: kapağını kapatın, yangın battaniyesi kullanın.'], ilkyardim: ['Yanık: 20 dakika serin su.'], depolama: '—', uyumsuz: 'Güçlü oksitleyiciler, kuvvetli bazlar (sabunlaşma).'
  });
  O({
    id: 'seker', ad: 'Şeker (sakaroz)', diger: ['Toz şeker', 'Çay şekeri', 'Sukroz'], formul: 'C12H22O11', mm: 342.30,
    gorunum: 'Beyaz kristaller.', formlar: [{ ad: 'Toz şeker', tip: 'kati', w: 100, vars: 10 }, { ad: 'Şerbet (%50)', tip: 'sol', w: 50, d: 1.23, vars: 100 }],
    havuz: { sp: { seker: 1 } }, isi: { H: 5.4, a: 20 },
    etiket: ['organik', 'yakit', 'gida', 'seker'], nfpa: [0, 1, 0, ''], ghs: [], h: [], risk: 0, sinir: { TWA: '10 mg/m³ (toz)' },
    kullanim: 'Gıda; fermantasyon hammaddesi.', bilesim: 'Bir glukoz ve bir fruktoz biriminin bağlanmasıyla oluşan disakkarit: 12 karbon, 22 hidrojen, 11 oksijen.',
    aciklama: 'Zararsızdır; ancak derişik sülfürik asit onu kömürleştirir ve nitrat/klorat gibi yükseltgenlerle karışımı hızla yanar. Şeker tozu bulutları patlayabilir (şeker fabrikası kazaları).',
    zarar: ['—'], korunma: ['—'], ilkyardim: ['—'], depolama: 'Kuru.', uyumsuz: 'Derişik sülfürik asit, yükseltgenler (nitratlar, kloratlar, permanganat).'
  });
  O({
    id: 'nisasta', ad: 'Nişasta', diger: ['Mısır nişastası', 'Buğday nişastası'], formul: '(C6H10O5)n', mm: 162.14,
    gorunum: 'Beyaz, ince toz.', formlar: [{ ad: 'Nişasta çözeltisi (%1)', tip: 'sol', w: 1, d: 1.0, vars: 20 }, { ad: 'Toz', tip: 'kati', w: 100, vars: 5 }],
    havuz: { sp: { nisasta: 1 } },
    etiket: ['organik', 'gida', 'indikator-iyot'], nfpa: [0, 1, 0, ''], ghs: [], h: [], risk: 0, sinir: { TWA: '10 mg/m³' },
    kullanim: 'Gıda kıvam artırıcı, kâğıt ve tekstil, iyot göstergesi (iyot-nişasta testi).', bilesim: 'Yüzlerce glukoz biriminden oluşan polisakkarit (amiloz + amilopektin).',
    aciklama: 'İyotla koyu mavi-siyah kompleks verir: hem nişasta hem iyot için hassas bir testtir. Tozu havada patlayıcı bulut oluşturabilir.',
    zarar: ['—'], korunma: ['—'], ilkyardim: ['—'], depolama: 'Kuru.', uyumsuz: 'Güçlü yükseltgenler.'
  });
  O({
    id: 'deterjan', ad: 'Bulaşık deterjanı (SLS)', diger: ['Sıvı deterjan', 'Sodyum lauril sülfat'], formul: 'C12H25NaO4S', mm: 288.38,
    gorunum: 'Renkli, kokulu, köpüren sıvı.', formlar: [{ ad: 'Sıvı deterjan (%15 aktif)', tip: 'sol', w: 15, d: 1.03, vars: 20 }],
    havuz: { ion: { Na: 1, DS: 1 }, sp: { deterjan: 1 } },
    etiket: ['organik', 'yuzey-aktif'], nfpa: [1, 0, 0, ''], ghs: ['07'], h: ['H315', 'H319'], risk: 0, sinir: {},
    kullanim: 'Bulaşık, el ve yüzey temizliği; "fil diş macunu" deneyinde köpük yapıcı.', bilesim: 'Anyonik yüzey aktif maddeler (SLS/SLES), su, tuz, koku ve renk vericiler.',
    aciklama: 'Yüzey gerilimini düşürür ve gaz kabarcıklarını köpük olarak hapseder. Sabun gibi sert suyla tortu yapmaz. Kendi başına tehlikesizdir.',
    zarar: ['Göz tahrişi.'], korunma: ['—'], ilkyardim: ['Göz: su.'], depolama: '—', uyumsuz: 'Çamaşır suyuyla genelde sorunsuzdur, ancak amonyak içeren deterjanlar (cam deterjanları) çamaşır suyuyla karıştırılmamalıdır.'
  });
  O({
    id: 'naftalin', ad: 'Naftalin', diger: ['Güve topu'], formul: 'C10H8', mm: 128.17, karisim: 'kati',
    gorunum: 'Beyaz, keskin kokulu, süblimleşen kristaller.', formlar: [{ ad: 'Güve topu', tip: 'kati', w: 99, vars: 5 }],
    havuz: { sp: { naftalin: 1 } },
    etiket: ['organik', 'yanici', 'toksik', 'yakit'], nfpa: [2, 2, 0, ''], ghs: ['07', '08', '09'], h: ['H228', 'H302', 'H351', 'H410'], risk: 2, sinir: { TWA: '10 ppm', IDLH: '250 ppm' },
    kullanim: 'Güve kovucu (bugün pek çok ülkede yerini başka maddelere bıraktı), boya ve plastik hammaddesi.', bilesim: 'İki benzen halkasının kaynaşmasıyla oluşan aromatik hidrokarbon.',
    aciklama: 'Oda sıcaklığında süblimleşerek buhar verir. G6PD eksikliği olan kişilerde ve bebeklerde kansızlık (hemolitik anemi) yapar. Yanıcıdır.',
    zarar: ['Yutulursa hemoliz; kanserojen şüphesi.'], korunma: ['Çocuklardan uzak; kapalı dolaplarda kullanın.'], ilkyardim: ['Yutma: 114.'], depolama: 'Kapalı.', uyumsuz: 'Güçlü oksitleyiciler.'
  });
  O({
    id: 'lpg', ad: 'Tüp gaz (LPG: propan-bütan)', diger: ['Bütan', 'Propan', 'Çakmak gazı'], formul: 'C4H10', mm: 58.12, kat: 'organik',
    gorunum: 'Renksiz, kokusuz gaz; güvenlik için kokulandırılır (merkaptan).', formlar: [{ ad: 'Gaz', tip: 'gaz', w: 100, vars: 1 }],
    havuz: { sp: { lpg: 1 } },
    etiket: ['organik', 'yanici', 'yakit', 'gaz'], nfpa: [1, 4, 0, ''], ghs: ['02', '04'], h: ['H220', 'H280'], risk: 3, sinir: { TWA: '1000 ppm', IDLH: '%10 LEL' },
    kullanim: 'Mutfak ve ısınma tüpleri, çakmaklar, kamp ocakları, sprey itici gazı, otogaz.', bilesim: 'Propan (C₃H₈) ve bütan (C₄H₁₀) karışımı; basınç altında sıvılaştırılmıştır.',
    aciklama: 'Havadan ağırdır, yere çöker ve bodrum, kuyu gibi alçak yerlerde birikir. Havada %1,8–9,5 arasında patlayıcıdır. Sıvı hâli ciltte donma yanığı yapar.',
    zarar: ['Patlama; yüksek derişimde oksijen yetersizliği ile boğulma.'], korunma: ['Gaz kokusu alınırsa elektrik düğmelerine dokunmayın, pencereleri açın, vanayı kapatın, 187 doğalgaz acil / 112.'], ilkyardim: ['Temiz hava.'],
    depolama: 'Dik, havadar, ısıdan uzak.', uyumsuz: 'Oksitleyiciler, klor, alev ve kıvılcım.'
  });
  O({
    id: 'kurubuz', ad: 'Kuru buz (katı CO₂)', diger: ['Kuru buz', 'Karbondioksit (katı)'], formul: 'CO2', mm: 44.01, kat: 'diger', karisim: 'kati',
    gorunum: 'Beyaz, −78,5 °C\'de süblimleşen katı.', formlar: [{ ad: 'Pelet', tip: 'kati', w: 100, vars: 20, cp: 0.8 }],
    havuz: { sp: { CO2s: 1 } },
    etiket: ['gaz-kaynagi', 'soguk'], nfpa: [3, 0, 0, ''], ghs: ['04'], h: ['H281'], risk: 2, sinir: { TWA: '5000 ppm', IDLH: '40000 ppm' },
    kullanim: 'Gıda ve aşı taşıma soğutması, sahne sisi, kuru buz püskürtmeli temizlik.', bilesim: 'Katı karbondioksit: bir karbon, iki oksijen.',
    aciklama: 'Doğrudan gaza dönüşür (1 kg → yaklaşık 550 L gaz). Kapalı kapta patlar; küçük ve kapalı yerlerde (araç, asansör) CO₂ birikimiyle bilinç kaybı yapar. Çıplak elle tutulursa donma yanığı.',
    zarar: ['Donma yanığı; kapalı kapta patlama; boğulma.'], korunma: ['Kalın eldiven; havadar ortam; asla kapalı şişe veya kutuya koymayın.'], ilkyardim: ['Donma: ılık (sıcak değil) su.'], depolama: 'Havalandırmalı köpük kutuda.', uyumsuz: 'Kapalı kaplar; alkali metaller.'
  });

  /* =================== İNDİKATÖRLER, KATALİZÖRLER =================== */
  function I(o) { o.kat = 'indikator'; K(o); }
  I({ id: 'fenolftalein', ad: 'Fenolftalein', diger: ['Fenolftalein çözeltisi'], formul: 'C20H14O4', mm: 318.32,
    gorunum: 'Renksiz çözelti (%1 alkolde).', formlar: [{ ad: '%1 alkollü çözelti (birkaç damla)', tip: 'sol', w: 1, d: 0.81, vars: 1, cozucu: 'alkol', cp: 2.5 }],
    havuz: { sp: { fenolftalein: 1 } }, etiket: ['indikator'], nfpa: [1, 3, 0, ''], ghs: ['08'], h: ['H341', 'H350', 'H361f'], risk: 1, sinir: {},
    kullanim: 'Asit-baz titrasyonu göstergesi; eskiden müshil ilacı (kanser şüphesiyle bırakıldı); "görünmez mürekkep" deneyi.', bilesim: 'Ftalein boyası; 20 karbon, 14 hidrojen, 4 oksijen.',
    aciklama: 'pH 8,2\'nin altında renksiz, 8,2–10 arasında pembe, 10\'un üzerinde koyu fuşya; çok kuvvetli bazda (pH > 13) yeniden renksizleşir. Kuvvetli asit–kuvvetli baz titrasyonlarında dönüm noktasını gösterir.',
    zarar: ['Kanserojen şüphesi (yüksek dozda, uzun süre).'], korunma: ['—'], ilkyardim: ['—'], depolama: 'Kapalı.', uyumsuz: '—' });
  I({ id: 'universal', ad: 'Universal indikatör', diger: ['pH indikatörü'], formul: '', mm: 300,
    gorunum: 'Turuncu-yeşil çözelti.', formlar: [{ ad: 'Birkaç damla', tip: 'sol', w: 0.1, d: 0.9, vars: 1, cp: 3.0 }],
    havuz: { sp: { universal: 1 } }, etiket: ['indikator'], nfpa: [1, 2, 0, ''], ghs: ['02'], h: ['H225'], risk: 0, sinir: {},
    kullanim: 'pH\'ı renk skalasıyla yaklaşık ölçmek.', bilesim: 'Timol mavisi, metil kırmızısı, bromtimol mavisi ve fenolftalein karışımı (alkollü).',
    aciklama: 'pH 1–2 kırmızı, 4 turuncu, 6 sarı, 7 yeşil, 8–9 mavi-yeşil, 10 mavi, 12+ mor.', zarar: ['Alkollü çözelti yanıcı.'], korunma: ['—'], ilkyardim: ['—'], depolama: '—', uyumsuz: '—' });
  I({ id: 'lahana', ad: 'Kırmızı lahana suyu', diger: ['Antosiyanin', 'Doğal pH göstergesi'], formul: '', mm: 450,
    gorunum: 'Mor-mavi sıvı.', formlar: [{ ad: 'Lahana suyu', tip: 'sol', w: 0.2, d: 1.0, vars: 10 }],
    havuz: { sp: { lahana: 1 } }, etiket: ['indikator', 'gida'], nfpa: [0, 0, 0, ''], ghs: [], h: [], risk: 0, sinir: {},
    kullanim: 'Evde pH deneyleri.', bilesim: 'Kırmızı lahanadaki antosiyanin (siyanidin glikozitleri) boyaları.',
    aciklama: 'Asitte kırmızı-pembe, nötrde mor, hafif bazda mavi-yeşil, kuvvetli bazda sarı olur. Sirke, karbonat, çamaşır suyu ile renk dönüşümleri çok çarpıcıdır (çamaşır suyu ayrıca boyayı ağartır).', zarar: ['—'], korunma: ['—'], ilkyardim: ['—'], depolama: 'Buzdolabında birkaç gün.', uyumsuz: '—' });
  I({ id: 'turnusol', ad: 'Turnusol', diger: ['Litmus'], formul: '', mm: 300,
    gorunum: 'Mor çözelti ya da kâğıt.', formlar: [{ ad: 'Çözelti (damla)', tip: 'sol', w: 0.5, d: 1.0, vars: 1 }],
    havuz: { sp: { turnusol: 1 } }, etiket: ['indikator'], nfpa: [0, 0, 0, ''], ghs: [], h: [], risk: 0, sinir: {},
    kullanim: 'Basit asit-baz testi.', bilesim: 'Likenlerden elde edilen boya karışımı.', aciklama: 'pH 4,5\'in altında kırmızı, 8,3\'ün üzerinde mavi.', zarar: ['—'], korunma: ['—'], ilkyardim: ['—'], depolama: '—', uyumsuz: '—' });
  I({ id: 'metiloranj', ad: 'Metil oranj', diger: [], formul: 'C14H14N3NaO3S', mm: 327.33,
    gorunum: 'Turuncu çözelti.', formlar: [{ ad: '%0,1 çözelti (damla)', tip: 'sol', w: 0.1, d: 1.0, vars: 1 }],
    havuz: { sp: { metiloranj: 1 } }, etiket: ['indikator'], nfpa: [1, 0, 0, ''], ghs: ['06'], h: ['H301'], risk: 1, sinir: {},
    kullanim: 'Kuvvetli asit–zayıf baz titrasyonları (ör. HCl ile karbonat).', bilesim: 'Azo boyası.', aciklama: 'pH 3,1\'in altında kırmızı, 4,4\'ün üzerinde sarı-turuncu.', zarar: ['Yutulursa zehirli.'], korunma: ['—'], ilkyardim: ['—'], depolama: '—', uyumsuz: '—' });
  I({ id: 'btb', ad: 'Bromtimol mavisi', diger: ['BTB'], formul: 'C27H28Br2O5S', mm: 624.38,
    gorunum: 'Mavi-yeşil çözelti.', formlar: [{ ad: '%0,04 çözelti (damla)', tip: 'sol', w: 0.04, d: 1.0, vars: 1 }],
    havuz: { sp: { btb: 1 } }, etiket: ['indikator'], nfpa: [1, 0, 0, ''], ghs: [], h: [], risk: 0, sinir: {},
    kullanim: 'Nötr nokta yakınındaki pH değişimleri, akvaryum test kitleri, nefesteki CO₂ deneyi.', bilesim: 'Sülfonftalein boyası.', aciklama: 'pH 6\'nın altında sarı, 7 civarında yeşil, 7,6\'nın üzerinde mavi.', zarar: ['—'], korunma: ['—'], ilkyardim: ['—'], depolama: '—', uyumsuz: '—' });

  K({ id: 'mno2', ad: 'Mangan dioksit', diger: ['Pirolüzit', 'Pil tozu'], formul: 'MnO2', kat: 'diger', mm: 86.94, karisim: 'kati',
    gorunum: 'Siyah toz.', formlar: [{ ad: 'Toz', tip: 'kati', w: 99, vars: 1, cp: 0.6 }],
    havuz: { sp: { MnO2: 1 } }, etiket: ['katalizor', 'oksitleyici'], nfpa: [1, 0, 0, 'OX'], ghs: ['07'], h: ['H302', 'H332'], risk: 1, sinir: { TWA: 'Mn olarak 0,02 mg/m³ (solunabilir)' },
    kullanim: 'Alkalin ve çinko-karbon pillerin katodu, cam renk giderici, hidrojen peroksit bozunma katalizörü.', bilesim: 'Bir mangan (+4), iki oksijen.',
    aciklama: 'Hidrojen peroksitin bozunmasını çok hızlandırır (laboratuvarda oksijen elde etme). Derişik HCl ile ısıtılınca klor verir. Mangan tozu uzun süre solunursa Parkinson benzeri sinir hasarı yapar.',
    zarar: ['Kronik mangan zehirlenmesi (manganizm).'], korunma: ['Tozunu solumayın.'], ilkyardim: ['—'], depolama: 'Kapalı.', uyumsuz: 'Hidrojen peroksit (hızlı O₂), derişik HCl (Cl₂), indirgenler, alüminyum tozu.' });
  K({ id: 'maya', ad: 'Kuru maya (katalaz)', diger: ['Ekmek mayası', 'Patates', 'Ciğer (katalaz kaynağı)'], formul: '', kat: 'diger', mm: 1000, karisim: 'kati',
    gorunum: 'Bej granüller.', formlar: [{ ad: 'Kuru maya', tip: 'kati', w: 100, vars: 5, cp: 1.5 }],
    havuz: { sp: { katalaz: 1 } }, etiket: ['katalizor', 'gida'], nfpa: [0, 0, 0, ''], ghs: [], h: [], risk: 0, sinir: {},
    kullanim: 'Ekmek ve hamur mayalama; okul deneylerinde katalaz enzimi kaynağı.', bilesim: 'Saccharomyces cerevisiae hücreleri; içlerindeki katalaz enzimi.',
    aciklama: 'Katalaz, hücrelerdeki zararlı hidrojen peroksiti saniyede milyonlarca molekül hızla su ve oksijene ayırır. Yaraya dökülen oksijenli suyun köpürmesi de kandaki katalaz yüzündendir.',
    zarar: ['—'], korunma: ['—'], ilkyardim: ['—'], depolama: 'Serin, kuru.', uyumsuz: '—' });
  K({ id: 'iyot', ad: 'İyot tentürü', diger: ['Tentürdiyot', 'Lugol'], formul: 'I2', kat: 'oksitleyici', mm: 253.81,
    gorunum: 'Koyu kahverengi-kızıl sıvı.', formlar: [{ ad: 'Tentür (%2 I₂ + KI, alkollü)', tip: 'sol', w: 2, d: 0.93, vars: 5, ekstra: { ion: { K: 1.2, I: 1.2 }, sp: { etanol: 80 } }, cp: 3.0 }],
    havuz: { sp: { I2: 1 } }, etiket: ['oksitleyici', 'iyot'], nfpa: [2, 2, 0, ''], ghs: ['02', '07', '09'], h: ['H226', 'H312', 'H332', 'H400'], risk: 1, sinir: { TWA: '0,01 ppm', IDLH: '2 ppm' },
    kullanim: 'Yara antiseptiği (eski), su arıtma tabletleri, nişasta testi, tiroid tıbbında.', bilesim: 'İyot (I₂) ve potasyum iyodürün su-alkol karışımındaki çözeltisi (iyot, I₃⁻ kompleksi olarak çözünür).',
    aciklama: 'Nişastayla mavi-siyah renk verir; C vitamini ve tiyosülfat iyodu renksizleştirir. Amonyakla birlikte kurutulursa dokunmaya duyarlı, patlayıcı azot triiyodür oluşabilir.',
    zarar: ['Ciltte leke ve tahriş; yutulursa ağız-mide yanığı.'], korunma: ['Amonyakla karıştırıp kurutmayın.'], ilkyardim: ['Yutma: 114 (nişastalı su verilebilir).'], depolama: 'Kahverengi şişe.', uyumsuz: 'Amonyak (patlayıcı NI₃), aktif metaller, asetilen.' });
})(typeof window !== 'undefined' ? window : globalThis);
