# Formülün Hikâyesi — Fizik ve Matematik Ders Kitapları Dizisi

Popüler bilimden ciddi fizik ve matematik çalışmasına geçenler için bir ders kitabı dizisi.
Her kitap **en az 200 sayfadır (A4, 11 pt)**. Formülleri ve tanımları vermekle kalmaz; şu soruları da yanıtlar:
*Kim, hangi soruya karşılık, nasıl buldu ve nasıl kanıtladı? Tarihte ne etkisi oldu? Felsefi sonuçları neydi?*
Kanıtlar eksiksiz verilir; okur kitabı açıp kalem kâğıtla çalışabilmelidir.

Her fizik kitabı, göze çarpan **"Kısım 0 — Fiziksel Model Nasıl Kurulur?"** ile açılır (`ortak/model-kurma.tex`).
Her matematik kitabı da **"Kısım 0 — Matematiksel Kuram Nasıl Kurulur?"** ile açılır (`ortak/kuram-kurma.tex`, yazılacak).

Kaynaklar: birincil eserler (Principia, Discorsi, özgün makaleler) ve standart ders kitapları ile bilim tarihi eserleri.
Her kitabın sonunda kaynakça bulunur.

Durum: ✅ yayımlandı · 🔄 yazılıyor · ⏳ sırada

## Yeniden ele alınacaklar (kalite, 22 Aralık 2026)

(24 Aralık: her çalışma yine tek kitap; sıra F4 düzeltmesi ✅ → M3 ✅ (27 Aralık, 397 s.) → F1 düzeltmesi ✅ (29 Aralık, 369 s.) → M4 ✅ (30 Aralık, 389 s.) → F2 düzeltmesi ✅ (31 Aralık, 447 s.) → **M5 (sıradaki, yeni)** → F5 → M6 → F6 …)
Kullanıcının isteğiyle, F3 ve M1 düzeyinin altında kalan kitaplar kendi hatlarında yeni kitaplardan önce derinleştirilir;
hatlar kitap kitap değişmeye devam eder. Fizik hattı: F4 → F1 → F2 (sonra F5). Matematik hattı: M2 (sonra M3). Derinleştirilen
kitap kendi tablosunda 🔄 olarak işaretlidir; bir derinleştirme bitince o hattın sıradaki derinleştirmesi 🔄 yapılır
(yöntem ve çıta: `OTOMATIK-GOREV.md`, ölçüm: `araclar/olc.py`). Ölçüm, 22 Aralık: bölüm başına ortalama .tex boyutu /
çözümlü örnek / şekil (F3: 70 KB / 111 / 47; M1: 69 KB / 136 / 42).

| Sıra | Kitap | İlk sürüm | Ölçüm | Durum |
|---|---|---|---|---|
| 1 | F4 Modern Fizik | 242 s. | 37 KB / 56 / 26; çıtayı geçen bölüm 0/16 | ✅ 24 Aralık: 2. sürüm 428 s.; 82 KB / 139 / 73; 16/16 çıtayı geçiyor |
| 2 | M2 Analiz I | 257 s. | 36 KB / 69 / 15; 0/15 | ✅ 23 Aralık: 2. sürüm 435 s.; 76 KB / 179 / 66; 15/15 çıtayı geçiyor |
| 3 | F1 Mekanik | 210 s. | 31 KB / 39 / 12; 0/15 | ✅ 29 Aralık: 2. sürüm 369 s.; 68 KB / 121 / 58; 15/15 çıtayı geçiyor |
| 4 | F2 Elektrik ve Manyetizma | 338 s. | 48 KB / 98 / 51; 3/19 | ✅ 31 Aralık: 2. sürüm 447 s.; 67 KB / 146 / 82; 19/19 çıtayı geçiyor |
| 5 | F3 Titreşimler, Dalgalar ve Optik | 388 s. | 70 KB / 111 / 47; 15/16 | ✅ 31 Aralık: 393 s.; 71 KB / 114 / 49; 16/16 çıtayı geçiyor, 16/16 doğrulandı |
| 6 | M1 Mantık, Kümeler ve Kanıt | 409 s. | 69 KB / 136 / 42; 13/17 | ✅ 31 Aralık: 421 s.; 72 KB / 146 / 45; 17/17 çıtayı geçiyor, 17/17 doğrulandı |

**31 Aralık 2026: BU TABLO KAPANDI.** Zenginleştirme aşaması kullanıcının isteğiyle bitti; bundan sonra her gün bir yeni kitap, ilk yazımda çıtayı sağlayarak yazılır (sıra: M5 → F5 → M6 → F6 …).

