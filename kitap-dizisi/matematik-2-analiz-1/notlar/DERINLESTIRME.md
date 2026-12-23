# M2 derinleştirme planı (23 Aralık 2026)

**Neden:** 21 Aralık'ta yayımlanan ilk sürüm (257 s.) M1'in düzeyinin altında kaldı. `araclar/olc.py` (22 Aralık):
bölüm başına ortalama 36 KB (M1: 69 KB), toplam 69 çözümlü örnek (M1: 136), 15 şekil (M1: 42), 155 kanıt (M1: 229);
çıtayı geçen bölüm 0/15. b12 ve b14'te birer, b15'te hiç çözümlü örnek yok; b14'te hiç şekil yok; test derlemesinde bölümler
12–14 sayfa. Kullanıcı (22 Aralık): "Günde tek kitap yapmanın nedeni çıkartabildiğin en kaliteli iş olmasını istemem. ...
Kaliteyi düşürdüysen kalite düşmüş kitapları tekrar ele al."

**Hedef:** Her bölüm `araclar/olc.py` çıtasını geçecek (≥55 KB, ≥6 örnek, ≥2 şekil, ≥6 kanıt, ≥12 alıştırma, ≥4 kutu) ve test
derlemesinde **en az 18 sayfa** olacak. Kitap toplamı M1 düzeyine yaklaşmalı (≈350+ s.). Mevcut metin doğrudur; silinmez,
genişletilir. Her bölümde en az 4 tarih/sayı/anekdot web aramasıyla doğrulanır ve `notlar/bNN.md` sonuna `## Doğrulananlar`
(iddia — kaynak URL) olarak yazılır. Yeni kaynaklar `## Kaynakça`'ya, yeni olaylar `## Kronoloji`'ye, yeni kişiler `## Kim kimdir`'e eklenir.

**Yöntem:** Bölüm bölüm ilerle: (1) `python3 araclar/olc.py matematik-2-analiz-1` ile eksikleri gör; (2) aşağıdaki ekleri yaz (yeni
`\section`'lar ya da mevcut bölümlerin içine örnek/kanıt/şekil); (3) test derlemesi (`kitap-dizisi` dizininden; derleme kum havuzu
yalnızca çalışma dizinini gördüğü için `\input@path` ile):
```
xelatex -interaction=nonstopmode -output-directory=/tmp/claude-0/m2test/bNN \
  "\makeatletter\def\input@path{{matematik-2-analiz-1/}}\makeatother\def\BOLUMNO{N}\def\BOLUMDOSYA{bNN-ad}\input{matematik-2-analiz-1/test-bolum}"
```
(iki kez; sayfa sayısı `pdfinfo`, şekilli sayfaları `pdftoppm` ile gözle denetle); (4) yeni alıştırmalar için `yanit-bNN.tex`'e yanıt,
`notlar/bNN.md`'ye doğrulamalar ve kaynaklar; (5) DURUM.md'deki tabloyu güncelle, commit, push. Bütün bölümler bitince ekleri
(kronoloji, kim kimdir, kaynakça) notlardan yeniden birleştir, `ek-ozet.tex`'e yeni teoremleri ekle, kitabı derle, PDF'yi ve
yazıları (sayfa ve kanıt sayıları) güncelleyip main'e yeniden yayımla.

## Bölüm bölüm ekler (öneri; daha iyisi varsa uygulanabilir)
- **b01 (Zenon–Arşimet):** Hipokrat'ın ayları (ilk eğrisel kuadratür, tam kanıt); Arşimet'in kareler toplamı lemması (Spiraller Üzerine
  10, kanıt) ve konoit/küre hacmine yolu; Arşimet'in 6-gen→96-gen yinelemesinin tablo hâlinde sayısal izlenmesi; Liu Hui (263) ve
  Zu Chongzhi (355/113) ile karşılaştırma; Antiphon–Bryson; şekiller: parabol kesmesine iç üçgenler, Hipokrat'ın ayı, Akhilleus
  uzay-zaman çizgesi; örnekler: Akhilleus'un yetiştiği an, Eudoxus tanımıyla oran karşılaştırması, X.1'in sayısal uygulaması,
  96-gen hesabı, kareler toplamı, ayın alanı.
