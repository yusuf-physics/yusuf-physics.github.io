# F1 derinleştirme planı (29 Aralık 2026)

**Neden:** 9 Aralık'ta yayımlanan ilk sürüm (210 s.) dizinin en ince kitabıdır. `araclar/olc.py` (29 Aralık): bölüm başına
ortalama 30,9 KB (F3: 70 KB), toplam 39 çözümlü örnek (F3: 111), 12 şekil (F3: 47), 87 kanıt, 168 alıştırma; çıtayı geçen bölüm
**0/15**. b03, b10, b13'te hiç çözümlü örnek yok; b01, b05, b06, b08, b09, b14, b15'te hiç şekil yok; b05'te tek kanıt var.
Kullanıcı (22 Aralık): "Kaliteyi düşürdüysen kalite düşmüş kitapları tekrar ele al."

**Hedef:** Her bölüm `araclar/olc.py` çıtasını geçecek (≥55 KB, ≥6 örnek, ≥2 şekil (fizikte hedef 3), ≥6 kanıt, ≥12 alıştırma,
≥4 kutu) ve test derlemesinde **en az 18 sayfa** olacak (token tasarrufu: ≈60–70 KB, 18–20 s.; şişirme yok). Mevcut metin doğrudur;
silinmez, genişletilir. Her bölümde en az 4 tarih/sayı/anekdot web aramasıyla doğrulanır ve `notlar/bNN.md` sonuna
`## Doğrulananlar` başlığıyla (iddia — kaynak URL) yazılır. Kitap toplamı ≈330+ s. çıkmalı.

**Hazırlık (29 Aralık, yapıldı):** `bolumler/ekler.tex` bölündü: kronoloji ve kim kimdir `bolumler/ek-kronoloji-kim.tex`'e,
yanıtlar bölüm bölüm `bolumler/yanit-b00.tex` … `yanit-b15.tex`'e taşındı (F4 düzeni; `araclar/ekleri_birlestir.py` bu düzenle
çalışır). `test-bolum.tex` eklendi. Bütün kitap bölmeden sonra yine 210 s., temiz. F1 bölümleri birbirine sabit numarayla
(``Alıştırma~5.3'' gibi) gönderme yapmaz; yalnızca ``Bölüm~7'' gibi düz gönderimler var.