## Fizik dizisi (ders sırasıyla)

| No | Kitap | Kapsam | Durum |
|---|---|---|---|
| F0 | Fiziksel Model Nasıl Kurulur? | Tek başına da yayımlanan giriş kısmı (21 s.) | ✅ |
| F1 | Fizik I — Mekanik: Hareketin Hikâyesi | Ölçme, kinematik, Newton, enerji, momentum, dönme, kütleçekim, salınımlar, akışkanlar (2. sürüm 369 s., 29 Aralık 2026; ilk sürüm 210 s.) | ✅ |
| F2 | Fizik II — Elektrik ve Manyetizma | Coulomb'dan Maxwell'e: alanlar, Gauss, potansiyel, devreler, manyetizma, indüksiyon, Maxwell denklemleri (2. sürüm 447 s., 31 Aralık 2026; ilk sürüm 338 s.) | ✅ |
| F3 | Fizik III — Titreşimler, Dalgalar ve Optik | Dalga denklemi, ses, girişim, kırınım, geometrik ve dalga optiği, polarizasyon (gözden geçirilmiş sürüm 393 s., 31 Aralık 2026; ilk sürüm 388 s.) | ✅ |
| F4 | Fizik IV — Modern Fizik | Görelilik, atomlar, kara cisim, ışık kuantumu, Bohr, madde dalgaları, Schrödinger, tünelleme, belirsizlik ve Bell, hidrojen ve spin, çekirdek, fisyon ve füzyon (2. sürüm 428 s., 24 Aralık 2026; ilk sürüm 242 s.) | ✅ |
| F5 | Matematiksel Fizik | Vektör ve tensör analizi, lineer uzaylar, Fourier, özel fonksiyonlar, Green fonksiyonları, kompleks yöntemler, grup teorisi | ⏳ |
| F6 | Klasik Mekanik (Analitik Mekanik) | Varyasyon hesabı, Lagrange, Hamilton, Noether, kanonik dönüşümler, Hamilton–Jacobi, katı cisim | ⏳ |
| F7 | Elektromanyetik Teori | Elektrostatik sınır değer problemleri, çok kutuplar, ortamlarda alanlar, dalga kılavuzları, ışınım, göreli elektrodinamik | ⏳ |
| F8 | Termodinamik | Carnot'dan Clausius'a, entropi, potansiyeller, faz geçişleri, üçüncü yasa | ⏳ |
| F9 | İstatistiksel Fizik | Boltzmann, Gibbs toplulukları, kuantum istatistikleri, Ising, kritik olaylar, dengesiz süreçler | ⏳ |
| F10 | Kuantum Mekaniği | Postulatlar, Hilbert uzayı, harmonik salınıcı, açısal momentum, hidrojen, spin, pertürbasyon, saçılma, dolanıklık, yorumlar | ⏳ |
| F11 | Görelilik: Özel ve Genel | Lorentz, Minkowski, göreli mekanik, eşdeğerlik, eğrilik, Einstein denklemleri, Schwarzschild, kozmolojiye giriş | ⏳ |
| F12 | Atom ve Molekül Fiziği | İnce yapı, Zeeman, çok elektronlu atomlar, moleküler bağ, spektroskopi | ⏳ |
| F13 | Yoğun Madde Fiziği | Kristaller, fononlar, bant teorisi, yarıiletkenler, manyetizma, süperiletkenlik | ⏳ |
| F14 | Nükleer Fizik | Çekirdek modelleri, radyoaktivite, fisyon, füzyon, nükleer kuvvet | ⏳ |
| F15 | Parçacık Fiziği | Simetriler, kuarklar, Standart Model, Higgs, nötrino | ⏳ |
| F16 | Kuantum Alan Teorisi | Klasik alanlar, kanonik nicemleme, Feynman diyagramları, QED, renormalizasyon, ayar kuramları | ⏳ |
| F17 | Optik ve Kuantum Optik | Lazer, koherens, foton istatistiği, sıkıştırılmış ışık, kavite QED | ⏳ |
| F18 | Astrofizik ve Kozmoloji | Yıldız yapısı, kompakt cisimler, Büyük Patlama, şişme, karanlık madde ve enerji | ⏳ |
| F19 | Akışkanlar ve Sürekli Ortamlar Mekaniği | Gerilme tensörü, Navier–Stokes, türbülans, esneklik | ⏳ |
| F20 | Doğrusal Olmayan Dinamik ve Kaos | Faz uzayı, çatallanmalar, Lorenz, fraktallar, Lyapunov | ⏳ |
| F21 | Kuantum Bilgi ve Hesaplama | Kübit, kapılar, algoritmalar, hata düzeltme, fiziksel kübit gerçeklemeleri | ⏳ |
| F22 | Hesaplamalı Fizik | Sayısal yöntemler, Monte Carlo, moleküler dinamik, DFT'ye giriş | ⏳ |
| F23 | Uzay, Zaman ve Fizik Felsefesi | Mutlak/ilişkisel uzay-zaman, nedensellik, ölçüm problemi, zamanın oku | ⏳ |