- **b02 (reel sayılar):** Dedekind'in 1858 Zürih notu ve 1872 kitabı; Cantor 1874; Stevin 1585 (*De Thiende*); taban fonksiyonu
  varlığı (kanıt), ikili açılımlar, eşsizlik teoremi taslağı yerine Arşimet özelliğinin tamlıktan bağımsızlığı (Arşimet-dışı sıralı
  cisim $\mathbb{Q}(t)$, kanıt); Young eşitsizliği; şekiller: iç içe aralıklar, Cantor'un köşegeni ya da Q'nun yoğunluğu; 4 örnek.
- **b03 (diziler):** Cesàro ve Stolz–Cesàro teoremleri (kanıt), $n^{1/n}\to1$, $\sqrt{2+\sqrt{2+\cdots}}$, Viète 1593; Bolzano–Weierstrass
  ikiye bölme şekli, örümcek ağı şekli; daralma (büzülme) yinelemesi; 3–4 örnek.
- **b04 (seriler):** Dirichlet ve Abel testleri (Abel toplaması, kanıt), Euler'in asal terslerinin ıraksaklığı ve Erdős'ün 1938 kanıtı,
  Raabe testi; şekiller: harmonik kısmi toplamlar ile $\ln n$, geometrik serinin kare döşemesi; 3–4 örnek.
- **b05 (fonksiyon limiti):** bileşke limit teoremi (koşulu ve karşı örneği, kanıt), $\sqrt x$ ve $1/x$ için ε–δ, Heine–Cauchy
  denkliği tarihçesi, Weierstrass'ın 1861 dersleri; şekil: ε–δ şeridi (yoksa); 2 örnek.
- **b06 (süreklilik):** evrensel kiriş teoremi (Lévy 1934, kanıt ve $1/n$ olmayan uzunluklar için karşı örnek), bir boyutta sabit nokta,
  daralma dönüşümleri (Banach 1922), düzgün süreklilik şekli; 2–3 örnek.
- **b07 (türev):** Leibniz'in genel çarpım kuralı (kanıt), ters fonksiyon türevi (kanıt), Newton'un akış hesabı ve Leibniz'in diferansiyel
  üçgeni şekli, logaritmik türev; 2–3 örnek.
- **b08 (ortalama değer):** L'Hôpital'in 1696 kitabındaki ünlü örnek ($16a/9$), Jensen, Young, Hölder eşitsizlikleri (kanıt),
  şekiller: Rolle, dışbükey fonksiyonun kirişi, Newton teğetleri; 3 örnek.
- **b09 (Taylor):** $e^{-1/x^2}$ şekli, kalan teriminin sayısal denetimi, $e$'nin ikinci dereceden irrasyonel olmadığı (Liouville 1840,
  kanıt), $\ln2$ ve $\sin10^\circ$ hata sınırları, Euler'in yaklaşımları; 3–4 örnek.
- **b10 (Riemann integrali):** bileşke ve çarpımın integrallenebilirliği (kanıt), Lebesgue ölçütünün ifadesi ve yarı kanıtı, $\int x^3$ ve
  $\int e^x$ Riemann toplamlarıyla, Riemann toplam türleri şekli; 1 kutu, 2–3 örnek.
- **b11 (temel teorem):** $\pi$'nin irrasyonelliği (Niven 1947, tam kanıt), integraller için Cauchy–Schwarz, Simpson kuralı ve hata sınırı;
  şekiller: yamuk/Simpson, Wallis; 3–4 örnek.
- **b12 (genelleştirilmiş integral):** **en az 5 yeni örnek** ($\int_0^\infty e^{-x^2}dx$ ve $\Gamma(1/2)=\sqrt\pi$, $p$-integralleri,
  Frullani, Stirling'in sayısal denetimi, Basel'in sayısal izlenmesi), şekiller: Gamma grafiği, $\sin x/x$; ek kanıtlar.
- **b13 (düzgün yakınsaklık):** Weierstrass M-testi uygulamaları, Dini teoremi (kanıt), ε-şeridi şekli; 1–2 örnek.
- **b14 (kuvvet serileri):** **en az 5 yeni örnek** (yakınsaklık yarıçapları, $\sum n x^n$, $\ln 2$ Abel ile, Machin hesabı, $e^{i\pi}$),
  şekiller: yakınsaklık aralığı ve kısmi toplamlar, birim çember üzerinde $e^{it}$.
