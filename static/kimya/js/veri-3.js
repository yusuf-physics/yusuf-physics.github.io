/* Kimya Simülatörü — sözlükler, tehlike kuralları ve hazır deneyler */
(function (root) {
  var V = root.KIMYA_VERI = root.KIMYA_VERI || {};

  V.kategoriler = [
    { id: 'asit', ad: 'Asitler', renk: '#d9534f' },
    { id: 'baz', ad: 'Bazlar', renk: '#3b7dd8' },
    { id: 'oksitleyici', ad: 'Yükseltgenler', renk: '#e0a020' },
    { id: 'tuz', ad: 'Tuzlar', renk: '#5a9e6f' },
    { id: 'metal', ad: 'Metaller', renk: '#8a8f99' },
    { id: 'organik', ad: 'Organik / çözücü / yakıt', renk: '#a0612f' },
    { id: 'indikator', ad: 'İndikatörler', renk: '#9b59b6' },
    { id: 'diger', ad: 'Diğer', renk: '#607080' }
  ];

  V.ghs = {
    '01': { ad: 'Patlayıcı', aciklama: 'Patlayıcı maddeler, kendiliğinden tepkimeye girenler, organik peroksitler.' },
    '02': { ad: 'Yanıcı', aciklama: 'Yanıcı gaz, sıvı ve katılar; havada kendiliğinden tutuşanlar; suyla yanıcı gaz çıkaranlar.' },
    '03': { ad: 'Yükseltgen', aciklama: 'Yangına neden olabilir veya yangını şiddetlendirir (oksijen sağlar).' },
    '04': { ad: 'Basınçlı gaz', aciklama: 'Basınç altında gaz; ısıtılırsa patlayabilir; soğutulmuş gaz donma yanığı yapar.' },
    '05': { ad: 'Aşındırıcı', aciklama: 'Ciltte ve gözde ağır yanık; metalleri aşındırır.' },
    '06': { ad: 'Akut toksik (kurukafa)', aciklama: 'Yutulduğunda, ciltle temasta veya solunduğunda öldürücü/zehirli.' },
    '07': { ad: 'Zararlı / tahriş edici', aciklama: 'Tahriş, alerji, uyuşukluk; daha düşük derecede akut toksisite.' },
    '08': { ad: 'Ciddi sağlık tehlikesi', aciklama: 'Kanserojen, mutajen, üreme toksiği, solunum alerjeni, organ hasarı, aspirasyon tehlikesi.' },
    '09': { ad: 'Çevreye zararlı', aciklama: 'Sucul canlılar için toksik.' }
  };

  V.hkod = {
    H220: 'Aşırı yanıcı gaz.', H224: 'Aşırı yanıcı sıvı ve buhar.', H225: 'Kolay alevlenir sıvı ve buhar.', H226: 'Alevlenir sıvı ve buhar.', H228: 'Alevlenir katı.',
    H252: 'Büyük miktarlarda kendiliğinden ısınır; alev alabilir.', H260: 'Suyla temasında kendiliğinden tutuşabilen yanıcı gazlar çıkarır.', H261: 'Suyla temasında yanıcı gazlar çıkarır.',
    H271: 'Yangına veya patlamaya neden olabilir; kuvvetli yükseltgen.', H272: 'Yangını şiddetlendirebilir; yükseltgen.', H280: 'Basınçlı gaz içerir; ısıtıldığında patlayabilir.', H281: 'Soğutulmuş gaz içerir; kriyojenik yanık veya yaralanmaya neden olabilir.',
    H290: 'Metalleri aşındırabilir.', H300: 'Yutulması hâlinde öldürücüdür.', H301: 'Yutulması hâlinde toksiktir.', H302: 'Yutulması hâlinde zararlıdır.', H304: 'Yutulması ve solunum yoluna nüfuz etmesi hâlinde öldürücü olabilir.',
    H310: 'Cilt ile temasında öldürücüdür.', H311: 'Cilt ile temasında toksiktir.', H312: 'Cilt ile temasında zararlıdır.', H314: 'Ciddi cilt yanıklarına ve göz hasarına yol açar.', H315: 'Cilt tahrişine yol açar.',
    H317: 'Alerjik cilt reaksiyonuna yol açabilir.', H318: 'Ciddi göz hasarına yol açar.', H319: 'Ciddi göz tahrişine yol açar.', H330: 'Solunması hâlinde öldürücüdür.', H331: 'Solunması hâlinde toksiktir.',
    H332: 'Solunması hâlinde zararlıdır.', H334: 'Solunması hâlinde alerji veya astım belirtilerine ya da solunum güçlüğüne yol açabilir.', H335: 'Solunum yolu tahrişine yol açabilir.', H336: 'Rehavete veya baş dönmesine yol açabilir.',
    H340: 'Genetik kusurlara yol açabilir.', H341: 'Genetik kusurlara yol açma şüphesi var.', H350: 'Kansere yol açabilir.', H351: 'Kansere yol açma şüphesi var.',
    H360D: 'Doğmamış çocukta hasara yol açabilir.', H360FD: 'Üremeye zarar verebilir; doğmamış çocukta hasara yol açabilir.', H360Df: 'Doğmamış çocukta hasara yol açabilir; üremeye zarar verme şüphesi var.',
    H361: 'Üremeye veya doğmamış çocuğa zarar verme şüphesi var.', H361d: 'Doğmamış çocukta hasara yol açma şüphesi var.', H361f: 'Üremeye zarar verme şüphesi var.',
    H370: 'Organlarda hasara yol açar.', H372: 'Uzun süreli veya tekrarlı maruziyet sonucunda organlarda hasara yol açar.', H373: 'Uzun süreli veya tekrarlı maruziyet sonucunda organlarda hasara yol açabilir.',
    H400: 'Sucul ortamda çok toksiktir.', H410: 'Sucul ortamda uzun süre kalıcı, çok toksik etki.', H411: 'Sucul ortamda uzun süre kalıcı, toksik etki.', H412: 'Sucul ortamda uzun süre kalıcı, zararlı etki.',
    EUH014: 'Suyla şiddetli tepkimeye girer.', EUH019: 'Patlayıcı peroksitler oluşturabilir.', EUH031: 'Asitlerle temasında toksik gaz çıkarır.', EUH032: 'Asitlerle temasında çok toksik gaz çıkarır.', EUH066: 'Tekrarlanan maruziyet ciltte kuruluk veya çatlamaya yol açabilir.'
  };

  V.nfpaAciklama = {
    saglik: ['Normal maddeden farksız.', 'Hafif tahriş; küçük kalıcı hasar.', 'Yoğun veya sürekli maruziyette geçici iş göremezlik.', 'Kısa maruziyette ciddi geçici ya da kalıcı hasar.', 'Çok kısa maruziyette ölüm veya ağır kalıcı hasar.'],
    yanicilik: ['Yanmaz.', 'Ancak ön ısıtmayla tutuşur (parlama noktası > 93 °C).', 'Orta ısıtmayla tutuşur (38–93 °C).', 'Oda sıcaklığında tutuşur (< 38 °C).', 'Hızla buharlaşır, kolayca tutuşur (< 23 °C, kaynama < 38 °C).'],
    kararsizlik: ['Kararlı.', 'Yüksek sıcaklıkta kararsızlaşabilir.', 'Şiddetli kimyasal değişime uğrar; suyla şiddetli tepkime verebilir.', 'Güçlü başlatıcı veya ısıtmayla patlayabilir.', 'Normal koşullarda patlayabilir.'],
    ozel: { W: 'Suyla tehlikeli tepkime verir: su kullanmayın.', OX: 'Yükseltgen.', COR: 'Aşındırıcı.', ALK: 'Alkali (kuvvetli baz).', ACID: 'Asit.', SA: 'Boğucu gaz.' }
  };

  /* ---------- Etiket temelli nitel tehlike kuralları ---------- */
  function ids(bil) { return bil.map(function (x) { return x.kim.id; }); }
  function var1(bil, id) { return bil.filter(function (x) { return x.kim.id === id; })[0]; }
  function etiketli(bil, e, haric) { return bil.filter(function (x) { return (x.kim.etiket || []).indexOf(e) >= 0 && (!haric || haric.indexOf(x.kim.id) < 0); }); }
  function derisik(x, w) { return x && (x.form.tip === 'kati' || (x.form.w || 0) >= w); }
  function yakitlar(bil, haric) {
    return bil.filter(function (x) {
      var e = x.kim.etiket || [];
      return (e.indexOf('yakit') >= 0 || e.indexOf('yanici') >= 0 || e.indexOf('seker') >= 0 || e.indexOf('yag') >= 0 || x.kim.id === 'nisasta' || x.kim.id === 'formaldehit' || x.kim.id === 'sabun' || x.kim.id === 'deterjan' || x.kim.id === 'ure' || x.kim.id === 'askorbik' || x.kim.id === 'sitrik' || x.kim.id === 'oksalik') &&
        e.indexOf('indikator') < 0 && (!haric || haric.indexOf(x.kim.id) < 0);
    });
  }
  function adlar(l) { return l.map(function (x) { return x.kim.ad.replace(/ \(.*\)$/, ''); }).join(', '); }

  V.kurallar = [
    { baslik: 'Permanganat + gliserin / glikol: kendiliğinden tutuşma', seviye: 4, alev: true,
      kosul: function (b) { var p = var1(b, 'kmno4'); return p && derisik(p, 3) && (var1(b, 'gliserin') || var1(b, 'eg')); },
      denklem: '14KMnO₄ + 4C₃H₅(OH)₃ → 7K₂CO₃ + 7Mn₂O₃ + 5CO₂ + 16H₂O',
      aciklama: 'Katı potasyum permanganat gliserin veya etilen glikolle temas edince birkaç saniye-dakika içinde ısınır, duman çıkarır ve mor-beyaz alevle kendiliğinden tutuşur. Gecikme yanıltıcıdır: "bir şey olmuyor" diye yaklaşılmamalıdır.' },
    { baslik: 'Havuz kloru + tablet klor: patlama tehlikesi', seviye: 4, alev: true,
      kosul: function (b) { return var1(b, 'caocl2') && var1(b, 'tcca'); },
      aciklama: 'Kalsiyum hipoklorit ile trikloroizosiyanürik asit karıştığında hızla ısınır, klor ve azot triklorür çıkar; yangın ve patlama olur. Havuz işletmelerindeki en yaygın ciddi kazadır. Aynı kepçe, kova veya dozaj cihazı ikisi için kullanılmamalıdır.' },
    { baslik: 'Katı klor kaynağı + organik madde / yakıt: yangın', seviye: 4, alev: true,
      kosul: function (b) {
        var ok = etiketli(b, 'oksitleyici-guclu').filter(function (x) { return x.kim.id === 'caocl2' || x.kim.id === 'tcca'; });
        if (!ok.length) return false;
        var y = yakitlar(b, ['caocl2', 'tcca']); if (!y.length) return false;
        return { aciklama: adlar(ok) + ' ile ' + adlar(y) + ' temasında kendiliğinden ısınma, alevlenme ve klor gazı açığa çıkabilir. Yağ, gliserin, fren hidroliği, alkoller, kâğıt ve talaş bu tür yangınların bilinen nedenleridir.' };
      } },
    { baslik: 'Derişik nitrik asit + organik madde: şiddetli tepkime', seviye: 4, alev: true,
      kosul: function (b) {
        var n = var1(b, 'hno3'); if (!n || !derisik(n, 50)) return false;
        var y = yakitlar(b, ['hno3']).filter(function (x) { return x.kim.kat === 'organik'; }); if (!y.length) return false;
        return { aciklama: 'Derişik nitrik asit ' + adlar(y) + ' ile şiddetli, ısı veren yükseltgenme tepkimesine girer: kahverengi NO₂ dumanı, kaynama ve tutuşma görülür. Bazı organiklerle kararsız, patlayıcı nitro/nitrat bileşikleri oluşabilir. Asla denenmemelidir.' };
      } },
    { baslik: 'Derişik hidrojen peroksit + organik madde', seviye: 4, alev: true,
      kosul: function (b) {
        var p = var1(b, 'h2o2'); if (!p || (p.form.w || 0) < 30) return false;
        var y = yakitlar(b, ['h2o2']).filter(function (x) { return x.kim.kat === 'organik'; }); if (!y.length) return false;
        return { aciklama: '%30 ve üzeri hidrojen peroksit ' + adlar(y) + ' ile karıştığında ısınma, kendiliğinden tutuşma veya darbeye/ısıya duyarlı organik peroksitlerin oluşması mümkündür. Bu tür karışımlar kazaların ve ağır yaralanmaların bilinen nedenidir.' };
      } },
    { baslik: 'Aseton + hidrojen peroksit (+ asit): patlayıcı peroksit riski', seviye: 4,
      kosul: function (b) {
        var p = var1(b, 'h2o2'), a = var1(b, 'aseton'); if (!p || !a) return false;
        var asit = etiketli(b, 'asit').filter(function (x) { return x.kim.id !== 'h2o2'; });
        if ((p.form.w || 0) >= 30) return true; // yukarıdaki genel kurala ek olarak
        return asit.length ? true : { seviye: 2, aciklama: 'Seyreltik peroksit ve aseton tek başına hızlı tepkime vermez; ancak asit eklenirse, ya da derişik peroksitle, aşırı hassas ve son derece tehlikeli patlayıcı organik peroksitler oluşabilir. Bu iki madde aynı kapta tutulmamalıdır.' };
      },
      aciklama: 'Aseton, hidrojen peroksit ve asit birlikte darbeye, sürtünmeye ve ısıya aşırı duyarlı organik peroksitler (TATP) oluşturabilir. Bu maddeler pek çok ağır yaralanmaya ve ölüme yol açmıştır. Bu karışım hiçbir koşulda hazırlanmamalıdır.' },
    { baslik: 'Piranha çözeltisi (derişik H₂SO₄ + derişik H₂O₂)', seviye: 4, alev: true,
      kosul: function (b) { var s = var1(b, 'h2so4'), p = var1(b, 'h2o2'); return s && p && (s.form.w || 0) >= 80 && (p.form.w || 0) >= 25; },
      aciklama: 'Karıştırıldığında 100 °C\'yi aşan, son derece güçlü yükseltgen bir çözelti oluşur (peroksimonosülfürik asit). Organik maddeyle (aseton, alkol, eldiven, kâğıt) temasında şiddetle kaynar ve patlayabilir. Yalnızca uzman laboratuvarlarda, çeker ocakta, küçük miktarlarda hazırlanır ve asla kapalı kapta saklanmaz.' },
    { baslik: 'Nitrat + yakıt veya metal tozu: hızlı yanan karışım', seviye: 4, alev: true,
      kosul: function (b) {
        var ok = b.filter(function (x) { return ['kno3', 'nh4no3'].indexOf(x.kim.id) >= 0 && x.form.tip === 'kati'; });
        if (!ok.length) return false;
        var y = yakitlar(b, ['kno3', 'nh4no3', 'sitrik', 'oksalik', 'askorbik', 'ure', 'sabun', 'deterjan']).concat(b.filter(function (x) { return ['al', 'mg', 'zn', 'fe'].indexOf(x.kim.id) >= 0; }));
        if (!y.length) return false;
        var suVar = b.some(function (x) { return x.form.tip !== 'kati' && x.kim.karisim !== 'organik' && (x.kim.etiket || []).indexOf('yakit') < 0; });
        var katiYakit = y.some(function (x) { return x.form.tip === 'kati'; });
        return { seviye: suVar ? 2 : (katiYakit ? 4 : 3), aciklama: 'Katı ' + adlar(ok) + ' ile ' + adlar(y) + ' karışımı kuru hâldeyken ısı, kıvılcım veya sürtünmeyle çok hızlı yanabilir ya da patlayabilir: barut, havai fişek ve endüstriyel patlayıcıların ortak ilkesi budur. Nitratlı gübreler yakıtlardan, yağlardan ve metal tozlarından ayrı saklanmalıdır.' + (suVar ? ' (Çözelti hâlinde tehlike azalır ama karışım kuruyunca yeniden ortaya çıkar.)' : '') };
      } },
    { baslik: 'Kuru yükseltgen + indirgen: nemle ısınma', seviye: 3, alev: true,
      kosul: function (b, H) {
        if (H.V > 0) return false;
        var ok = b.filter(function (x) { return ['caocl2', 'tcca', 'kmno4', 'k2cr2o7'].indexOf(x.kim.id) >= 0; });
        var ind = b.filter(function (x) { return ['tiyosulfat', 'metabisulfit', 'na2s', 'nano2', 'feso4', 'askorbik', 'oksalik', 'ki'].indexOf(x.kim.id) >= 0; });
        if (!ok.length || !ind.length) return false;
        return { aciklama: 'Kuru ' + adlar(ok) + ' ile ' + adlar(ind) + ' karışımı havadaki nemle ya da az bir suyla hızla tepkimeye girerek ısınabilir, gaz (klor, SO₂, NOx) çıkarabilir ve tutuşabilir. Yükseltgenler ve indirgenler ayrı saklanır.' };
      } },
    { baslik: 'Permanganat / dikromat + organik madde', seviye: 3, alev: true,
      kosul: function (b) {
        var ok = b.filter(function (x) { return (x.kim.id === 'kmno4' || x.kim.id === 'k2cr2o7') && derisik(x, 3); });
        if (!ok.length) return false;
        var y = yakitlar(b).filter(function (x) { return x.kim.kat === 'organik' && ['gliserin', 'eg'].indexOf(x.kim.id) < 0; }); if (!y.length) return false;
        return { aciklama: adlar(ok) + ' ' + adlar(y) + ' ile ısı veren yükseltgenme tepkimesine girer; katı/derişik hâlde tutuşma görülebilir.' };
      } },
    { baslik: 'Alkali metal + klorlu çözücü: patlama', seviye: 4, alev: true,
      kosul: function (b) { return etiketli(b, 'metal-aktif').length && var1(b, 'dcm'); },
      aciklama: 'Sodyum, potasyum ve lityum; diklorometan, kloroform ve karbon tetraklorür gibi halojenli çözücülerle darbeyle ya da kendiliğinden patlayabilir.' },
    { baslik: 'Hafif metal tozu + klorlu çözücü', seviye: 3,
      kosul: function (b) { return (var1(b, 'al') || var1(b, 'mg')) && var1(b, 'dcm'); },
      aciklama: 'Alüminyum ve magnezyum tozları halojenli çözücülerle ısı veren, bazen şiddetli tepkimelere girebilir. Alüminyum boya tabancaları ve parçalarının klorlu çözücüyle temizlenmesi patlamalara yol açmıştır.' },
    { baslik: 'Yükseltgen + metal tozu', seviye: 4, alev: true,
      kosul: function (b) {
        var m = b.filter(function (x) { return x.kim.id === 'al' || x.kim.id === 'mg'; }); if (!m.length) return false;
        var o = b.filter(function (x) { return ['kmno4', 'k2cr2o7', 'caocl2', 'tcca', 'kno3', 'nh4no3'].indexOf(x.kim.id) >= 0 && x.form.tip === 'kati'; });
        return o.length ? { aciklama: adlar(m) + ' ile ' + adlar(o) + ' kuru karışımı çok yüksek sıcaklıkta, göz kamaştırıcı biçimde yanar; söndürülmesi çok zordur.' } : false;
      } },
    { baslik: 'Cıva buharı', seviye: 1, icsel: true,
      kosul: function (b) { return var1(b, 'hg') && b.length > 1; },
      aciklama: 'Cıva her koşulda yavaşça buharlaşır; karıştırma, ısıtma ve dökme buharlaşmayı artırır. Kapalı ortamda solunması sinir sistemi ve böbreklere zarar verir.' },
    { baslik: 'Cıva + alüminyum: amalgam korozyonu', seviye: 2,
      kosul: function (b) { return var1(b, 'hg') && var1(b, 'al'); },
      aciklama: 'Cıva alüminyumun koruyucu oksit tabakasını bozar; metal havada hızla beyaz alüminyum oksit "kılları" çıkararak çürür. Bu yüzden uçaklarda cıvalı termometre taşınması yasaktır.' },
    { baslik: 'İyot + amonyak: patlayıcı azot triiyodür', seviye: 4,
      kosul: function (b) { return var1(b, 'iyot') && (var1(b, 'nh3')); },
      aciklama: 'İyot derişik amonyakla koyu kahverengi-siyah bir katı (NI₃·NH₃) oluşturur. Islakken görece kararlıdır, kuruyunca tüy dokunuşuyla bile patlar.' },
    { baslik: 'Formaldehit + hidroklorik asit: kanserojen eter', seviye: 4,
      kosul: function (b) { return var1(b, 'formaldehit') && var1(b, 'hcl'); },
      aciklama: 'Formaldehit ve HCl buharları birlikte çok güçlü bir insan kanserojeni olan bis(klorometil) eter oluşturabilir. Bu iki madde aynı ortamda kullanılmamalıdır.' },
    { baslik: 'Yanıcı gaz + yükseltgen', seviye: 4, alev: true,
      kosul: function (b) { return var1(b, 'lpg') && (etiketli(b, 'oksitleyici-guclu').length || b.some(function (x) { return x.kim.id === 'h2o2' && (x.form.w || 0) >= 30; })); },
      aciklama: 'LPG güçlü yükseltgenlerle (klor, oksijen, nitratlar, peroksitler) son derece kolay tutuşan karışımlar oluşturur.' },
    { baslik: 'Tüp gaz kaçağı', seviye: 1,
      kosul: function (b) { return var1(b, 'lpg'); },
      aciklama: 'LPG havadan ağırdır ve yerde birikir; havada %1,8–9,5 arasında patlayıcıdır. Bir sıvıyla "karışmaz", ama ortamdaki her kıvılcım tehlikelidir.' },
    { baslik: 'Hidroflorik asit cam kabı aşındırır', seviye: 1, icsel: true,
      kosul: function (b) { return var1(b, 'hf') && b.length > 1; },
      aciklama: 'HF camı ve seramiği çözer (SiO₂ + 4HF → SiF₄ + 2H₂O). Karışım plastik (PE/PTFE) kapta yapılmalıdır.' },
    { baslik: 'Nitrit + amonyum / sülfamik asit / üre: azot gazı ve ısı', seviye: 2,
      kosul: function (b) { return var1(b, 'nano2') && (var1(b, 'nh4cl') || var1(b, 'nh42so4') || var1(b, 'nh4no3') || var1(b, 'sulfamik') || var1(b, 'ure')); },
      denklem: 'NH₄⁺ + NO₂⁻ → N₂↑ + 2H₂O',
      aciklama: 'Nitrit, amonyum ve amit gruplarıyla azot gazı açığa çıkararak ısı veren tepkimeye girer; derişik ve sıcak karışımlar köpürerek taşar.' },
    { baslik: 'Hipoklorit + hidrokarbon çözücü', seviye: 2,
      kosul: function (b) { return (var1(b, 'naocl') || var1(b, 'caocl2')) && b.some(function (x) { return (x.kim.etiket || []).indexOf('hidrokarbon') >= 0 || x.kim.id === 'terebentin'; }); },
      aciklama: 'Çamaşır suyu ile benzin, tiner veya terebentin karışmaz; ancak ara yüzeyde yavaşça klorlu organik bileşikler oluşabilir ve klorlu buhar yayılır. Yükseltgen + yakıt karışımı yangın riskini artırır.' },
    { baslik: 'Eter peroksitleri + yükseltgen', seviye: 4, alev: true,
      kosul: function (b) { return var1(b, 'eter') && (etiketli(b, 'oksitleyici-guclu').length || b.some(function (x) { return x.kim.id === 'h2o2' && (x.form.w || 0) >= 30; })); },
      aciklama: 'Dietil eter son derece yanıcıdır; yükseltgenler tutuşmayı tetikler. Bekletilmiş eterdeki peroksitler ısı veya darbeyle patlar.' },
    { baslik: 'Kalsiyum hipoklorit + az su: ısınma ve klor', seviye: 2,
      kosul: function (b, H) { var c = var1(b, 'caocl2'); return c && H.W > 0 && H.W * 18 < c.m.kutle * 3; },
      aciklama: 'Granül havuz kloruna az miktarda su eklenirse (ya da nemlenirse) çözünme ısısı lokal sıcak noktalar yaratır, klor çıkar ve yanıcılarla temasta tutuşma olabilir. Kural: çok suya az klor eklenir.' },
    { baslik: 'Kuru buz kapalı kapta: basınç patlaması', seviye: 2,
      kosul: function (b) { return var1(b, 'kurubuz'); },
      aciklama: 'Kuru buzu şişe, kavanoz veya termos gibi kapalı kaplara koymayın: süblimleşen CO₂ kabı patlatır. Küçük, kapalı yerlerde CO₂ birikimi boğulmaya yol açar.' },
    { baslik: 'Sodyum siyanür', seviye: 1,
      kosul: function (b, H, R) { return var1(b, 'nacn') && b.length > 1 && (H.sys.CN || 0) > 1e-6 && !(R.gazlar.HCN && R.gazlar.HCN.pot > 1e-6); },
      aciklama: 'Bu karışımda çok az HCN serbest kalsa da siyanür son derece zehirlidir; pH 10\'un altına inen her ortam HCN gazı verir. Siyanürlü atıklar yalnızca yetkili tesislerde işlenir.' }
  ];

  /* ---------- Hazır deneyler / senaryolar ---------- */
  V.deneyler = [
    { grup: 'Evdeki tehlikeli karışımlar', ad: 'Çamaşır suyu + tuz ruhu', bilesen: [['naocl', 0, 100], ['hcl', 0, 50]], not: 'Ev kazalarında en sık görülen zehirlenme. Klor gazı çıkar.' },
    { grup: 'Evdeki tehlikeli karışımlar', ad: 'Çamaşır suyu + amonyak', bilesen: [['naocl', 0, 100], ['nh3', 0, 100]], not: 'Kloramin gazları; klor fazlasında patlayıcı NCl₃.' },
    { grup: 'Evdeki tehlikeli karışımlar', ad: 'Çamaşır suyu + sirke', bilesen: [['naocl', 0, 100], ['asetik', 1, 100]], not: '"Daha iyi temizler" düşüncesiyle yapılan yaygın hata.' },
    { grup: 'Evdeki tehlikeli karışımlar', ad: 'Çamaşır suyu + limon tuzu', bilesen: [['naocl', 0, 100], ['sitrik', 0, 20]], not: 'Kireç çözücü + ağartıcı: klor gazı.' },
    { grup: 'Evdeki tehlikeli karışımlar', ad: 'Çamaşır suyu + oje çıkarıcı (aseton)', bilesen: [['naocl', 0, 200], ['aseton', 0, 20]], not: 'Haloform tepkimesi: kloroform ve ısı.' },
    { grup: 'Evdeki tehlikeli karışımlar', ad: 'Çamaşır suyu + alkol (kolonya)', bilesen: [['naocl', 0, 200], ['etanol', 2, 50]], not: 'Yavaşça kloroform ve klorlu ürünler.' },
    { grup: 'Evdeki tehlikeli karışımlar', ad: 'Çamaşır suyu + oksijenli su', bilesen: [['naocl', 0, 100], ['h2o2', 0, 100]], not: 'Oksijen köpürmesi, ısı; ağartıcı etki kaybolur.' },
    { grup: 'Evdeki tehlikeli karışımlar', ad: 'Lavabo açıcı (kostik) + alüminyum folyo', bilesen: [['naoh', 1, 100], ['al', 0, 3]], not: 'Hidrojen gazı ve kaynama.' },
    { grup: 'Evdeki tehlikeli karışımlar', ad: 'Asitli + bazlı lavabo açıcı', bilesen: [['h2so4', 2, 50], ['naoh', 2, 50]], not: 'İki farklı gider açıcıyı arka arkaya dökmek: şiddetli ısınma, kaynama, kostik ve asit sıçraması.' },
    { grup: 'Evdeki tehlikeli karışımlar', ad: 'Havuz kloru + tablet klor', bilesen: [['caocl2', 0, 20], ['tcca', 0, 20]], not: 'Havuz kimyasallarında en tehlikeli hata.' },
    { grup: 'Evdeki tehlikeli karışımlar', ad: 'Sirke + oksijenli su', bilesen: [['asetik', 0, 100], ['h2o2', 0, 100]], not: 'Perasetik asit dengesi.' },
    { grup: 'Evdeki tehlikeli karışımlar', ad: 'Sülfit (şarap koruyucu) + sirke', bilesen: [['metabisulfit', 0, 5], ['asetik', 0, 100]], not: 'Kükürt dioksit; astımlılar için tehlikeli.' },
    { grup: 'Klasik deneyler', ad: 'Sirke + karbonat "volkanı"', bilesen: [['asetik', 0, 100], ['nahco3', 0, 10], ['deterjan', 0, 5], ['lahana', 0, 10]], not: 'CO₂ köpürmesi; lahana suyu pH değişimini gösterir.' },
    { grup: 'Klasik deneyler', ad: 'Fil diş macunu (KI)', bilesen: [['h2o2', 1, 50], ['deterjan', 0, 10], ['ki', 0, 10]], not: 'İyodür katalizörlüğünde hızlı oksijen çıkışı ve köpük.' },
    { grup: 'Klasik deneyler', ad: 'Fil diş macunu (maya, güvenli sürüm)', bilesen: [['h2o2', 0, 100], ['deterjan', 0, 10], ['maya', 0, 5]], not: 'Katalaz enzimiyle, okul için uygun.' },
    { grup: 'Klasik deneyler', ad: 'Nötürleşme + fenolftalein', bilesen: [['hcl', 2, 100], ['naoh', 3, 100], ['fenolftalein', 0, 1]], not: 'Eş molar kuvvetli asit ve baz: nötr tuzlu su ve ısı.' },
    { grup: 'Klasik deneyler', ad: 'Altın yağmuru', bilesen: [['pbno3', 0, 30], ['ki', 0, 20]], not: 'Parlak sarı PbI₂ çökeltisi.' },
    { grup: 'Klasik deneyler', ad: 'Gümüş ağacı', bilesen: [['agno3', 0, 20], ['cu', 0, 2]], not: 'Bakır tel üzerinde gümüş kristalleri.' },
    { grup: 'Klasik deneyler', ad: 'Çiviye bakır kaplama', bilesen: [['cuso4', 1, 100], ['fe', 0, 5]], not: 'Demir bakırı yerinden eder.' },
    { grup: 'Klasik deneyler', ad: 'Lacivert tetraaminbakır', bilesen: [['cuso4', 1, 50], ['nh3', 1, 30]], not: 'Önce mavi çökelti, sonra koyu lacivert çözelti.' },
    { grup: 'Klasik deneyler', ad: 'Pas renkli çökelti', bilesen: [['fecl3', 0, 10], ['naoh', 3, 100]], not: 'Fe(OH)₃.' },
    { grup: 'Klasik deneyler', ad: 'Klorür testi (gümüş nitrat + tuz)', bilesen: [['agno3', 0, 10], ['nacl', 2, 50]], not: 'Beyaz AgCl çökeltisi.' },
    { grup: 'Klasik deneyler', ad: 'Sülfat testi (baryum)', bilesen: [['bacl2', 0, 20], ['mgso4', 0, 2], ['su', 0, 50]], not: 'Beyaz BaSO₄ çökeltisi.' },
    { grup: 'Klasik deneyler', ad: 'Magnezyum + tuz ruhu', bilesen: [['hcl', 2, 100], ['mg', 0, 1]], not: 'Hızlı hidrojen çıkışı.' },
    { grup: 'Klasik deneyler', ad: 'Çinko + tuz ruhu (hidrojen üretimi)', bilesen: [['hcl', 0, 100], ['zn', 0, 5]], not: 'Laboratuvarda hidrojen elde etme.' },
    { grup: 'Klasik deneyler', ad: 'Bakır + derişik nitrik asit', bilesen: [['hno3', 0, 20], ['cu', 0, 2]], not: 'Kahverengi NO₂ dumanı (yalnızca çeker ocakta).' },
    { grup: 'Klasik deneyler', ad: 'Karbon yılanı (şeker + derişik H₂SO₄)', bilesen: [['seker', 0, 30], ['h2so4', 1, 20]], not: 'Dehidrasyon.' },
    { grup: 'Klasik deneyler', ad: 'Permanganat + oksijenli su (asidik)', bilesen: [['kmno4', 2, 20], ['h2so4', 3, 20], ['h2o2', 0, 30]], not: 'Mor renk kaybolur, oksijen çıkar.' },
    { grup: 'Klasik deneyler', ad: 'İyot + nişasta + C vitamini', bilesen: [['iyot', 0, 2], ['nisasta', 0, 20], ['su', 0, 100], ['askorbik', 0, 1]], not: 'Mavi-siyah renk C vitaminiyle kaybolur. C vitaminini çıkarıp yeniden deneyin.' },
    { grup: 'Klasik deneyler', ad: 'Kaybolan çarpı (tiyosülfat + asit)', bilesen: [['tiyosulfat', 1, 50], ['hcl', 2, 10]], not: 'Kükürt bulanıklığı.' },
    { grup: 'Klasik deneyler', ad: 'Sodyum + su', bilesen: [['su', 0, 200], ['na', 0, 0.5], ['fenolftalein', 0, 1]], not: 'Yalnızca uzman gösterisi.' },
    { grup: 'Klasik deneyler', ad: 'Kuru buz + su + BTB', bilesen: [['su', 0, 200], ['btb', 0, 1], ['nahco3', 1, 2], ['kurubuz', 0, 10]], not: 'Sis ve renk değişimi (CO₂ suyu asitleştirir).' },
    { grup: 'Gündelik kimya', ad: 'Mide asidi + magnezya sütü', bilesen: [['hcl', 2, 50], ['mgoh2', 0, 10]], not: 'Antasit nasıl çalışır?' },
    { grup: 'Gündelik kimya', ad: 'Kireç çözme (kireç + sirke)', bilesen: [['caco3', 0, 5], ['asetik', 1, 100]], not: 'Su ısıtıcısı kireci.' },
    { grup: 'Gündelik kimya', ad: 'Sert su + sabun', bilesen: [['cacl2', 1, 5], ['su', 0, 100], ['sabun', 0, 50]], not: 'Kireç sabunu tortusu.' },
    { grup: 'Gündelik kimya', ad: 'Sert su + çamaşır sodası', bilesen: [['cacl2', 1, 5], ['su', 0, 100], ['na2co3', 0, 3]], not: 'Su yumuşatma: CaCO₃ çöker.' },
    { grup: 'Gündelik kimya', ad: 'Soğuk kompres (amonyum nitrat)', bilesen: [['nh4no3', 0, 40], ['su', 0, 100]], not: 'Endotermik çözünme.' },
    { grup: 'Gündelik kimya', ad: 'Sıcak kompres (kalsiyum klorür)', bilesen: [['cacl2', 0, 40], ['su', 0, 100]], not: 'Ekzotermik çözünme.' },
    { grup: 'Gündelik kimya', ad: 'Asidi suya ekleme', bilesen: [['su', 0, 100], ['h2so4', 1, 20]], not: 'Seyrelme ısısı (doğru sıra).' },
    { grup: 'Gündelik kimya', ad: 'Ev yapımı sabun', bilesen: [['yag', 0, 100], ['naoh', 2, 50]], not: 'Sabunlaşma.' },
    { grup: 'Gündelik kimya', ad: 'Amonyum tuzu + kostik', bilesen: [['nh4cl', 0, 10], ['naoh', 3, 100]], not: 'Amonyak gazı çıkar.' },
    { grup: 'Gündelik kimya', ad: 'Şap + karbonat (köpüklü söndürücü)', bilesen: [['sap', 0, 10], ['su', 0, 100], ['nahco3', 0, 10]], not: 'CO₂ + Al(OH)₃ jeli.' },
    { grup: 'Gündelik kimya', ad: 'Efervesan tablet + su', bilesen: [['su', 0, 200], ['askorbik', 1, 4]], not: 'Bikarbonat + sitrik asit köpürmesi.' },
    { grup: 'Gündelik kimya', ad: 'Kırmızı lahana + çamaşır sodası', bilesen: [['lahana', 0, 20], ['su', 0, 100], ['na2co3', 0, 2]], not: 'Bazik ortamda yeşil-sarı renk.' },
    { grup: 'Endüstri / laboratuvar', ad: 'Kral suyu', bilesen: [['hcl', 1, 30], ['hno3', 0, 10]], not: 'Altını çözen asit karışımı.' },
    { grup: 'Endüstri / laboratuvar', ad: 'Siyanür + asit (neden ölümcül?)', bilesen: [['nacn', 0, 20], ['hcl', 2, 20]], not: 'HCN oluşumu (yalnızca öğretici).' },
    { grup: 'Endüstri / laboratuvar', ad: 'Siyanürün hipokloritle zararsızlaştırılması', bilesen: [['nacn', 0, 20], ['naoh', 3, 20], ['naocl', 0, 50]], not: 'Bazik ortamda siyanat.' },
    { grup: 'Endüstri / laboratuvar', ad: 'Sülfür + asit (H₂S)', bilesen: [['na2s', 0, 2], ['su', 0, 100], ['hcl', 2, 30]], not: 'Çürük yumurta gazı.' },
    { grup: 'Endüstri / laboratuvar', ad: 'Devre kartı kazıma (FeCl₃ + bakır)', bilesen: [['fecl3', 0, 50], ['cu', 0, 2]], not: 'Bakır çözülür.' },
    { grup: 'Endüstri / laboratuvar', ad: 'Permanganat + derişik HCl', bilesen: [['kmno4', 0, 2], ['hcl', 1, 30]], not: 'Laboratuvarda klor üretimi.' }
  ];

  /* ---------- Sözlük haritası ---------- */
  var m = {};
  (V.liste || []).forEach(function (k) { m[k.id] = k; });
  V.kimyasallar = m;
})(typeof window !== 'undefined' ? window : globalThis);