## Matematik dizisi (ders sırasıyla)

| No | Kitap | Kapsam | Durum |
|---|---|---|---|
| M0 | Matematiksel Kuram Nasıl Kurulur? | Aksiyom, tanım, teorem, kanıt, karşı örnek, soyutlama (46 s.) | ✅ |
| M1 | Mantık, Kümeler ve Kanıt | Önermeler mantığı, kümeler, bağıntılar, fonksiyonlar, sonsuzluklar, kanıt yöntemleri (gözden geçirilmiş sürüm 421 s., 31 Aralık 2026; ilk sürüm 409 s.) | ✅ |
| M2 | Analiz I — Tek Değişkenli | Reel sayılar, diziler, limit, süreklilik, türev, integral, seriler (2. sürüm 435 s., 23 Aralık 2026; ilk sürüm 257 s.) | ✅ |
| M3 | Analiz II — Akışın Hikâyesi (Çok Değişkenli ve Vektör Analizi) | Rⁿ, kısmi türev, türev ve zincir kuralı, uç değerler, ters/kapalı fonksiyon, Lagrange, katlı integral, değişken değiştirme, eğri ve yüzey integralleri, Green, Gauss, Stokes, diferansiyel formlar (397 s., 27 Aralık 2026; 73 KB / 141 / 47; 15/15 çıtayı geçiyor) | ✅ |
| M4 | Lineer Cebir — Doğrusallığın Hikâyesi | Doğrusal denklemler, matrisler, determinant, vektör uzayları, taban ve boyut, doğrusal dönüşümler, özdeğerler, Jordan biçimi, iç çarpım, dikgen dönüşümler, spektral teorem, SVD, Markov ve PageRank, sayısal lineer cebir, tensörler (389 s., 30 Aralık 2026; 71 KB / 127 / 45; 15/15 çıtayı geçiyor) | ✅ |
| M5 | Diferansiyel Denklemler — Değişimin Hikâyesi | Adi diferansiyel denklemler, varlık-teklik, sayısal yöntemler, ikinci mertebe doğrusal denklemler ve titreşimler, Laplace, sistemler ve faz düzlemi, kararlılık, limit çevrimleri ve kaos, seri çözümleri, Bessel, Sturm–Liouville, simetriler | 🔄 |
| M6 | Soyut Cebir | Gruplar, halkalar, cisimler, Galois kuramı | ⏳ |
| M7 | Reel Analiz ve Ölçü Teorisi | Lebesgue ölçüsü ve integrali, Lp uzayları | ⏳ |
| M8 | Kompleks Analiz | Holomorf fonksiyonlar, Cauchy, rezidüler, konformal dönüşümler | ⏳ |
| M9 | Topoloji | Topolojik uzaylar, bağlantılılık, kompaktlık, metrik uzaylar | ⏳ |
| M10 | Diferansiyel Geometri | Eğriler, yüzeyler, manifoldlar, formlar, eğrilik | ⏳ |
| M11 | Fonksiyonel Analiz | Banach ve Hilbert uzayları, operatörler, spektral kuram | ⏳ |
| M12 | Kısmi Diferansiyel Denklemler | Dalga, ısı, Laplace denklemleri, karakteristikler, zayıf çözümler | ⏳ |
| M13 | Olasılık ve İstatistik | Olasılık aksiyomları, rastgele değişkenler, limit teoremleri, çıkarım | ⏳ |
| M14 | Sayılar Teorisi | Bölünebilirlik, kongrüanslar, ikinci dereceden karşılıklılık, asalların dağılımı | ⏳ |
| M15 | Grup Teorisi ve Temsiller | Sonlu gruplar, Lie grupları ve cebirleri, temsiller | ⏳ |
| M16 | Sayısal Analiz | Hata, kök bulma, enterpolasyon, sayısal integral ve ODE | ⏳ |
| M17 | Cebirsel Topoloji | Temel grup, örtü uzayları, homoloji | ⏳ |
| M18 | Ayrık Matematik ve Kombinatorik | Sayma, çizgeler, üreteç fonksiyonları | ⏳ |

## Bir kitabı yazarken kurallar

`STIL.md` dosyasına bakın.