- **b15 (canavarlar):** **en az 6 örnek** ve 1+ kanıt: Cantor fonksiyonu (şeytan merdiveni, kanıtlarla), Bernstein polinomlarıyla $|x|$,
  Takagi fonksiyonu, Hilbert eğrisi yinelemeleri şekli, Cantor kümesinin ölçüsü sıfır ve sayılamaz; şekiller: Bernstein yaklaşımı,
  Hilbert eğrisi.

## İlerleme
| Bölüm | KB | örnek | şekil | kanıt | alıştırma | kutu | test s. | doğrulama | Durum |
|---|---|---|---|---|---|---|---|---|---|
| b01 | 77,7 | 9 | 5 | 15 | 23 | 9 | 22 | 6 | ✅ derinleştirildi (23 Aralık): Hipokrat ayı, Theon sayıları, Arşimet sarmalı ve konoid, Liu Hui eşitsizliği, Oresme merdiveni, Antiphon–Bryson |
| b02 | 63,4 | 12 | 3 | 17 | 21 | 7 | 18 | 4 | ✅ derinleştirildi (23 Aralık): Bernoulli üst sınırı, Q'nun eksikliği, Dedekind 1858, Arşimet dışı Q(t) ve Zenon, Dirichlet yaklaşımı, taban açılımları, ortalamalar zinciri, tamlığın yedi yüzü |
| b03 | 57,4 | 14 | 3 | 18 | 21 | 6 | 18 | 4 | ✅ derinleştirildi (23 Aralık): Cauchy ortalama ve Stolz–Cesàro teoremleri, daralma ilkesi ve örümcek ağı, iç içe kökler ve Viète, BW ikiye bölme kanıtı, aritmetik–geometrik ortalama, Kronecker yoğunluğu ve sin n, ∞−∞ |
| b04 | 57,7 | 10 | 4 | 21 | 20 | 7 | 18 | 5 (Basel, Euler 1737, Mertens 1874, Erdős 1938, Raabe 1834) | ✅ derinleştirildi (23 Aralık): kare döşemesi ve yoğunlaştırma şekilleri, Basel kuşatması, Raabe testi, Euler çarpımı, Erdős'ün asal kanıtı, açgözlü yeniden düzenleme şekli, Leibniz ortalaması, geometrik serinin karesi, sonsuz çarpımlar |

