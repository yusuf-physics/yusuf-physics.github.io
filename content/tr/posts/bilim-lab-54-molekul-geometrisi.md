---
title: "Bilim Lab 54 · Molekül Geometrisi: VSEPR, Simetri, Polarite ve Hibritleşme"
date: 2026-12-29T01:00:00+03:00
summary: "Molekülü kendin kur: merkez atomu, uç atomları, bağ derecelerini ve iyon yükünü seç; elektron çiftleri bir küre üzerinde birbirini iterek yerleşsin. AXE gösterimi, 13 VSEPR biçimi, ortaklanmamış çiftlerin açıları sıkıştırması, Schoenflies nokta grupları ve simetri işlemlerinin canlandırması, bağ dipolleri ve elektrik alanında dönen polar moleküller, Coulson bağıntısıyla hibritleşme. 49 türlük katalog NIST CCCBDB deneysel geometrileriyle karşılaştırıldı; tahmin oyunu ve hesap makinesi. 17 testle sınandı."
tags: ["Bilim Lab", "Kimya", "Simülasyon"]
category: "Uygulama"
math: true
---

Su molekülü neden bükük de karbon dioksit düz? Amonyak neden bir piramit, ksenon tetraflorür neden kare? Hepsinin yanıtı tek bir fikirde: merkez atomun çevresindeki elektron çiftleri birbirini iter ve bir kürenin üzerinde olabildiğince uzaklaşır. Bağ yapmayan çiftler daha çok yer kaplar ve bağları sıkıştırır. Biçim belli olunca molekülün simetrisi, polar olup olmadığı ve merkez atomun orbitallerini nasıl karıştırdığı da ortaya çıkar. Bu laboratuvarda molekülü kendin kuruyorsun, elektron çiftlerinin yerleşmesini izliyorsun ve sonucu NIST'in deneysel ölçümleriyle karşılaştırıyorsun.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/54/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/54.jpg" alt="Kükürt tetraflorür molekülünün üç boyutlu görünümü: sarı kükürt atomu, dört yeşil flor atomu, üstte mor bir ortaklanmamış çift lobu ve turuncu açı yayları (85,6°, 126,3°, 160,3°). Sağda AX₄E gösterimi, tahterevalli biçimi, sp³d hibriti, C₂v nokta grubu, elektron sayımı ve uç atom listesi" loading="lazy"><figcaption>SF₄: ortaklanmamış çift ekvatora yerleşir, molekül tahterevalli biçimini alır</figcaption></figure>
</div>

### Neler var

