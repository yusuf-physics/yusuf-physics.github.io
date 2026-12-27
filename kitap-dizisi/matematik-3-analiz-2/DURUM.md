# M3 yazım durumu (oturum notu)

Kitap: **Analiz II: Akışın Hikâyesi (Çok Değişkenli ve Vektör Analizi)**. Ayrıntılı plan: `notlar/PLAN.md`.
Yazar alt ajanı yönergesi: `notlar/YAZAR-YONERGESI.md` (bir ajana TEK bölüm; aynı anda en çok bir yazar).
Tek bölüm sınaması (kitap-dizisi dizininden): `bash araclar/derle.sh matematik-3-analiz-2 N`.
Bütün kitap: `kitap.tex`'in başındaki komut (kum havuzu yüzünden kitap-dizisi dizininden `\input@path` ile; her geçişten önce
çıktı dizinindeki eski .pdf/.log/.out silinir).

**Durum: ✅ tamam ve yayımlandı (27 Aralık 2026): 397 sayfa (A4, 11 pt).** Başlangıç 25 Aralık 2026 (b01–b08), 27 Aralık'ta b09–b15, ekler ve yayım (zamanlanmış görevler).

| Dosya | Durum |
|---|---|
| notlar/PLAN.md, notlar/YAZAR-YONERGESI.md, kitap.tex, m3-makrolar.tex, test-bolum.tex | bitti (25 Aralık) |
| kapak, onsoz-metni | bitti (önsözdeki hikâye listesi bölümler bitince denetlenecek) |
| b01--b15 | aşağıdaki tabloya bakın |
| ekler (ek-ozet, kronoloji, kim kimdir, yanıtlar), kaynakca | bitti (27 Aralık; `araclar/ekleri_olustur.py` ile notlardan üretildi: 122 özet maddesi, 193 kronoloji satırı, 138 kişi, 190 kaynak + Kısım 0 kaynakları) |

## Bölümler

