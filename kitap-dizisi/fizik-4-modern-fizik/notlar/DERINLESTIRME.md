# F4 derinleştirme planı (22 Aralık 2026)

**Neden:** 22 Aralık'ta yayımlanan ilk sürüm (242 s.) F3'ün düzeyinin altında kaldı. Bölüm başına ortalama 37 KB (F3: 70 KB),
toplam 56 çözümlü örnek (F3: 111), 26 şekil (F3: 47), 115 kanıt (F3: 173). b03 ve b04'te hiç şekil, b14'te hiç çözümlü örnek yok;
YAZAR-YONERGESI'nin "en az 4 örnek, 2–4 şekil, 12+ sayfa" koşulu çoğu bölümde çiğnendi; web doğrulaması yalnızca bir kez yapıldı.
Kullanıcı (22 Aralık): "Günde tek kitap yapmanın nedeni çıkartabildiğin en kaliteli iş olmasını istemem. ... Kaliteyi düşürdüysen
kalite düşmüş kitapları tekrar ele al."

**Hedef:** Her bölüm `araclar/olc.py` çıtasını geçecek (≥55 KB, ≥6 örnek, ≥2 şekil (hedef 3), ≥6 kanıt, ≥12 alıştırma, ≥4 kutu)
ve test derlemesinde **en az 18 sayfa** olacak. Kitap toplamı F3 düzeyinde (≈350+ s.) çıkmalı. Mevcut metin doğrudur; silinmez,
genişletilir. Her bölümde belirsiz tarih/sayı/anekdotlar web aramasıyla doğrulanır ve `notlar/bNN.md` sonuna
`## Doğrulananlar` başlığıyla (iddia — kaynak URL) yazılır (bölüm başına en az 4).

**Yöntem:** Bölüm bölüm ilerle: (1) `python3 araclar/olc.py fizik-4-modern-fizik` ile eksikleri gör; (2) aşağıdaki ekleri yaz;
(3) test derlemesi, sayfa sayısı, şekilleri gözle denetle; (4) yanit-bNN.tex ve notlar/bNN.md'yi güncelle; (5) DURUM.md + commit + push.
Bütün bölümler bitince ekleri (kronoloji/kim kimdir/kaynakça betiği: oturum betiği `birlestir.py`'nin benzeri; aynı mantıkla
yeniden üretilebilir), kitabı derle, PDF'yi ve yazıları (sayfa ve kanıt sayıları) güncelleyip main'e yeniden yayımla.