- **Yapı ve VSEPR sahnesi:** sürükleyerek döndürülen, yakınlaştırılan top-çubuk molekül; ortaklanmamış çiftler mor loblar, tek elektron küçük bir lob. Merkez atomu (22 element), en çok yedi uç atomu, bağ derecesini (tekli, ikili, üçlü ve rezonans için 1⅓, 1½, 1¾) ve iyon yükünü seç. Elektron sayımı adım adım gösterilir: toplam değerlik elektronu, bağlara ve uç atomlara gidenler, merkezde kalan çiftler, sterik sayı, sekizli durumu ve biçimsel yükler. Başlat'a basınca elektron alanları rastgele yerlerden gevşer; enerjinin inişi ve her bağ açısının değişimi grafikte. Katmanlar: bağ açıları, elektron alanları, ideal VSEPR yerleri, dipol okları, simetri öğeleri.
- **İtme modeli ayarları:** ortaklanmamış çiftin büyüklüğü ve merkeze uzaklığı, çoklu bağın büyümesi ve uç atomun elektronegatifliğinin etkisi. Değiştirince molekül yeniden gevşer.
- **Simetri sahnesi:** nokta grubu, grubun mertebesi, bütün simetri öğeleri (Cₙ eksenleri, ayna düzlemleri, terslenme merkezi, Sₙ), akış şemasında izlenen yol ve asıl eksen boyunca bakış. Bir işlemi seçip Başlat'a basınca atomlar numaralarıyla birlikte hareket eder ve molekül kendisiyle çakışır. Laboratuvardaki molekülün yanında çapraz ve çakışık etan, benzen, hidrojen peroksit, trans-N₂F₂ ve kiral CHFClBr.
- **Polarite sahnesi:** bağ dipolleri, net dipol oku, kısmi yükler (δ+ / δ−). Soldan sağa bir elektrik alanı uygulanır: polar molekül dönerek dipolünü alana çevirir, ısıl çalkantı yönelmeyi bozar, apolar molekül dönmez. Ortaklanmamış çiftin dipol katkısı ayrı bir kaydırıcıyla eklenir; NH₃ ile NF₃ farkı böyle görülür. Katalogdaki moleküllerin model ve deney dipolleri bir grafikte.
- **On altı hazır molekül:** H₂O, NH₃, CH₄, CO₂, BF₃, SO₂, NO₂, CH₂O, PCl₅, SF₄, ClF₃, XeF₂, SF₆, BrF₅, XeF₄, IF₇.
- **Araçlar:** ortaklanmamış çiftin büyüklüğüyle açının nasıl daraldığını gösteren **açı sıkışması** (H ve F uç atomlu dörtyüzlü aile); 24 açıda ideal VSEPR açısını ve modeli deneyle karşılaştıran **model ve deney** grafiği; açıdan s ve p karakterine geçen **Coulson hibritleşme** aracı; formülden ortaklanmamış çifti, biçimi ve polariteyi tahmin ettiğin **tahmin oyunu**; elektron sayımı, bağ uzunluğu, iyonik karakter, biçimsel yük ve Coulson için **hesap makinesi**.
- **Başvuru:** küçük üç boyutlu çizimli **VSEPR tablosu** (2–7 alan, 0–3 ortaklanmamış çift); deney ve model değerleriyle, her değerin kaynağı işaretli **49 türlük katalog**; elektronegatiflik ve kovalent yarıçap tablosu; ortaklanmamış çiftlerin yeri; van 't Hoff ve Le Bel'den (1874) Pyykkö'ye (2009) tarihçe ve altı yaygın yanlış.
- **Dokuz bölümlük teori**, sekiz soruluk “Kendin dene”, paylaşım kodu, geri alma, CSV ve görüntü indirme.

### Model

**Elektron sayımı.** Bütün atomların değerlik elektronları toplanır, iyon yükü düşülür; uç atomlar sekizliye (hidrojen ikiliye) tamamlanır, kalan elektronlar merkezde ortaklanmamış çift olur. Tek sayıda elektron kalırsa merkezde bir tek elektron alanı oluşur (NO₂, ClO₂).

**Biçim.** Her elektron alanı birim küre üzerinde bir yön $\mathbf u_i$'dir; alanın bir büyüklüğü $s_i$ ve merkeze uzaklığı $r_i$ vardır. Enerji

$$E=\sum_{i<j}\frac{s_i s_j}{\lvert r_i\mathbf u_i-r_j\mathbf u_j\rvert^{3}}$$

yönler kürede kalacak biçimde, uyarlanır adımlı en dik inişle en küçüklenir. Bağ alanı $s=(1+0{,}4(n-1))(1-0{,}1\,\Delta\chi)$, $r=1$; ortaklanmamış çift $s=1$, $r=0{,}7$; tek elektron $s=0{,}45$. Parametreler dokuz molekülün deneysel açılarına bakılarak seçildi.

**Nokta grubu.** Atom konumlarından aday eksenler üretilir; dönme, yansıma, terslenme ve dönme-yansıma işlemlerinin atomları aynı türden atomların üstüne 0,06 Å içinde götürüp götürmediği sınanır ve Schoenflies akış şeması uygulanır.

**Dipol ve hibritleşme.** Her bağın dipolü Pauling iyonik karakteri $1-e^{-\Delta\chi^2/4}$ ile bağ uzunluğunun ve temel yükün çarpımıdır; molekülün dipolü bunların vektörel toplamıdır. İki eşdeğer spⁿ hibrit arasındaki açı $\cos\theta=-1/n$ (Coulson). Bağ uzunlukları Pyykkö kovalent yarıçaplarının toplamıdır.

### Doğrulama

