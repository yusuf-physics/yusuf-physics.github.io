# M0 — Matematiksel Kuram Nasıl Kurulur? (yazım planı)

Dizideki **her matematik kitabını açan Kısım 0**. Metin `kitap-dizisi/ortak/kuram-kurma.tex` (A yarısı) ve
`kitap-dizisi/ortak/kuram-kurma-2.tex` (B yarısı) dosyalarındadır; A'nın sonu `\input{../ortak/kuram-kurma-2}` ile B'yi çağırır.
Tek başına baskı: `kitap-dizisi/m0-kuram-kurma/kuram-kurma-tek.tex` (F0'ın `f0-model-kurma/model-kurma-tek.tex`'i gibi).
Hedef: toplam **en az 22 sayfa** (A ≈ 11–12 s., B ≈ 12–13 s.). F0'ın karşılığıdır: `ortak/model-kurma.tex` örnek alınır
(ton, `buyukmodel` kutularının kullanımı, adım adım yapı, sondaki kontrol listesi, özet, alıştırmalar).

## Ortak kurallar
- Biçim: `ortak/onsoz.tex` ortamları. Matematik kitaplarına özgü ortamlar (önsöze eklendi): `buyukkuram` (göze çarpan mor büyük kutu,
  bu kısmın imzası; F0'daki `buyukmodel`'in karşılığı), `kuramnotu` (Kuram Kurma Notu; sonraki matematik kitaplarında bu kısma geri bağlanır),
  `aksiyom`, `karsiornek`, `sanit` (San = conjecture), ayrıca `tanim`, `teorem`, `onerme`, `lemma`, `sonuc`, `kanit`, `hikaye`, `etki`, `felsefe`,
  `sasirtan`, `derinlik`, `ornek`, `ozet`, `\alistirmalar` + `alist`.
- **Kanıtlar eksiksiz.** Bu kısım "kanıt nedir?" sorusunu öğretir; verilen her teorem satır satır kanıtlanır (Gödel gibi kapsam dışı olanlar için
  kanıt fikri verilir ve neden tam kanıtın verilmediği söylenir).
- Tarih/sayı/atıf: yalnızca emin olunanlar; kuşkulu olanı WebSearch ile doğrula; doğrulanamayan anekdotu "anlatılır / söylenceye göre" diye işaretle
  ya da yazma. Alıntılar kısa, Türkçeye çevrilmiş, eser + yıl ile.
- Gönderimler: sonraki kitaplara düz metinle ("M1", "M6~Galois kuramı", "F0 Kısım~0"). Etiketler `\label{kk:...}`.
- Terimin ilk geçtiği yerde İngilizcesi `\eng{...}` ile. Türkçe, açık, sıcak; okur popüler bilimden geliyor.

