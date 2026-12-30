# M4 yazım durumu (oturum notu)

Kitap: **Lineer Cebir: Doğrusallığın Hikâyesi**. Ayrıntılı plan: `notlar/PLAN.md`.
Yazar alt ajanı yönergesi: `notlar/YAZAR-YONERGESI.md` (bir ajana TEK bölüm; aynı anda en çok bir yazar).
Tek bölüm sınaması (kitap-dizisi dizininden): `bash araclar/derle.sh matematik-4-lineer-cebir N`.
Bütün kitap: `kitap.tex`'in başındaki komut (kum havuzu yüzünden kitap-dizisi dizininden `\input@path` ile; her geçişten önce
çıktı dizinindeki eski .pdf/.log/.out silinir).

**Durum: 🔄 yazılıyor.** Başlangıç 30 Aralık 2026 (zamanlanmış görev).

| Dosya | Durum |
|---|---|
| notlar/PLAN.md, notlar/YAZAR-YONERGESI.md, kitap.tex, m4-makrolar.tex, test-bolum.tex | bitti (30 Aralık) |
| kapak, onsoz-metni | bitti (önsözdeki hikâye listesi bölümler bitince denetlenecek; derlendi, kapak görsel olarak denetlendi) |
| b01--b15 | aşağıdaki tabloya bakın |
| ekler (ek-ozet, kronoloji, kim kimdir, yanıtlar), kaynakca | yazılmadı (kitap bitince `python3 araclar/ekleri_olustur.py matematik-4-lineer-cebir --yaz`) |

## Bölümler