| Bölüm | KB | örnek | şekil | kanıt | alıştırma | kutu | test s. | doğrulama | durum |
|---|---|---|---|---|---|---|---|---|---|
| b01-vektorler | 82,3 | 10 | 3 | 23 | 17 | 7 | 23 | 8+ | ✅ 25 Aralık (Hamilton, Grassmann, Gibbs–Tait; Cauchy–Schwarz, normlar, işlemci normu T1.13, determinant ve hacim T1.22) |
| b02-topoloji | 75,2 | 13 | 3 | 22 | 16 | 7 | 19 | 7+ | ✅ 25 Aralık (Cantor–Heine, Genocchi–Peano; BW T2.8, Heine–Borel T2.9, süreklilik T2.12, uç değer T2.15, Heine–Cantor T2.17, normların denkliği T2.18, bağlantılılık T2.21–22) |
| b03-kismi-turev | 68,8 | 11 | 3 | 13 | 17 | 6 | 20 | 6+ | ✅ 25 Aralık (Euler–Clairaut, d'Alembert, ∂'nin tarihi, Lindelöf–Schwarz; Tnm 3.1 kısmi, 3.2 yönsel türev; Schwarz–Clairaut T3.4; Clairaut koşulu T3.6; d'Alembert 3.8–3.9; maksimum ilkesi T3.12) |
| b04-turev | 70,6 | 11 | 3 | 15 | 16 | 5 | 19 | 6+ | ✅ 25 Aralık (Stolz 1893, Young 1910, Fréchet, Jacobi 1841, Cauchy 1847 en dik iniş; Tnm 4.1 türev, 4.2 Jacobi; C¹⇒türevli T4.4; zincir kuralı T4.6; gradyan T4.9; Euler T4.10; OD eşitsizliği T4.12, S4.13) |
| b05-ekstremum | 70,7 | 10 | 3 | 13 | 16 | 6 | 20 | 7+ | ✅ 25 Aralık (Ceres, Legendre–Gauss, Hesse–Sylvester, Peano yüzeyi; Hesse Tnm 5.3; Taylor T5.3–5.4; 2×2 T5.7; Sylvester ölçütü T5.8; ikinci türev testi T5.9; en küçük kareler T5.11–5.12; dışbükeylik T5.13) |
| b06-ters-kapali | 69,9 | 9 | 3 | 10 | 15 | 6 | 19 | 8 | ✅ 25 Aralık (Kepler denklemi, Lagrange serisi, Cauchy 1831, Dini, Banach 1922; Banach T6.2; Neumann L6.4, S6.5; ters fonksiyon T6.6; kapalı fonksiyon T6.9; C¹ yüzey Tnm 6.4; seviye kümeleri T6.10) |
| b07-lagrange | 72,5 | 8 | 3 | 11 | 15 | 6 | 19 | 8+ | ✅ 25 Aralık (Dido, Zenodoros, Steiner–Weierstrass, Perron 1913, Karush 1939–Kuhn–Tucker; kısıtlı Fermat L7.1; Lagrange T7.3; AO–GO Ö7.5; spektral teorem T7.7; Sylvester'e ikinci bakış T7.9; çarpanın anlamı T7.10; KKT T7.11–7.12) |
| b08-katli-integral | 75,5 | 14 | 3 | 19 | 14 | 6 | 20 | 8 | ✅ 25 Aralık (Cavalieri, Zu Gengzhi, Liu Hui, Yöntem, Euler 1769, Cauchy 1814, Peano–Jordan, Fubini–Tonelli; katlı integral Tnm 8.2; Riemann ölçütü T8.3; sürekli⇒integrallenebilir T8.4; Lebesgue T8.10; Jordan içeriği T8.12; Fubini T8.16; I/II tipi T8.18; Cavalieri T8.19) |
| b09-degisken-degistirme | 70,9 | 6 | 4 | 14 | 16 | 6 | 19 | 8+ | ✅ 27 Aralık (Euler 1769, Lagrange 1773, Jacobi 1841, Laplace 1774, Poisson–Sturm kutupsal hile, Kelvin anekdotu (Thompson 1910, II, s. 1139), Principia 70–71; |det A| temel matrislerle, küçük küpler lemması, değişken değiştirme teoremi, kutupsal/silindirik/küresel, Gauss integrali, V_n, kabuk teoremi) |
| b10-parametreli-integral | 67,3 | 10 | 3 | 12 | 17 | 6 | 20 | 5+ | ✅ 27 Aralık (Feynman–Bader–Woods 1926, Leibniz–Bernoulli (anlatılır), Jacobi 1833, Binet'nin Beta adı; süreklilik, Leibniz kuralı, hareketli sınırlar, M-ölçütü, Dirichlet ve Borwein integralleri, Gauss ailesi, Beta–Gamma) |
| b11-egri-integralleri | 73,5 | 9 | 3 | 16 | 16 | 6 | 20 | 7+ | ✅ 27 Aralık (Coriolis 1829, Green 1828 potansiyel, Gauss 1840, Lagrange 1777, Gauss'un 1833 bağlantı sayısı notu, Wren 1658; yay uzunluğu, temel teorem, korunumlu ⇔ yoldan bağımsız, açı formu, Poincaré lemması (B3'ün sözü), sarım sayısı, merkezcil kuvvetler) |
| b12-green | 73,6 | 8 | 4 | 10 | 14 | 5 | 19 | 7+ | ✅ 27 Aralık (Green'in hayatı: 51 abone, ~1 yıl okul, 1833 Caius, Thomson 1845, Crelle 1850–54; Cauchy 1846, Riemann 1851, Amsler 1854, Meister 1769, Veblen 1905, Hales; Gauss 1795 doğrulanamadı → 1810 Schumacher dipnotu; I/II tipi bölgelerde Green, delikli bölgeler, ayakkabı bağı, akı biçimi, planimetre, izoperimetrik eşitsizlik) |
| b13-yuzey-integralleri | 71,6 | 8 | 3 | 13 | 16 | 5 | 19 | 9+ | ✅ 27 Aralık (Serret 1868, Schwarz–Genocchi mektupları 1880–81, Peano 1882/1890, Hermite 1883, Gauss 1827, Möbius–Listing 1858, Listing 1861, Möbius 1865; parametreli yüzey, alan ve parametreden bağımsızlık (T9.8), küre/tor/dönel yüzeyler, Schwarz feneri, skaler integral, Möbius şeridi, akı) |
| b14-gauss-stokes | 77,6 | 6 | 3 | 18 | 17 | 6 | 20 | 10+ | ✅ 27 Aralık (Lagrange 1762, Gauss 1813, Ostrogradski 1826–31, Poisson 1828, Kelvin'in 2 Temmuz 1850 mektubu, 1854 Smith Ödülü 8. soru ve Maxwell, Hankel 1861, Maxwell 1871 adları, Helmholtz 1858; div/rot, akı ve dolaşım yoğunluğu, diverjans teoremi, Stokes (Green'e indirgeme), Arşimet, süreklilik, ısı, Maxwell, Green özdeşlikleri, teklik, ortalama değer) |
| b15-formlar | 76,5 | 8 | 3 | 19 | 14 | 5 | 20 | 9+ | ✅ 27 Aralık (Grassmann, Poincaré 1887/1890/1895/1899, Volterra 1889, Cartan 1899, de Rham 1931, Brouwer–Hadamard, Milnor 1978, Spivak 1965; dış cebir, dış türev, d∘d=0, geri çekme, küpler ve zincirler, genel Stokes, Poincaré lemması, de Rham kohomolojisi, Brouwer, tüylü top, Maxwell dF=0) |

## Son denetim (27 Aralık 2026)
Bütün kitap (`kitap.tex`, kitap-dizisi dizininden `\input@path` ile, 3 geçiş): **397 sayfa** (`pdfinfo`, A4); hata yok, tanımsız
gönderim ve `??` yok, 10 pt'den büyük taşan kutu yok. Şekilli sayfalar (206, 272, 288, 335. sayfalar) görüntüye çevrilip denetlendi.
`araclar/olc.py` çıktısı:
```

== matematik-3-analiz-2: 15 bölüm; ortalama KB 73.1, kanıt 228, örnek 141, şekil 47, alıştırma 236
  b01-vektorler.tex                   82.3 KB  kanıt 23  örnek 10  şekil  3  alıştırma 17  kutu  7  tamam
  b02-topoloji.tex                    75.2 KB  kanıt 22  örnek 13  şekil  3  alıştırma 16  kutu  7  tamam
  b03-kismi-turev.tex                 68.8 KB  kanıt 13  örnek 11  şekil  3  alıştırma 17  kutu  6  tamam
  b04-turev.tex                       70.6 KB  kanıt 15  örnek 11  şekil  3  alıştırma 16  kutu  5  tamam
  b05-ekstremum.tex                   70.7 KB  kanıt 13  örnek 10  şekil  3  alıştırma 16  kutu  6  tamam
  b06-ters-kapali.tex                 69.9 KB  kanıt 10  örnek  9  şekil  3  alıştırma 15  kutu  6  tamam
  b07-lagrange.tex                    72.5 KB  kanıt 11  örnek  8  şekil  3  alıştırma 15  kutu  6  tamam
  b08-katli-integral.tex              75.5 KB  kanıt 19  örnek 14  şekil  3  alıştırma 14  kutu  6  tamam
  b09-degisken-degistirme.tex         70.9 KB  kanıt 14  örnek  6  şekil  4  alıştırma 16  kutu  6  tamam
  b10-parametreli-integral.tex        67.3 KB  kanıt 12  örnek 10  şekil  3  alıştırma 17  kutu  6  tamam
  b11-egri-integralleri.tex           73.5 KB  kanıt 16  örnek  9  şekil  3  alıştırma 16  kutu  6  tamam
  b12-green.tex                       73.6 KB  kanıt 10  örnek  8  şekil  4  alıştırma 14  kutu  5  tamam
  b13-yuzey-integralleri.tex          71.6 KB  kanıt 13  örnek  8  şekil  3  alıştırma 16  kutu  5  tamam
  b14-gauss-stokes.tex                77.6 KB  kanıt 18  örnek  6  şekil  3  alıştırma 17  kutu  6  tamam
  b15-formlar.tex                     76.5 KB  kanıt 19  örnek  8  şekil  3  alıştırma 14  kutu  5  tamam
```

## Kalan iş
Yok. Kitap yayımlandı: https://yusuf-physics.github.io/posts/analiz-2-akisin-hikayesi/ (PDF: `static/Analiz_2_Akisin_Hikayesi.pdf`).