## A yarısı — `ortak/kuram-kurma.tex`
Başlangıç:
```
\part{Matematiksel Kuram Nasıl Kurulur?}
\chapter{Matematiksel Kuram Nasıl Kurulur?}
\label{ch:kuram}
\epigraph{...}{...}
\begin{buyukkuram}[Bu bölümü neden en başa koyduk?] ... \end{buyukkuram}
```
1. **Bir matematiksel kuram nedir?** Nesneler, tanımlar, aksiyomlar, teoremler, kanıtlar. Babil (Plimpton 322, YBC 7289'daki √2 yaklaşımı) ve
   Mısır (Rhind papirüsü) tarifleri ile Yunan kanıtının farkı; Thales'e atfedilen ilk kanıtlar (Proklos aktarımı; kuşkulu olduğunu söyle);
   √2'nin irrasyonelliği (eksiksiz kanıt) ve Hippasos söylencesi (söylence diye işaretle). Matematik ile fizik modelinin farkı
   (F0'ın son kısmına gönderme): deney değil kanıt; kesinlik ama "neyin" kesinliği?
2. **Kuram kurma döngüsü: yedi adım.** `buyukkuram` kutusunda bir bakışta: (1) Örneklerle oynamak, (2) doğru tanımı bulmak, (3) san kurmak,
   (4) kanıt aramak, (5) karşı örneklerle sınamak ve tanımları düzeltmek, (6) soyutlamak ve genellemek, (7) aksiyomlaştırmak ve kuramı yerleştirmek.
   Döngünün doğrusal olmadığı; Pólya'nın *How to Solve It* (1945) dört aşaması ile karşılaştırma. Bir TikZ döngü şeması.
3. **Adım 1 ve 3: Örnekten sana.** Gauss'un asal sayı tabloları ve asal sayı teoremi sanı (Encke'ye 1849 mektubunda 1792–93'ü anar; doğrula);
   Goldbach (Euler'e 1742 mektubu); Fermat'nın $2^{2^n}+1$ sanısı ve Euler'in 641 karşı örneği (1732; hesabı tam göster, ayrıca
   $641=5\cdot2^7+1=5^4+2^4$ ile zarif kanıt); örüntünün tuzakları: $n^2+n+41$ (Euler 1772), çemberde bölge sayısı 1, 2, 4, 8, 16, 31
   (Moser problemi; 31'i kombinatorik formülle kanıtla), Pólya sanısı (1919; Haselgrove 1958 çürüttü). San nedir, hangi sanlar kuram doğurur
   (Riemann 1859, Poincaré 1904–Perelman 2002–03). `sasirtan` kutusu.
4. **Adım 2: Tanım sanatı.** İyi tanım ne yapar? 1'in neden asal sayılmadığı (aritmetiğin temel teoreminin tekliği); fonksiyon kavramının evrimi
   (Euler 1748 "analitik ifade" → Dirichlet 1837 keyfi eşleme); süreklilik ve limitin ε–δ tanımına giden yol (Cauchy 1821 *Cours d'analyse*,
   Bolzano 1817, Weierstrass'ın derslerinde 1850–60'lar); bir ε–δ kanıtı (ör. $x^2$'nin $x=3$'te sürekliliği, tam kanıt); tanım değişince teoremin
   değişmesi. `kuramnotu`/`felsefe` kutusu: tanımlar keşif mi, seçim mi?
5. **Adım 4: Kanıt.** Kanıt nedir (biçimsel ve gündelik kanıt; okurun ikna olması). Mantığın temel kuralları kısa bir tabloda (ve, veya, ise,
   niceleyiciler, olumsuzlama kuralları). Yöntemler, her biri eksiksiz bir örnekle: doğrudan kanıt (iki tek sayının toplamı çifttir);
   karşıt-olumlu ($n^2$ çiftse $n$ çifttir); çelişki (asalların sonsuzluğu, Öklid *Elemanlar* IX.20 — Öklid'in kendi kurgusuyla ve yaygın
   yanlış anlatımla birlikte: $p_1\cdots p_n+1$ asal olmak zorunda değildir, ör. $2\cdot3\cdot5\cdot7\cdot11\cdot13+1=30031=59\cdot509$);
   tümevarım ($1+\dots+n$; Gauss okul anekdotu "anlatılır" diye; tümevarımın neden geçerli olduğu: iyi sıralama), güçlü tümevarım
   (her $n\ge2$ asalların çarpımıdır), yapıcı olmayan varlık kanıtı ($a^b$ rasyonel, $a,b$ irrasyonel: $\sqrt2^{\sqrt2}$ hilesi),
   güvercin yuvası ilkesi (bir örnek), köşegen yöntemi (Cantor 1891: $(0,1)$ sayılamaz, tam kanıt; 0,0999…=0,1000… inceliğiyle).
   `etki` kutusu: Cantor'un sonsuzlukları ve tepkiler (Kronecker'e atfedilen sözleri kuşkuyla). Son satır: `\input{../ortak/kuram-kurma-2}`.

## B yarısı — `ortak/kuram-kurma-2.tex` (`\section` ile başlar, `\chapter` yok)
6. **Adım 5: Karşı örnekler ve tanımların evrimi.** Lakatos, *Proofs and Refutations* (1963–64 makaleler, 1976 kitap): Euler'in çokyüzlü formülü
   $V-E+F=2$ (Euler 1750 mektup / 1758 yayın; doğrula), Cauchy'nin 1813 kanıt fikri, karşı örnekler (içi tünelli "resim çerçevesi" çokyüzlüsü,
   tepe noktasında birleşen iki dörtyüzlü; Lhuilier 1813), "canavar avı", lemmanın teoreme katılması. Bağlantılı düzlemsel çizgeler için
   $V-E+F=2$'nin eksiksiz kanıtı (kenar sayısına göre tümevarım) ve dışbükey çokyüzlülere uygulanması; sonuç: yalnızca beş düzgün çokyüzlü
   vardır (tam kanıt). Weierstrass'ın her yerde sürekli, hiçbir yerde türevlenemez fonksiyonu (1872 Berlin Akademisi sunumu, 1875 du Bois-Reymond
   yayını; doğrula) ve Hermite'nin "acınası yara" sözü (1893 Stieltjes'e mektup; doğrula); Dirichlet fonksiyonu. Bir şekil.
7. **Adım 6: Soyutlama ve genelleme.** Üçgenin simetrileri, saat aritmetiği, sayıların toplamı: ortak yapı → grup. Galois (1832), Cayley (1854)
   soyut grup tanımı; grup aksiyomları; tek kez kanıtla, her yerde kullan: birim ve ters elemanın tekliği, sadeleştirme (tam kanıtlar);
   Lagrange teoremi (sonlu grupta altgrubun mertebesi grubun mertebesini böler; yan kümelerle eksiksiz kanıt); sonuç olarak Fermat'nın küçük
   teoremi (tam kanıt, $\mathbb{Z}_p^\times$ ile). Genelleme örneği: Pisagor → kosinüs teoremi → iç çarpım uzayları (Cauchy–Schwarz kanıtıyla).
   `felsefe`: soyutlama neden işe yarar? (Noether ve "kavramsal matematik"; kısa).