## Bölüm bölüm ekler (öneri; daha iyisi varsa uygulanabilir)
- **b01:** 2 yeni örnek (sapınçlama açısı; GPS saat eşleme/radar zamanı), şekil: tren--yıldırım uzay-zaman diyagramı; Maxwell denklemlerinin değişmezliğinin (alan dönüşümleriyle) kısa kanıtı; Michelson--Morley'in Einstein'a etkisi tartışması (belgelerle; Holton).
- **b02:** Hiperbolik hareket ve sabit ivmeli roket (öz zaman kanıtıyla), Bell'in uzay gemileri paradoksu (1976), Thomas--Wigner dönmesine giriş; şekiller: müon deneyi, garaj--merdiven diyagramı; 2–3 örnek.
- **b03:** Dört-kuvvet, göreli roket denklemi (kanıt), bileşik sistemin kütlesi örnekleri, Compton'ın dört-vektörle türetimi burada değil b06'da kalsın; şekiller: $E$--$p$ hiperbolü, eşik diyagramı, eşdeğerlik ilkesi asansörü; 2 örnek.
- **b04:** Maxwell hız dağılımının türetimi (kanıt), ortalama serbest yol kanıtı, Perrin'in yer değiştirme verileri, Rayleigh saçılmasından $N_A$; şekiller: rastgele yürüyüş izleri, Maxwell dağılımı, Millikan düzeneği; 2 örnek.
- **b05:** Planck'ın salınıcı--alan dengesi ($u=8\pi\nu^2U/c^3$) türetimi, ampulün ışık verimi, yıldız renkleri; şekiller: Wien/Planck/RJ karşılaştırması (log ölçek), adyabatik genleşen kovuk; 4 örnek.
- **b06:** Millikan 1916 verisi şekli, Compton düzeneği şekli, ışınım basıncı ve Nichols--Hull (1901), foton roketi, çift oluşumu kinematiği; 3 örnek; ek kanıt: fotonun durgun elektronla soğurulamaması.
- **b07:** Kepler problemi yoluyla hiperbolik yörünge kanıtı, Geiger--Marsden 1913 verisi şekli, tesir kesiti kavramının geniş açıklaması; 3–4 örnek; 2 kanıt.
- **b08:** Normal Zeeman etkisinin türetimi (Larmor), Sommerfeld ince yapı formülünün ifadesi ve sayısal sonucu, Moseley grafiği şekli, He$^+$ düzey şekli; 3–4 örnek; 2 kanıt.
- **b09:** Bragg yasası kanıtı (madde dalgaları), elektronlarla çift yarık (Jönsson 1961, Merli--Missiroli--Pozzi 1974, Tonomura 1989; F3 ile örtüşmeden), şekiller: dalga paketi, Thomson halkaları; 2 örnek.
- **b10:** Süperpozisyon salınımı şekli, Schrödinger'in varyasyon ilkesinden türetimi (tarihsel), zamana bağlı örnekler (kutuda iki durum, düşen paket); 4 örnek; şekil: olasılık akımı.
- **b11:** Sonlu kuyu dalga fonksiyonları şekli, salınıcının klasik ve kuantum olasılık karşılaştırması şekli, Schrödinger'in eşevreli durumları (1926; kanıt: $\op a\ket\alpha=\alpha\ket\alpha$ ve paketin biçimini koruması), WKB bağlı durumları; 3 örnek.
- **b12:** Çift engelli rezonans tünelleme diyodu, Geiger--Nuttall verisi şekli, STM şeması, delta engeli; 2–3 örnek; 2 kanıt (basamakta akım korunumu, WKB'nin sezgisel türetimi daha ayrıntılı).
- **b13:** Ardışık Stern--Gerlach ölçümleriyle iki durumlu sistem ve ölçüm postulatlarının somut uygulaması, kuantum Zeno etkisi (kanıt: kısa zaman $t^2$), Bell deney şeması; 3–4 örnek.
- **b14:** **En az 6 örnek** (hidrojen beklenen değerleri, Zeeman yarılması, X ışını K kenarı, Li/Na iyonlaşma, helyum temel durumu için varyasyon kestirimi (kanıt), $2s$--$2p$ yozlaşması), orbital biçimleri şekli, iyonlaşma enerjileri grafiği; seçim kuralı $\Delta\ell=\pm1$'in parite kanıtı.
- **b15:** Doz birimleri (Gy, Sv) ve biyolojik etkiler, U-238 bozunma zinciri şekli, alfa/beta/gama giriciliği şekli, nükleer spin ve manyetik moment; 2–3 örnek; Weizsäcker ile $Q_\alpha$ kestirimi.
- **b16:** Frisch--Peierls memorandumu (1940) ve kritik kütle kestirimi (kanıt), dört çarpan formülü, Lawson ölçütünün türetimi, üçlü alfa ve Hoyle durumu (B$^2$FH 1957), pp zinciri şekli, reaktör şeması; 4 örnek.

## İlerleme (24 Aralık 2026'dan beri; zamanlanmış görev, yazar alt ajanı, bölümler sırayla)
Yazar yönergesi: `notlar/DERINLESTIRME-YONERGESI.md`. Derleme betiği yönergede (`/tmp/claude-0/derle.sh`; yoksa yönergedeki komutla yeniden yazılır).

| Bölüm | KB | örnek | şekil | kanıt | alıştırma | kutu | test s. | doğrulama | Durum |
|---|---|---|---|---|---|---|---|---|---|
| b01 | 100,0 | 7 | 4 | 14 | 21 | 9 | 27 | 6+ | ✅ derinleştirildi: tren–yıldırım diyagramı, radar koordinatları ve Bondi k-hesabıyla Lorentz, Sagnac ve GPS (207,4 ns), göreli sapınçlama ve Bradley, Maxwell denklemlerinin alan dönüşümüyle değişmezliği (tam kanıt), 1905 makalesinin yapısı, Michelson–Morley'in Einstein'a etkisi (Holton 1969) |
| b02 | 82,4 | 10 | 6 | 15 | 21 | 8 | 22 | 6+ | ✅ derinleştirildi: müon şekli (Frisch–Smith), garaj–merdiven diyagramı, hiperbolik hareket ve ufuk, Bell'in gemileri ve Born katılığı, Thomas–Wigner dönmesi (iki kanıt) |
| b03 | 94,4 | 14 | 5 | 20 | 24 | 7 | 25 | 7 | ✅ derinleştirildi: hızlılık ve kütle kabuğu (E–p hiperbolü), Bertozzi şekli, dört-ivme ve dört-kuvvet, sistemin kütlesi teoremi, Hasenöhrl'ün 4/3'ü, eşik diyagramı, Higgs ve GZK eşiği, göreli roket (kanıt, şekil), asansör şekli, Chou 2010 saatleri |
| b04 | 86,0 | 10 | 5 | 14 | 23 | 7 | 21 | 4+ | ✅ derinleştirildi: Maxwell dağılımı (kanıt, şekil), ortalama serbest yol (kanıt) ve viskozite, rastgele yürüyüş şekli, Smoluchowski 64/27, Perrin 1909 verisi ve 13 yöntem şekilleri, Rayleigh saçılmasından N_A (kanıt), Millikan düzeneği şekli |
| b05 | 91,5 | 7 | 6 | 16 | 20 | 8 | 24 | 8+ | ✅ derinleştirildi: Planck'ın salınıcı–alan dengesi (tam kanıt), 1899 entropisi ve doğal birimler, Reichsanstalt ve kalan ışınlar, Rubens–Kurlbaum 1901 ve COBE/FIRAS verisiyle şekiller, Wien/Planck/RJ (log), adyabatik kovuk, kesir fonksiyonu, ampul verimi, yıldız renkleri, Sirius B |
| b06 | 74,0 | 11 | 4 | 11 | 20 | 7 | 20 | 6+ | ✅ derinleştirildi: Millikan 1916 verisi (sayısallaştırılmış) ve temas potansiyeli lemması, ışınım basıncı teoremi ve Lebedev/Nichols–Hull, Thomson tesir kesiti ve Eddington sınırı, Compton düzeneği şekli, serbest elektronun fotonu soğuramaması, Breit–Wheeler eşiği ve E-144 |
| b07 | 83,1 | 9 | 4 | 10 | 21 | 6 | 22 | 7 | ✅ derinleştirildi: hidrojen dizileri şekli, Kepler/Binet ile hiperbol kanıtı ve Rutherford gölgesi, Geiger–Marsden 1913 Tablo II verisi, çoklu saçılmanın Rayleigh kuyruğu, tesir kesiti kesimi (ince hedef, sert küre), barn kutusu; 1909 deneyinin yansıma olduğu ve "yirmi kat" ifadesi düzeltildi |
| b08 | 67,0 | 9 | 4 | 10 | 20 | 5 | 19 | 6 | ✅ derinleştirildi: He⁺–H düzey şekli, Moseley grafiği (NIST Kα₁), Sommerfeld elipsleri ve ince yapı formülü (kanıt), Zeeman–Larmor–Lorentz üçlüsü, Dirac ve Lamb kayması kutusu, Bohr'un 1913 sayıları |
| b09 | 92,5 | 11 | 4 | 16 | 21 | 7 | 23 | 8 | ✅ derinleştirildi: faz hızının gözlenemezliği, kırılmayla düzeltilmiş Bragg ve Bethe 1928, Laue–ters örgü–Ewald (kanıtlar), Thomson 1928 halkaları, elektron çift prizması (Merli–Missiroli–Pozzi, Tonomura, Bach 2013), Monte Carlo birikim şekli; tutarsız Davisson–Germer örneği yeniden yazıldı |
| b10 | 76,3 | 7 | 4 | 17 | 22 | 7 | 21 | 5 | ✅ derinleştirildi: Schrödinger'in varyasyon yolu (S=K ln ψ), düşen paketin tam çözümü ve Asenbaum 2020, kutuda iki durum (salınım ve akım şekilleri), tam diriliş teoremi, Rayleigh–Ritz, zıplayan nötronlar (Nesvizhevsky 2002) |
| b11 | 91,2 | 7 | 6 | 20 | 21 | 7 | 23 | 7 | ✅ derinleştirildi: düğüm teoremi, sonlu kuyu şekli ve Dingle 1974, klasik–kuantum olasılık şekli, Schrödinger–Lorentz yazışması ve eşevreli durumlar (3 teorem, Be⁺, Monroe 1996), WKB bağlı durumları ve zıplayan nötron tablosu |
| b12 | 73,3 | 9 | 6 | 10 | 19 | 6 | 19 | 4 | ✅ derinleştirildi: akım korunumu ve R+T=1, karşılıklılık, delta engeli, çift engel ve rezonanslı tünelleme diyodu (Chang–Esaki–Tsu 1974, Sollner 1983), Ai/Bi bağlantılarıyla WKB, IAEA verisiyle Geiger–Nuttall şekli, STM şeması |
| b13 | 73,8 | 7 | 4 | 12 | 22 | 5 | 20 | 6 | ✅ derinleştirildi (tek bölümlük ajan, 24 Aralık öğleden sonra): Dirac gösterimi, ardışık Stern–Gerlach şekli ve Pauli matrisleri, kuantum Zeno (t², hız sınırı, Zeno limiti kanıtları; Itano 1990 verisi şekli), Aspect 1982 şeması ve Hensen 2015, Tsirelson sınırı (kanıt) |
| b14 | 74,3 | 7 | 4 | 15 | 20 | 6 | 19 | 8 | ✅ derinleştirildi (tek bölümlük ajan): orbital biçimleri şekli, parite ve Δℓ=±1 (katı harmoniklerle kanıt), spin–yörünge ve anormal Zeeman, çok elektronlu atomlar ve NIST verisiyle iyonlaşma enerjileri şekli, Hellmann–Feynman ve beklenen değerler, helyum varyasyon kestirimi, K kenarı, 2s iki foton bozunumu |
| b15 | 74,2 | 8 | 3 | 13 | 17 | 9 | 20 | 7 | ✅ derinleştirildi (tek bölümlük ajan): U-238 zinciri şekli (NNDC) ve dört aile (kanıt), Bohr durdurma formülü ve Bragg tepesi, giricilik şekli ve üstel zayıflama, Gy/Sv ve öldürücü doz, bedendeki K-40, radyum kızları, Weizsäcker ile Q_α, nükleer spin, Larmor/NMR ve MR (Lauterbur/Mansfield) |
| b16 | 69,1 | 6 | 4 | 9 | 18 | 8 | 18 | 8 | ✅ derinleştirildi (tek bölümlük ajan): Frisch–Peierls memorandumu (hikâye), dört çarpan formülü (kanıt) ve doğal uranyum, çıplak kürenin kritik yarıçapı (tek grup difüzyon, CP-1 örneği), PWR şeması ve pp zinciri şekli, Lawson ölçütü (türetim), Saha lemması ve üçlü alfa hızı, Hoyle durumu ve B²FH |