| Bölüm | KB | örnek | şekil | kanıt | alıştırma | kutu | test s. | doğrulama | durum |
|---|---|---|---|---|---|---|---|---|---|
| b01-dogrusal-denklemler | 75,2 | 7 | 3 | 16 | 17 | 5 | 20 | 9 | ✅ 30 Aralık (VAT 8389, Dokuz Bölüm/Fangcheng + Liu Hui 263 sayma tahtası, Newton 1707, Gauss–Pallas 1810, Jordan–Clasen 1888, Grcar 2011; satır işlemleri T1.2, varlık T1.4, 0/1/∞ S1.6, RREF tekliği T1.8, m<n homojen T1.11, özel+homojen T1.13, kare sistemler T1.14, interpolasyon S1.15, işlem sayısı Ö1.16) |
| b02-matrisler | 69,3 | 9 | 3 | 18 | 14 | 5 | 19 | 12 | ✅ 30 Aralık (Sylvester 1850 matrix, Tripos ve Otuz Dokuz Madde, Lincoln's Inn, Cayley 1858, Helgoland 1925 (kayalık anekdotu "anılarına göre"), Born–Jordan, Strassen 1969, Turing 1948 LU; bileşke T2.3, çarpım kuralları T2.4, yürüyüş sayısı Ö2.5, temel matrisler L2.7, tersinir matris teoremi T2.9, tek taraflı ters S2.10, Gauss–Jordan T2.11, devrik Ö2.12, blok çarpım T2.13, LU T2.15, PA=LU T2.16, iz Ö2.17, Strassen Ö2.18) |
| b03-determinant | 64,5 | 9 | 3 | 19 | 17 | 6 | 18 | 11 | ✅ 30 Aralık (Seki 1683, Leibniz 1693, Cramer 1750, Vandermonde 1771/1772, Laplace 1772, Gauss 1801, Cauchy–Binet 30 Kasım 1812, Jacobi 1841, Dodgson 1866 ve uydurma Kraliçe Victoria öyküsü; komşu yer değiştirme L3.1, işaret çarpımsal T3.2, üçgensel Ö3.3, devrik T3.4, üç özellik T3.5, teklik T3.6, satır işlemleri S3.7, tersinirlik T3.8, bağımlı satırlar S3.9, çarpım T3.10, S3.11, blok Ö3.12, Laplace T3.13, ek matris T3.14, Cramer T3.15, Vandermonde T3.16, interpolasyon S3.17, işaretli alan Ö3.18, alan çarpanı S3.19) |
| b04-vektor-uzaylari | 66,4 | 10 | 3 | 16 | 17 | 7 | 19 | 8+ | ✅ 30 Aralık (Grassmann 1844/1862, Möbius, Kummer, Rigveda sözlüğü 1873–75, Peano 1888 IX. bölüm, Moore 1995, Hamming 1947 hafta sonu ve BSTJ 1950; Gauss'un yanıtı "anlatılır"; teklik T4.2, ilk kurallar T4.3, Z_n Ö4.5, altuzay ölçütü T4.6, sıfır uzayı T4.7, kesişim T4.8, birleşim T4.9, germe T4.10, satır uzayı T4.11, salınım T4.12, toplam Ö4.13, direkt toplam T4.14, simetrik+ters simetrik T4.15, çoklu direkt toplam Ö4.16, Hamming T4.17) |
| b05-taban-boyut | 67,6 | 10 | 3 | 20 | 16 | 5 | 19 | 6+ | ✅ 30 Aralık (Steinitz 1913, Frobenius 1878–79, Lévy ve Hamel 1905, Zorn 1935–Tukey, Blass 1984; Grassmann 1862 "tarihçilere göre"; bağımlılığın denk biçimleri T5.1, koordinat tekliği T5.5, geren kümeden taban T5.6, Steinitz T5.7, boyut S5.8, kurallar S5.9, altuzay boyutu T5.10, tümleyen S5.11, Grassmann formülü T5.12, sütun bağıntıları L5.14, satır rankı = sütun rankı T5.15, minörler T5.16, taban varlığı (Zorn) T5.17, ln p bağımsız Ö5.18, dim_Q R sayılamaz T5.19, Hamel T5.20) |
| b06-dogrusal-donusumler | 69,1 | 9 | 3 | 21 | 16 | 5 | 19 | 7 | ✅ 30 Aralık (Peano 1888, Sylvester 1884 sıfırlık yasası, Möbius 1827, Roberts 1965, Fredholm 1903, Eilenberg–Mac Lane 1945; tabandaki değerler T6.1, çekirdek Ö6.2, rank–sıfırlık T6.3, S6.4–6.5, Sylvester Ö6.6, izomorfizm T6.8, matris temsili T6.9–6.11, taban değişimi T6.12, rank normal biçimi S6.13, dual taban T6.14, çift dual T6.15, sıfırlayıcı T6.16, dual dönüşüm T6.17, bölüm uzayı T6.19–6.20, Fredholm T6.21) |
| b07-ozdegerler | 68,9 | 9 | 3 | 16 | 15 | 5 | 18 | 8+ | ✅ 30 Aralık (Euler 1765, Lagrange 1766/1774–81, Laplace, Cauchy 1829, Sylvester 1883 "gizli kökler" epigrafı, Hilbert 1904, de Moivre 1718–Binet 1843, Gauss 1799–Ostrowski 1920, von Mises 1929; özdeğer ölçütü T7.1, katsayılar T7.3, benzerlik T7.4, cebirin temel teoremi T7.6, iz–determinant T7.8, Cauchy Ö7.10, köşegenleştirme T7.11, bağımsızlık T7.12, geometrik ≤ cebirsel T7.14, tam ölçüt T7.15, baskın özdeğer T7.16, AB/BA T7.17) |
| b08-jordan | 67,4 | 9 | 3 | 18 | 16 | 5 | 18 | 6+ | ✅ 30 Aralık (Cayley 1858 "formal proof" alıntısı, Hamilton 1853, Frobenius 1878, Weierstrass 1868, Jordan 1870, Jordan–Kronecker 1874 (Brechenmacher 2007); bölme L8.1, işlemci polinomları Ö8.2, en küçük polinom T8.3, özdeğerler ve en küçük polinom T8.4, üçgenleştirme T8.5, Cayley–Hamilton T8.6, S8.7, asal ayrışım T8.8, genelleştirilmiş özuzaylar T8.9, en küçük polinomla köşegenleşme T8.10, zincir tabanı T8.11, Jordan varlık T8.12, teklik T8.13, benzerlik ölçütü S8.14, Jordan bloğunun polinomları Ö8.15, matris üsteli T8.16, doğrusal sistemler T8.17) |
| b09-ic-carpim | 66,3 | 10 | 3 | 21 | 17 | 6 | 18 | 8+ | ✅ 30 Aralık (Gram 1883 ve 1916 bisiklet kazası, Laplace 1816, Schmidt 1907, Parseval 1799, Bessel 1828, Legendre 1785, von Neumann 1929, Jordan–von Neumann 1935; Cauchy–Schwarz T9.4, paralelkenar/polarizasyon T9.6, Gram–Schmidt T9.8, S9.9, QR T9.10, dikgen ayrışım T9.12, izdüşüm T9.13, Bessel T9.14, normal denklemler T9.15, S9.16, Ö9.17, Riesz T9.18, ek işlemci T9.19, ekin matrisi T9.20, dört altuzay T9.21) |
| b10-dikgen-donusumler | 69,9 | 8 | 3 | 19 | 16 | 6 | 19 | 7+ | ✅ 30 Aralık (Euler 9 Ekim 1775/Novi Comm. 20, Collins "fourth gimbal for Christmas" (105:00:30), Rodrigues 1840, Cayley 1846, Givens 1958, Shoemake 1985; Shechtman defteri "anlatılır"; izometri ölçütleri T10.1, S10.2, Ö10.3, dikgen grup T10.4, O(2) T10.5, iki ayna T10.6, L10.7, Euler T10.8, iz formülü S10.9, kristalografik kısıt T10.10, vektörel çarpım matrisi L10.11, Rodrigues T10.12, eksen-açı S10.13, Cayley T10.14, Ö10.15, Cartan–Dieudonné T10.16, R^n izometrileri T10.17, birimsel özdeğerler T10.18, kanonik biçim (yalnız ifade, kanıt Bölüm 11) T10.19, kuaterniyon T10.20) |
| b11-spektral-teorem | 68,9 | 7 | 3 | 19 | 17 | 5 | 18 | 7+ | ✅ 30 Aralık (Cauchy 1829, Jacobi 1846, Sylvester 1852, Hilbert'in spektrumu (sözü "anlatılır"), Cholesky–Benoît 1924, Kac 1966, Gordon–Webb–Wolpert 1992; öz-eşlenik T11.1, L11.2–11.3, spektral teorem T11.4, birimsel Schur T11.5, L11.6, normal matrisler T11.7, gerçel normal (T10.19'un kanıtı) T11.8, spektral ayrışım T11.9, pozitif karekök T11.10, asal eksenler T11.11, Sylvester eylemsizlik T11.12, pozitif belirlilik ve Cholesky T11.13, Rayleigh Ö11.14, Courant–Fischer T11.15, Weyl S11.16, serpişme S11.17, eşzamanlı köşegenleştirme T11.18) |
| b12-svd | | | | | | | | | ⏳ |
| b13-markov-pagerank | | | | | | | | | ⏳ |
| b14-sayisal-lineer-cebir | | | | | | | | | ⏳ |
| b15-tensorler | | | | | | | | | ⏳ |

## Kalan iş
b01–b15, ekler ve kaynakça, bütün kitabın derlenmesi ve denetimi, yayım.