8. **Adım 7: Aksiyomatik yöntem.** Öklid'in *Elemanlar*'ı (MÖ ≈300): tanımlar, postulatlar, ortak kavramlar; I.1 önermesi ve gizli varsayım
   (çemberlerin kesişmesi); Pasch (1882). Beşinci postulat: Proklos, Saccheri (1733), Lambert (1766), Gauss, Lobaçevski (1829), Bolyai (1832);
   Beltrami (1868) modeli ve **göreli tutarlılık**; Klein, Poincaré disk modeli (bir TikZ şekli). Hilbert, *Grundlagen der Geometrie* (1899):
   "masalar, sandalyeler, bira bardakları" sözü (Blumenthal aktarımı; aktarım olduğunu belirt). Aksiyom sistemlerinin özellikleri: tutarlılık,
   bağımsızlık, tamlık; model kavramı. Peano (1889) ve Dedekind (1888) aksiyomları; toplamanın tümevarımla tanımı ve $a+b=b+a$'nın eksiksiz kanıtı
   (gereken lemmalarla).
9. **Temellerin krizi.** Frege (*Grundgesetze* 1893/1903), Russell paradoksu (Frege'ye 16 Haziran 1902 mektubu; doğrula) ve Frege'nin eki;
   berber biçimi; ZF (Zermelo 1908, Fraenkel ve Skolem 1922) ve seçim aksiyomu; Banach–Tarski (1924) `sasirtan` kutusunda;
   Hilbert programı ("Wir müssen wissen — wir werden wissen", 1930 Königsberg); Gödel (1931) eksiklik teoremleri: kesin ifade, kanıt fikri
   (Gödel numaralaması, kendine gönderen tümce; yalancı paradoksuyla fark) ve neden burada tam kanıt verilmediği; Gödel (1938) ve Cohen (1963)
   ile süreklilik hipotezinin bağımsızlığı; Turing (1936) kısaca. `felsefe`: Platonculuk, biçimcilik (Hilbert), sezgicilik (Brouwer).
10. **Yapılar ve Bourbaki.** Bourbaki grubunun kuruluşu (1934–35; doğrula), *Éléments de mathématique* (1939'dan itibaren), "ana yapılar"
    (cebirsel, sıralama, topolojik); şakaları ve üyelik başvurusu hikâyesi (yalnızca doğrulanabilen kısmı, gerisi "anlatılır"); eleştiriler;
    kategori kuramı (Eilenberg–Mac Lane 1945) kısa.
11. **Kanıtın bugünü: insan, topluluk, bilgisayar.** Dört renk teoremi (Appel–Haken 1976; Gonthier'in Coq doğrulaması 2005/2008),
    Fermat'nın son teoremi (Wiles 1993 duyuru, açık, Taylor–Wiles ile onarım 1994, yayın 1995), Kepler sanısı (Hales 1998; Flyspeck 2014, yayın 2017),
    biçimsel doğrulama ve Lean (Liquid Tensor Experiment 2021–22) — yalnızca doğrulanan tarihlerle. Wigner (1960) "akıl almaz etkinlik".
12. **Bir kuramın anatomisi: kontrol listesi.** `buyukkuram` kutusunda: yeni bir kuramla karşılaşınca sorulacak sorular (nesneler neler, tanımlar
    neden böyle, aksiyomlar neler, ana teoremler, temel kanıt fikirleri, karşı örnekler, modeller, tutarlılık, hangi problemden doğdu,
    nereye genellenir). Matematiksel kuram ile fiziksel model (F0) karşılaştırma tablosu.
`ozet` (bütün kısım için, A yarısı dahil) ve `\alistirmalar` + `alist`: 14–16 alıştırma (A ve B'nin konularından; zorluk sırasıyla, son 3'ü `\zor`).

## Yan dosyalar
- A yarısı yazarı: `m0-kuram-kurma/notlar-a.md` (kaynakça `\item` satırları; kronoloji `yıl — olay`; kim kimdir `Ad (doğum–ölüm): cümle`).
- B yarısı yazarı: `m0-kuram-kurma/notlar-b.md` (aynı biçim) ve `ortak/kuram-kurma-yanitlar.tex` (`\subsection*{Kısım 0}` +
  `\begin{itemize}[leftmargin=1.6em] \item[0.k] ...`; en az 8 alıştırmanın yanıtı).

## Derleme
`kitap-dizisi/m0-kuram-kurma/` dizininden: `xelatex -interaction=nonstopmode -output-directory=/tmp/claude-0/m0test kuram-kurma-tek.tex` (iki kez).
A yazarı B dosyası henüz yokken derleyebilmek için B dosyası başta boş bir yer tutucu olarak vardır.