**Yöntem:** Bölüm bölüm, tek bölümlük yazar alt ajanıyla (`notlar/DERINLESTIRME-YONERGESI.md`), aynı anda en çok bir ajan.
Her bölümden sonra: `python3 araclar/olc.py fizik-1-mekanik`, test derlemesi (`bash araclar/derle.sh fizik-1-mekanik N`),
şekilli sayfalara göz atma, DURUM.md'deki tablo, commit, push. Bütün bölümler bitince: `python3 araclar/ekleri_birlestir.py
fizik-1-mekanik --yaz` (kronoloji, kim kimdir, kaynakça), bütün kitabın derlenmesi, `pdfinfo`, PDF'nin ve TR/EN yazılarının
(sayfa ve kanıt sayıları) güncellenip main'e yeniden yayımlanması, SERI-PLANI'nda ✅.

**Komşu kitaplar (yineleme yapma, gerekirse ``F3~Bölüm~k'' diye gönder):** Kısım 0 (`ortak/model-kurma.tex`) boyut analizi,
Buckingham Π ve G.\,I.~Taylor'ın bomba kestirimini zaten anlatır. F3 (dalgalar): b01 titreşimin dili, b02 normal modlar,
b03 dalga denklemi, b04 Fourier. F4: görelilik (b01–b03). F6 (ileride): Lagrange/Hamilton mekaniğinin tam kuramı; F1~b15 giriş
düzeyinde kalır.

## Bölüm bölüm ekler (öneri; daha iyisi varsa uygulanabilir)
Ölçüm (29 Aralık, ilk sürüm): KB / kanıt / örnek / şekil / alıştırma / kutu.

- **b01 Ölçme** (37,0 / 4 / 2 / 0 / 11 / 7): Delambre–Méchain meridyen ölçümü (1792–1799) ve Méchain'in gizlediği tutarsızlık
  (Alder, *The Measure of All Things*, 2002); ortalamanın standart hatası $\sigma/\sqrt n$ (kanıt), ilk mertebe hata yayılımı
  (kanıt), en küçük kareler doğrusu (Gauss–Legendre; normal denklemler, kanıt), ağırlıklı ortalama (kanıt), $\chi^2$ fikri;
  şekiller: sarkaç verisiyle $T^2$–$L$ doğrusal uydurma, ölçüm histogramı ve normal eğri, CODATA'da $G$ ölçümlerinin dağılımı
  (gerçek veri, kaynakla); örnekler: Fermi kestirimi, hata yayılımıyla yoğunluk, regresyonla $g$, ağırlıklı ortalama, saat
  kararlılığı.
- **b02 Hareketin dili** (31,1 / 8 / 3 / 1 / 10 / 3): BAC–CAB ve Levi-Civita ile vektör özdeşlikleri (kanıt), Taylor teoremi
  (kalanlı, kanıt), analizin temel teoremi (kanıt), Euler yöntemiyle sayısal çözüm (örnek; Ek F'yi yinelemeden), yön alanı;
  şekiller: Riemann toplamları, $\dot v=g-kv$ yön alanı ve çözüm eğrileri, türev olarak teğet; 3+ örnek; 1 kutu.
- **b03 Aristoteles'ten Galileo'ya** (40,1 / 6 / 0 / 2 / 10 / 10): **6 çözümlü örnek** (Aristoteles yasasıyla düşme süreleri;
  Merton ortalama hız teoremi; tek sayılar kuralı; Galileo'nun 1604 folyo 107v uzaklıkları ile $d\propto t^2$ sınaması;
  folyo 116v parabolleri; 45°'de en büyük menzil ve tümler açılar (Galileo'nun kanıtı)); şekiller: folyo 107v/116v verisi
  (Drake 1973, Drake–MacLachlan 1975; kaynakla), eğik düzlem düzeneği; alıştırmalar 10→14.
- **b04 Kinematik** (29,1 / 7 / 5 / 1 / 12 / 3): kutupsal koordinatlarda hız ve ivme (kanıt), hodograf (Hamilton 1847),
  güvenlik parabolü / atışların zarfı (kanıt), eğik düzlemde menzil, Galile dönüşümü ve hızların toplanması; şekiller:
  $x$–$t$/$v$–$t$ grafikleri, atış yörüngeleri ve zarfı, kutupsal birim vektörler; 2 örnek; 1 kutu.
- **b05 Newton'un yasaları** (31,0 / 1 / 4 / 0 / 10 / 7): **5+ kanıt**: *Principia* Önerme 1 (alan yasası, Newton'un geometrik
  kanıtı), Sonuç 1 (kuvvetlerin paralelkenarı), üçüncü yasadan momentumun korunumu, ikinci yasanın Galile dönüşümü altında
  değişmezliği, eylemsiz kütlenin Mach tanımının tutarlılığı; Newton'un sarkaç deneyleri (*Principia* III, Önerme 6; $10^{-3}$)
  ve Eötvös (1889/1922); şekiller: Önerme 1'in üçgenleri, Atwood/eğik düzlem serbest cisim diyagramları, eşdeğerlik
  deneylerinin duyarlılık tarihi (gerçek veri); 2 örnek; 2 alıştırma.
- **b06 Uygulamalar** (30,6 / 5 / 5 / 0 / 12 / 3): dönen çerçevede zaman türevi $(\dd/\dd t)_{\text{in}}=(\dd/\dd t)_{\text{dön}}
  +\vec\omega\times$ (kanıt) ve Coriolis/merkezkaç kuvvetleri, Foucault sarkacının dönme hızı $\Omega\sin\varphi$ (kanıt; Panthéon
  1851 verileri), kuadratik sürüklenmede tam çözüm ($\tanh$), Eötvös etkisi; şekiller: doğrusal/kuadratik sürüklenme $v(t)$,
  Foucault sarkacının izi, eğimli viraj kuvvet diyagramı; 1 örnek; 1 kutu.
- **b07 Enerji** (28,3 / 4 / 6 / 1 / 12 / 2): korunumlu kuvvet ⇔ yoldan bağımsızlık ⇔ $\nabla\times\vec F=0$ (basit bağlantılı
  bölgede kanıt), potansiyel enerji eğrileri, dönüm noktaları ve dengenin kararlılığı ($U''>0$, kanıt), küçük salınım frekansı
  (kanıt), Joule'ün 1845–1850 kürek deneyi (772 ft·lbf; sayılar doğrulanarak) ve Mayer 1842; şekiller: $U(x)$ ile dönüm
  noktaları, Joule düzeneği; 2 kanıt; 2 kutu; örnekler gerçek sayılarla.
- **b08 Momentum** (27,7 / 7 / 3 / 0 / 12 / 5): kütle merkezi çerçevesinde esnek çarpışma (kanıt), eşit kütlelerde 90° (kanıt),
  Huygens 1669 ve Wren/Wallis yasaları, Newton'un sekme katsayısı deneyleri (*Principia*, Scholium), çok kademeli roket (kanıt);
  şekiller: laboratuvar/KM çerçevesi çarpışma diyagramı, kütle oranı–hız grafiği, kütleçekim sapanı vektör diyagramı;
  3 örnek (Saturn V gibi gerçek verilerle).
- **b09 Dönme** (26,2 / 8 / 4 / 0 / 12 / 4): paralel ve dik eksen teoremleri (kanıt, varsa genişlet), kütleli makaralı Atwood,
  yo-yo, eğik düzlemde yuvarlanma yarışı, Kater sarkacıyla $g$ (sayılarla); şekiller: yuvarlanan cisim kuvvet diyagramı, paralel
  eksen, fiziksel sarkaç; 2 örnek.
- **b10 Açısal momentum** (25,8 / 8 / 0 / 1 / 11 / 4): **6 çözümlü örnek** (buz patencisi, dönen tabure ve tekerlek, jiroskop
  yalpalama hızı $\Omega=mgr/(I\omega)$ (kanıt), ekinoks presesyonunun ≈26 000 yıl kestirimi, Ay'ın uzaklaşması ≈3,8 cm/yıl
  (Apollo lazer ölçümleri) ile günün uzaması, Kepler'in 2. yasası); eylemsizlik tensörü ve asal eksenler (simetrik matrisin
  dik özvektörleri, kanıt), Euler denklemleri ve ara eksen kararsızlığı (Dzhanibekov, kanıt); şekiller: jiroskop, tenis raketi
  eksenleri, Ay'ın gelgit çıkıntısı; 1 alıştırma.
- **b11 Denge ve esneklik** (22,5 / 5 / 1 / 1 / 10 / 4): en büyük eksik; sanal iş ilkesi (Johann Bernoulli 1717, kanıt), zincir
  eğrisi (Hooke'un 1675 anagramı, Leibniz/Huygens/Bernoulli 1691; $\cosh$ kanıtı) ve ters çevrilmiş kemer, Euler burkulması
  (1744, kritik yük kanıtı), Young modülü ve gerilme–uzama eğrisi; şekiller: zincir eğrisi ile parabol, merdiven kuvvet diyagramı,
  burkulma modları; 5 örnek; 2 alıştırma.
- **b12 Kütleçekimi** (45,0 / 7 / 2 / 2 / 12 / 8): 4 örnek (Kepler 3. yasasıyla Güneş'in ve Jüpiter'in kütlesi, kaçış hızı,
  yer eşzamanlı yörünge, Hohmann aktarması (kanıt), Roche sınırı); şekil: Hohmann yörüngesi; boyut ≈60 KB.
- **b13 Salınımlar** (32,0 / 6 / 0 / 3 / 12 / 2): **6 çözümlü örnek** (araba süspansiyonu ve kritik sönüm, kalite faktörü $Q$ ve
  rezonans genişliği (kanıt), sarkaçlı saatin günlük hatası, Harrison H4 denemesi (1761–62; sayılar doğrulanarak), vuru,
  Millennium Köprüsü 2000); 2 kutu; F3~Bölüm~1–2 ile örtüşmeden (gönder).
- **b14 Akışkanlar** (29,4 / 6 / 3 / 0 / 12 / 5): Poiseuille akışı (tam türetim, kanıt) ve Hagen 1839/Poiseuille 1840, Stokes
  yasasının boyut çözümlemesi, Reynolds 1883 deneyi; şekiller: Venturi/Pitot düzeneği, parabolik hız profili, derinlik–basınç ya
  da Reynolds geçişi; 3 örnek (kan damarı, hidrolik pres, buzdağı, sıcak hava balonu).
- **b15 Newton'dan sonra** (27,7 / 5 / 1 / 0 / 10 / 4): Euler–Lagrange denklemi (kanıt), Lagrange ile Atwood ve dönen halkadaki
  boncuk, Noether teoreminin bir parametreli simetri için kanıtı, lojistik harita (sabit nokta kararlılığı kanıtı, çatallanma
  şekli, Feigenbaum 4,669…), çift sarkaçta kaos (sayısal şekil); 5 örnek; 2 alıştırma; F6'ya bırakılacakları belirt.

## İlerleme (29 Aralık 2026'dan beri; zamanlanmış görev, tek bölümlük yazar alt ajanı, bölümler sırayla)

| Bölüm | KB | örnek | şekil | kanıt | alıştırma | kutu | test s. | doğrulama | Durum |
|---|---|---|---|---|---|---|---|---|---|
| b01 | 70,7 | 7 | 4 | 9 | 17 | 8 | 21 | 8 | ✅ derinleştirildi: Gauss hata yasası, Δ/√12, eğim/kesişim belirsizliği, ağırlıklı ortalama (kanıtlar); Michelson 1879 histogramı ve CODATA 2018 G ölçümleri (gerçek veri), sarkaç doğrusu; ``Ölçümleri birleştirmek'' ve ``Meridyeni ölçmek'' kesimleri; 0,2 mm kısalığın nedeni çekül sapması olarak düzeltildi |
| b02 | 75,0 | 11 | 4 | 17 | 18 | 7 | 22 | 9 | ✅ derinleştirildi: Maxwell→Heaviside kutusu, ε–δ lemması, BAC–CAB'ın ikinci kanıtı, Binet–Cauchy, Ricci–Levi-Civita kutusu; kesenden teğete (Bolt 2009 verisiyle şekil), Riemann toplamları şekli; Taylor teoremi kesimi (kalanlı kanıt, Bîrûnî ufuk örneği); integral çarpanı, yön alanı şekli, Euler yöntemi yakınsama kanıtı |
| b03 | 71,5 | 6 | 4 | 12 | 15 | 10 | 20 | 8 | ✅ derinleştirildi: 6 örnek (havada ve gliserinde Aristoteles yasası, ortalama hız teoremi, folyo 107v tek sayılar ve üs uydurma, folyo 116v ve yuvarlanma 5/7, topçu kadranı); folyo 107v (artıklarla) ve 116v gerçek veri şekilleri; Swineshead–Oresme Σn/2ⁿ=2, ölçekleme argümanı, Discorsi IV Önerme 5, 7, 8, 10 kanıtları; Drake'in uyruğu ve ekvator hızı düzeltildi |
| b04 | 68,9 | 12 | 5 | 15 | 18 | 5 | 20 | 8 | ✅ derinleştirildi: Highway Code durma mesafeleri (gerçek veri şekli), iki durak arası en kısa süre teoremi ve metro şekli, sarsıntı kutusu; Torricelli 1644 ve güvenlik parabolü (teğetlik, doğrultman, odak; şekil), eğrilik teoremi ve klotoid; kutupsal vektörler ve hodograf (Hamilton teoremi, şekil); Galileo dönüşümlerinin bileşimi, en yakın geçiş ve COLREG kerteriz kuralı |
| b05 | 73,4 | 7 | 4 | 9 | 16 | 7 | 20 | 9 | ✅ derinleştirildi: Principia Önerme 1–2 (alan yasası, geometrik kanıt; iki panelli şekil), Sonuç 1, 5, 6 (kanıt; paralelkenar şekli), darbe çokgeni lemması, Mach kütlelerinin varlığı ve tekliği (kanıt), sarkaç periyodunun √(m_e/m_k) ile orantısı ve Principia III Önerme 6 deneyi, Eötvös ve MICROSCOPE (gerçek veri şekli), serbest cisim diyagramları; Principia nüsha sayısı 2020 sayımıyla düzeltildi |
| b06 | 72,3 | 11 | 4 | 14 | 17 | 7 | 21 | 9 | ✅ derinleştirildi: sürtünme konisi ve kapstan denklemi (kanıtlar), doğrusal sürüklenmeli atış, Newton'un 1710 düşürme deneyinden C_d, Baumgartner'ın sayısal modeli (şekil), v(t) şekli, açısal hız lemması ve dönen çerçeve teoremi, doğuya sapma (Reich 1831), Eötvös etkisi, Foucault Ω sin φ'nin tam kanıtı (iz şekli) ve paralel taşıma kutusu, viraj kuvvet diyagramı; Re mertebesi ve Panthéon tarihi düzeltildi |
| b07 | 66,8 | 12 | 3 | 11 | 17 | 4 | 19 | 10 | ✅ derinleştirildi: rotasyonelsiz alanın potansiyeli için homotopili tam kanıt ve merkezî kuvvetler teoremi, Lagrange–Dirichlet kararlılık teoremi, tepenin kararsızlığı, dönüm noktası süresi/periyot teoremi; Earnshaw ve Norton'un kubbesi kutuları; Mayer'in 1842 hesabı ve Joule'ün 1850 deney bütçesi örnekleri; sarkaç faz portresi ve Joule 1843–1878 gerçek veri şekilleri; 's Gravesande sonucu ve Thomson–Joule karşılaşmasının yeri (Sallanches) düzeltildi |
| b08 | 66,8 | 7 | 3 | 19 | 18 | 6 | 19 | 10 | ✅ derinleştirildi: Principia Sonuç 3–4 ve König teoremi, Huygens'in teknesi ve ara cisim √(m₁m₃), üç boyutlu KM esnek çarpışma, laboratuvar açıları, eşit kütlelerde 90° ve sin θmax=m₂/m₁ (hız çemberi şekli), Newton'un kiriş lemması, Chadwick 1932, sapan lemması ve teoremi (gerçek geçiş tablosu, şekil), tek kademenin duvarı, en iyi kademelendirme ve Saturn V hız bütçesi (şekil); golf hız oranı ve Tsiolkovski'nin çok kademe tarihi (1929) düzeltildi |
| b09 | 59,9 | 7 | 3 | 15 | 15 | 5 | 18 | 7 | ✅ derinleştirildi: kaymadan yuvarlanma koşulu, ipli makara örneği, Huygens'in eşdeğer sarkacı ve salınım merkezi, Catelan–Bernoulli kutusu, vurma merkezi, Bessel formülü ve Kater örneği, Potsdam 1906 g değeri; 2 yeni şekil; Galileo kutusundaki yüzde düzeltildi (iki yazar: ilki yarıda kesildi, ikincisi az token kipinde 126 bin token) |
| b10 | 64,0 | 7 | 5 | 13 | 15 | 4 | 18 | 6 | ✅ derinleştirildi: 7 örnek (buz patencisi, dönen tabure, jiroskop yalpalaması, ekinoks presesyonu, Ay'ın uzaklaşması ve günün uzaması vb.), eylemsizlik tensörü ve asal eksenler, Euler denklemleri ve ara eksen kararsızlığı (kanıtlar); jiroskop, tenis raketi, gelgit çıkıntısı, mevsimler şekilleri; gün uzaması 1,8 ms (gözlenen) / 2,3 ms (gelgit) olarak düzeltildi |
| b11 | 61,9 | 7 | 4 | 12 | 13 | 5 | 19 | 5 | ✅ derinleştirildi: sanal iş ilkesi kesimi (Johann Bernoulli–Varignon mektubu, kanıt), zincir eğrisi ve ters çevrilmiş kemer (Hooke'un anagramı, cosh kanıtı), Euler burkulmasının tam kuramı; yeni örnekler ve şekiller; Hooke'un 1675 kitabının konusu (helioskoplar) ve anagram çözümünün yılı (1678) düzeltildi |
| b12 | 65,5 | 6 | 3 | 10 | 14 | 8 | 20 | 4 | ✅ derinleştirildi: atmosfer ve kaçış hızı örneği, Galileo uydularıyla Jüpiter'in ve gezegenlerle Güneş'in kütlesi (J2 notu), vis-viva, Hohmann aktarması teoremi (ölçekli şekil, Dünya–Mars örneği), Roche sınırı (önerme ve kanıt; Satürn halkaları, SL9) |
| b13 | 63,8 | 7 | 5 | 9 | 17 | 4 | 18 | 4 | ✅ derinleştirildi: Q'nun üç anlamı (kanıt) ve Lorentz eğrisi şekli, kuru sürtünmeli salınıcı (teorem ve şekil), saatlerin fiziği (ızgara sarkaç, Harrison H4), Millennium Köprüsü ve kuvars saat kutuları; araba süspansiyonu, sarkaç Q'su, kadeh ve akort örnekleri; amortisör Q ifadesi düzeltildi |
| b14 | 62,6 | 7 | 4 | 11 | 18 | 7 | 18 | 5 | ✅ derinleştirildi: Poiseuille akışının tam türetimi (Hagen 1839, Poiseuille 1840), Stokes yasası boyut çözümlemesiyle, Reynolds 1883; şekiller: atmosfer verisi, Venturi/Pitot, Poiseuille profili, C_D–Re grafiği; kan damarı, hidrolik pres, buzdağı, balon örnekleri; atmosfer sıcaklığı cümlesi düzeltildi |
| b15 | 76,8 | 7 | 3 | 9 | 13 | 4 | 19 | 6 | ✅ derinleştirildi: genelleştirilmiş koordinatlar ve Euler–Lagrange'ın koordinat değişmezliği (kanıt), Lagrange ile Atwood ve dönen halkadaki boncuk, genel Noether kanıtı (zaman ötelemesi, H≠E durumu), lojistik harita (2 kanıt, çatallanma şekli, Feigenbaum), çift sarkaçta kaos (python ile sayısal, λ≈1,1 s⁻¹; şekil); Poincaré'nin baskı masrafı düzeltildi |