Kalan: b05--b15 (sırayla), sonra ekler/kaynakça birleştirme, `ek-ozet.tex`, bütün kitap derlemesi ve yeniden yayım. Bütün kitap 23 Aralık
itibarıyla 285 s. (temiz derleme). Ayrıntılar ve bölümler arası sabit numara listesi: `../DURUM.md`.
| b05 | 82,6 | 13 | 5 | 13 | 28 | 10 | 23 | 10+ | ✅ derinleştirildi (23 Aralık, canlı oturum, yazar alt ajanı): √x ve 1/x için ε–δ, çarpım kuralının doğrudan kanıtı, Thomae ve ε–δ şekilleri, kaldırılabilir süreksizliklerin sayılabilirliği, Sierpiński (seçimsiz dizisel süreklilik), asimptotlar, Heine tarihi |
| b06 | 78,2 | 13 | 4 | 23 | 25 | 8 | 22 | 9+ | ✅ derinleştirildi (23 Aralık, canlı oturum, yazar alt ajanı): Lévy evrensel kiriş, Li–Yorke "periyot üç kaos demektir" ve Şarkovski, sabit nokta şekli, ara değer özelliği ≠ süreklilik, Lipschitz/Hölder, Cauchy fonksiyonel denklemi ve Hamel çözümleri, Cauchy–Bolzano tartışması |
| b07 | 84,8 | 17 | 6 | 15 | 28 | 8 | 25 | 8+ | ✅ derinleştirildi (23 Aralık, canlı oturum, yazar alt ajanı): tek yanlı türevler, ters fonksiyonun türevi ve ikinci türevi, logaritmik türev, Fermat/Newton/Leibniz hesapları ve şekilleri, bütün rasyonellerde köşesi olan fonksiyon, Berkeley–Maclaurin, Commercium Epistolicum |
| b08 | 64,5 | 11 | 4 | 17 | 24 | 7 | 19 | 9+ | ✅ derinleştirildi (23 Aralık, canlı oturum, yazar alt ajanı): genelleştirilmiş Rolle, en iyi Lipschitz sabiti, teklik, Young ve Hölder, dışbükey durumda Newton, L'Hôpital'in 16a/9 örneği ve 1694 mektubu, Newton'un 1669 hesabı, Rolle'ün muhalefeti, üç şekil |
| b09 | 70,9 | 12 | 4 | 11 | 22 | 6 | 22 | 6+ | ✅ derinleştirildi (23 Aralık, canlı oturum, yazar alt ajanı): teoremin ön tarihi (Madhava, Gregory, Taylor, Maclaurin, Lagrange), kalan teriminin sayısal sınanması, merkezi fark ve Richardson, e = lim = Σ1/k! lemması, Liouville 1840 (e ikinci dereceden irrasyonel değil), ara nokta teoremi, e^{-1/x²} ve 1/(1+x²) şekilleri |
| b10 | 76,4 | 12 | 4 | 17 | 25 | 6 | 21 | 5+ | ✅ derinleştirildi (23 Aralık, canlı oturum, yazar alt ajanı): bileşkenin integrallenebilirliği, integraller için ağırlıklı ortalama değer, Heine–Borel, ölçüsü sıfır ⇒ integrallenebilir, Cantor ve şişman Cantor kümeleri, ∫x³ dört yoldan, Cavalieri, Fermat ve Saint-Vincent–Sarasa, Smith 1875 |
| b11 | 83,5 | 13 | 5 | 19 | 27 | 8 | 25 | 8+ | ✅ derinleştirildi (23 Aralık, canlı oturum, yazar alt ajanı): Barrow'un teoremi ve ∫'nin doğumu (29 Ekim 1675), temel teoremin sınırları, yay uzunluğu ve Neile eğrisi, Pappus–Guldin, kaçış hızı, Wallis tablosu ve şekli, Cauchy–Bunyakovsky–Schwarz, Simpson kuralı ve 2880 hata sınırı, Kepler fıçı kuralı |
| b12 | 85,0 | 11 | 5 | 18 | 27 | 7 | 25 | 8+ | ✅ derinleştirildi (23 Aralık, canlı oturum, yazar alt ajanı): limit karşılaştırma ve Dirichlet testleri (integraller), Frullani, Γ'nın kutupları, Euler–Gauss çarpımı, iki yanlı Stirling, Euler–Maclaurin ile 17 basamak, Bohr–Mollerup, de Moivre–Stirling, dört şekil |
| b13 | 71,7 | 14 | 4 | 15 | 21 | 6 | 20 | 7+ | ✅ derinleştirildi (23 Aralık, canlı oturum, yazar alt ajanı): ε-şeridi, limitlerin yer değiştirmesi, Seidel, Dini'nin Heine–Borel kanıtı, Arzelà 1885 sınırlı yakınsaklık, genel türev teoremi, doğrusal Picard, Abel 1826 ve Cauchy'nin hatası, Lakatos |
| b14 | 81,6 | 9 | 5 | 24 | 24 | 7 | 24 | 8+ | ✅ derinleştirildi (23 Aralık, canlı oturum, yazar alt ajanı): Cauchy–Hadamard örnekleri, terim terim integral, Tauber 1897, reel üslü binom serisi, π'nin tanımdan hesabı, Machin ve ENIAC, e^{it} ve sarmal şekilleri, yakınsaklık daireleri, Newton'un 1676 mektupları ve Abel |
| b15 | 107,1 | 9 | 5 | 12 | 25 | 8 | 23 | 15 | ✅ derinleştirildi (23 Aralık, canlı oturum, yazar alt ajanı): Cantor'un şeytan merdiveni (kanıtlarla), Bernstein yaklaşımı ve hata tablosu, Takagi eğimleri, Hilbert eğrisi şekli, Netto'nun en basit durumu, Lebesgue toplamları, standart dışı analizde standart kısım ve ultrafiltre kutusu; du Bois-Reymond ve Gödel atıfları düzeltildi |