- **VSEPR biçimleri:** 13 AXₙEₘ türünün hepsinde modelin nokta grubu tablodakiyle aynı. CH₄'te açı 109,471° (arccos(−1/3)); SF₆ 90°/180°, PCl₅ 90°/120°/180°.
- **Açı sıkışması:** CH₄ 109,5° > NH₃ 106,2° > H₂O 104,7° (deney 109,47 / 106,67 / 104,48). Elektronegatif uç atom açıyı daraltır: NF₃ 104,2° < NH₃, OF₂ 101,8° < H₂O. SF₄'ün eksen açısı 160,3°, ClF₃ 85,1°, BrF₅ 85,8°: hepsi deneydeki gibi ortaklanmamış çiftten uzağa bükülür.
- **Elektron sayımı ve biçimsel yük:** NO₂, ClO₂, XeF₄, I₃⁻, SO₄²⁻, NH₄⁺ ve SO₂'de merkezdeki çiftler doğru; katalogdaki 49 türün hepsinde biçimsel yüklerin toplamı iyon yüküne eşit.
- **Nokta grupları:** katalogdan 21 molekülün ve altı serbest yapının (D₃d, D₃h, D₆h, C₂, C₂ₕ, C₁) hepsi doğru. Td, Oh ve D₃h'nin mertebesi 24, 48, 12.
- **Polarite:** CO₂, BF₃, CH₄, SF₆, XeF₄, PCl₅, CCl₄, SO₃, XeF₂ ve IF₇'de bağ dipollerinin toplamı sıfır; dipolü bilinen 45 türde simetriden yapılan polar/apolar tahmini deneyle aynı.
- **Coulson:** 109,47°, 120° ve 180° için n = 3, 2, 1; sudaki O–H bağları için n ≈ 4 (%20 s).
- **Bağ uzunlukları:** CCCBDB'deki 31 uzunlukta ortanca hata 0,027 Å. En büyük sapmalar öğretici: Be–Cl +0,26 Å ve B–F +0,18 Å (iyonik kısalma ve π geri verme).
- **Model ve deney:** simetriyle belirlenmeyen 24 açıda karekök ortalama hata model için 6,7°, ideal VSEPR açısı için 8,7°. En büyük hatalar bilinen VSEPR sınırları: SF₄'ün ekvator açısı (+24,7°), PH₃ ve H₂S (+12°, ağır merkez atom).
- **Yedi alan:** IF₇'de beşgen çift piramit ile rastgele başlangıçlardan bulunan düzenlerin enerji farkı binde birden az; yedi alanlı moleküllerin esnekliği.

17 testin tamamı sayfanın içinden de çalıştırılabilir. Deneysel açı ve uzunluklar NIST CCCBDB deneysel geometri sayfalarından tek tek okundu; dipoller CCCBDB'de listelenmediği için Wikipedia madde sayfalarından alındı, ders kitabı değerleri katalogda ayrıca işaretli.

Kaynaklar: NIST Computational Chemistry Comparison and Benchmark Database, Release 22 (2022); P. Pyykkö ve M. Atsumi, *Chem. Eur. J.* 15, 186 ve 12770 (2009); P. Pyykkö, S. Riedel ve M. Patzschke, *Chem. Eur. J.* 11, 3511 (2005); G. N. Lewis, *J. Am. Chem. Soc.* 38, 762 (1916); N. V. Sidgwick ve H. M. Powell, *Proc. R. Soc. A* 176, 153 (1940); R. J. Gillespie ve R. S. Nyholm, *Q. Rev. Chem. Soc.* 11, 339 (1957); L. Pauling, *J. Am. Chem. Soc.* 53, 1367 (1931); C. A. Coulson, *Valence* (1952); H. A. Bent, *Chem. Rev.* 61, 275 (1961); K. O. Christe ve ark., *J. Am. Chem. Soc.* 113, 3351 (1991).

### Basitleştirmeler

Laboratuvarda tek bir merkez atom ve ona bağlı uç atomlar vardır; etan, benzen ve hidrojen peroksit simetri sahnesinde elle girilmiş koordinatlarla gösterilir. İtme modeli VSEPR kurallarının sayısal hâlidir, kuantum mekaniği değildir: ağır merkez atomlarda ve tahterevallinin ekvator açısında yanılır. Bağ uzunlukları yalnız yarıçap toplamıdır. Dipol büyüklüğü kaba bir tahmindir; polar olup olmadığını ise simetri kesin söyler. Elektrik alanında yönelme nitel bir canlandırmadır.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
