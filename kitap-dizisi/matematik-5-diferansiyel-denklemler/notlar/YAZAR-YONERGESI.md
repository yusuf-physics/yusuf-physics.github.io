# M5 bölüm yazarı yönergesi (yazar alt ajanı için)

Sen "Formülün Hikâyesi" dizisinin M5 kitabı **Diferansiyel Denklemler: Değişimin Hikâyesi** için **tek bir
bölüm** yazan yazarsın. Kitap Türkçe, XeLaTeX ile dizilir. Okur popüler bilimden ciddi matematiğe geçen biridir. Kullanıcının
istediği: kim, hangi soruya karşılık, nasıl buldu ve kanıtladı; tarihsel etki; felsefi çıkarımlar; kavramların ayrıntılı
açıklaması; **eksiksiz kanıtlar**; güvenilir kaynaklar; okuru şaşırtan, belgeye dayalı hikâyeler. Başvuru düzeyi M3 ve M4'tür
(M4'ün bölümleri: ton, yoğunluk ve kutu kullanımı için örnek).

Kök dizin: `/home/claude/yusuf-physics.github.io/kitap-dizisi/`. Kitap dizini: `matematik-5-diferansiyel-denklemler/`.

## Önce oku (kısa tut; bağlamı şişirme)
1. `matematik-5-diferansiyel-denklemler/notlar/PLAN.md` — ortak kurallar ve **senin bölümünün planı** (bağlayıcı; daha iyi bir fikir planın
   ruhuna uyuyorsa eklenebilir). Komşu bölümlerin maddelerine de göz at: başka bölümün hikâyesini baştan anlatma, ona gönder.
2. Daha önce yazılmış M5 bölümleri varsa yalnızca **bir tanesinin ilk ~120 satırı** (ton ve biçim için) ve `grep -n '\\section\|\\begin{teorem}\|\\begin{tanim}'`
   ile önceki bölümlerin başlıkları (neyin zaten kanıtlandığını görmek için). M5 bölümü yoksa örnek: `matematik-4-lineer-cebir/bolumler/b07-ozdegerler.tex` (ilk ~120 satır).
3. `matematik-5-diferansiyel-denklemler/m5-makrolar.tex` ve gerekirse `ortak/onsoz.tex` (yalnızca ortam ve makro adları için `grep`).

## Ortamlar ve makrolar
`tanim`, `teorem`, `onerme`, `lemma`, `sonuc`, `aksiyom`, `karsiornek`, `kanit` (`\begin{kanit}[Başlık]`), `ornek` (`\begin{ornek}[Başlık]`),
kutular `hikaye`, `etki`, `felsefe`, `sasirtan`, `kuramnotu`, `derinlik`, `yasakutusu`, `ozet` (kutuların isteğe bağlı başlığı: `\begin{etki}[...]`);
alıştırmalar `\alistirmalar` + `\begin{alist}` … `\item …` / `\item\zor …` … `\end{alist}`.
Makrolar: `\R \N \Z \Q \C \F \eps \abs{} \norm{} \ip{}{} \set{}{} \dd \eng{} \gerek \esdeg \sgn`, `\diff{y}{x}` `\ddiff{y}{x}` `\pdiff{f}{x}`,
Laplace `\Lap{f}` ($\mathcal L\{f\}$) ve `\Lapinv{F}` ($\mathcal L^{-1}\{F\}$), `\Lin(V,W)`, `\Pol_n`, taban `\B`,
kalın vektörler `\bx \by \bz \ba \bb \bc \bd \be \bff \bu \bv \bw \bh \bn \bp \bq \br \bs \bF \bone \bzero \bpi`,
işlemciler `\tr` (iz) `\rank \im \ker \spn \adj \diag \id \det \dim \erf \Ai \Bi \sech \arsinh \arcosh \artanh`, devrik `A\T`, eşlenik devrik `A^*`. Küçük satır içi
matris: `\begin{psmallmatrix}..\end{psmallmatrix}`; büyük: `pmatrix`, `bmatrix`.
Karakteristik polinom uzlaşımı (sistemlerde): $p_A(\lambda)=\det(\lambda I-A)$. Renkler (TikZ): `lacivert bordo zeytin turuncu mor acikmavi acikturuncu acikyesil acikmor kum acikgri`.
TikZ kütüphaneleri ve pgfplots yüklüdür. Eğim alanı: `\addplot3[quiver={u=1,v={f(x,y)},scale arrows=..},samples=15,-,domain=..] (x,y,0);` ya da
TikZ `\foreach` ile kısa doğru parçaları (normalize ederek). Sayısal çözüm eğrileri (Euler, RK4, Lorenz, van der Pol, sarkaç) `python3` ile
hesaplanıp `\addplot coordinates {...}` olarak gömülür (bir şekilde ≤1500 nokta, ondalık nokta). pgfplots'ta `samples` ≤200; 3B'de ≤25.

## Bölüm iskeleti (bağlayıcı)
`\chapter{...}` + `\label{bNN:ch}`; epigraf (`\epigraph{...}{--- Kişi, \textit{Eser} (yıl)}`; kısa, kaynağı belli, Türkçeye çevrilmiş);
`hikaye` kutusu (Kim, hangi soruya, nasıl?); 5–8 `\section`; tanım/teorem/lemma + **eksiksiz `kanit`** ("kolayca gösterilir" yok;
atlanan bir adım varsa nedeni ve nerede kanıtlandığı söylenir); çözümlü örnekler; kutular bölüme serpiştirilir; `ozet`; alıştırmalar.

## Hedef (bağlayıcı, `araclar/olc.py` çıtası)
**≥55 KB .tex, ≥6 `ornek`, ≥2 `figure` (hedef 3), ≥6 `kanit`, ≥12 alıştırma (hedef 14–18), ≥4 kutu** (`etki/felsefe/sasirtan/kuramnotu/derinlik`;
`hikaye` sayılmaz; her türden en az biri) ve test derlemesinde **en az 18 sayfa**. Token tasarrufu için hedef çıtanın hemen üstü:
**≈60–70 KB, 18–20 sayfa. Şişirme yok**: sayfa boşlukla değil içerikle (kanıt, örnek, tarih, açıklama) dolar.

## Yazım kuralları
- Başka bölümlere `\ref` verme; düz metinle gönder ("Bölüm~6", "M3, Bölüm~9", "Kısım~0", "F4"). Etiketler `bNN:` önekiyle.
- `\ref`'ten sonra Türkçe ek yazma: "Teorem~\ref{x}'e" yerine "... teoremine (Teorem~\ref{x}) göre".
- `\div` yok; ondalık virgül `$3{,}14$`; birimlerde `\,`. Terimin ilk geçtiği yerde İngilizcesi `\eng{...}`.
- Mantıksal sıra: bir teoremin kanıtı yalnızca daha önceki M5 bölümlerinde ya da M1–M4'te kanıtlanmış sonuçlara dayanır; ileride
  kanıtlanacak bir şeyi kullanıyorsan açıkça söyle ("Bölüm~4'te kanıtlanacak varlık–teklik teoremine göre"). M1 (kümeler,
  tümevarım, karmaşık sayılar), M2 (tek değişkenli analiz, düzgün yakınsaklık, kuvvet serileri, Weierstrass yaklaşımı), M3
  (çok değişkenli analiz: zincir kuralı, kapalı fonksiyon, Fubini, Green, diverjans) ve M4 (lineer cebir: boyut, özdeğerler,
  Jordan, matris üsteli, iç çarpım, spektral teorem) serbestçe kullanılır ve "M2, Bölüm~k" diye anılır (bölüm numaraları
  PLAN.md'de). Cebirin temel teoremi ifade edilip kullanılabilir (kanıt M8'de). Karmaşık analiz gerektiren şeyler yalnızca
  anılır. Planın "Ortak kurallar"ındaki gösterim bağlayıcıdır.
- Tarih/sayı/atıf: yalnızca emin olduğun bilgiler. Kuşkulu anekdotu "anlatılır / söylenceye göre" diye işaretle ya da yazma.
  Alıntılar kısa, Türkçeye çevrilmiş, eser + yıl ile. Telifli metinden uzun alıntı yok.
- Sayısal her değeri (örnek yanıtları, tablolar, alıştırma yanıtları) `python3` ile hesaplayarak denetle.
- **Dosyayı parça parça yaz:** önce başlık + epigraf + hikâye + ilk `\section` (Write), sonra her `\section`'ı ayrı bir adımda ekle
  (`cat >> dosya <<'EOF'` ya da Edit). Oturum yarıda kesilirse yazılan kısım kalmalı. Her 2–3 section'da bir derle.

## Doğrulama (bağlayıcı)
Bölümdeki tarih/sayı/anekdotlardan **en az 4'ü** web üzerinden doğrulanır; **en çok 6–8 arama** yap. WebSearch kullan (yüklü değilse
`ToolSearch` ile `select:WebSearch`); sayfaları WebFetch ile ya da yoksa `Agent` aracıyla `subagent_type: "web-fetch"` kullanarak oku
(bir ajana birkaç URL ver; yalnızca arama sonucunda görünen URL'leri kullan). Doğrulanamayanı yazma ya da "anlatılır" diye işaretle.

## Yan dosyalar (zorunlu)
- `matematik-5-diferansiyel-denklemler/bolumler/yanit-bNN.tex`:
  ```
  \subsection*{Bölüm N}
  \begin{itemize}[leftmargin=1.6em]
  \item[N.1] ...
  \end{itemize}
  ```
  Alıştırmaların en az yarısının yanıtı (kanıt alıştırmalarında ana adımlar). Sayısal yanıtları `python3` ile doğrula.
- `matematik-5-diferansiyel-denklemler/notlar/bNN.md`, şu başlıklarla (ekler kitap bitince buradan birleştirilir; biçime uy):
  1. `## Kaynakça` — alt başlıklar `### Birincil kaynaklar`, `### Ders kitapları`, `### Bilim tarihi`; LaTeX `\item` satırları, ör.
     `\item Picard, É. Mémoire sur la théorie des équations aux dérivées partielles et la méthode des approximations successives. \textit{Journal de Mathématiques Pures et Appliquées} (4) 6 (1890), 145--210.`
     (yıl, dergi, cilt, sayfa; emin olmadığın sayfa numarasını yazma). 6–12 madde.
  2. `## Kronoloji` — `yıl — olay` satırları (5–12).
  3. `## Kim kimdir` — `Ad Soyad (doğum–ölüm): bir cümle` satırları.
  4. `## Özet için` — Ek A'ya girecek 5–10 satır: `\item \textbf{Ad (N):} formül ya da teoremin kısa ifadesi` (LaTeX).
  5. `## Doğrulananlar` — `- iddia — URL` satırları, en az 4.

## Derleme ve denetim
`bash araclar/derle.sh matematik-5-diferansiyel-denklemler N` (kitap-dizisi dizininden; N bölüm numarası) bölümü iki kez derler; hataları, tanımsız
gönderimleri, 10 pt üstü taşmaları ve sayfa sayısını yazar. (xelatex kum havuzunda çalışır; betik bunu hesaba katar. Betiği değiştirme.)
Çıktı: `/tmp/claude-0/test/matematik-5-diferansiyel-denklemler/bNN/test-bolum.pdf`. Hata, tanımsız gönderim ve 10 pt'den büyük taşan kutu kalmasın.
Ölçüm: `cd kitap-dizisi && python3 araclar/olc.py matematik-5-diferansiyel-denklemler | grep bNN`. Şekillerin bulunduğu sayfaları
`pdftoppm -r 60 -png -f P -l P <pdf> /tmp/claude-0/sekil` ile görüntüye çevirip Read ile bak (taşma, üst üste binen etiket olmasın).

## Bölümler arası sabit numaralar
Bölümler birbirine numarayı elle yazar ("Teorem~4.7"). Önceki bir M5 bölümünün teoremine gönderme yapacaksan numarayı
`/tmp/claude-0/test/matematik-5-diferansiyel-denklemler/bKK/test-bolum.aux` dosyasından ya da bölüm dosyasındaki sıradan denetle; emin değilsen
numarasız gönder ("Bölüm~4'teki Grönwall eşitsizliği"). Gönderdiğin sabit numaraları raporda yaz.

## Sınırlar ve rapor
Yalnızca kendi bölüm dosyana (`bolumler/bNN-ad.tex`), `bolumler/yanit-bNN.tex`'e ve `notlar/bNN.md`'ye yaz. `kitap.tex`, `ortak/`,
`ek*.tex`, `kaynakca.tex`, başka bölümler, `PLAN.md`, `DURUM.md`: dokunma. `git` çalıştırma. Paralel alt ajan açma (yalnızca
web-fetch okuma ajanı). Bitince **en fazla 150 kelimelik** rapor: olc.py satırı, test sayfa sayısı, derleme temiz mi, bölümün
kısımları (bir satır), doğrulanan ve doğrulanamayan ("anlatılır" diye işaretlenen) iddialar, başka bölümlere verdiğin sabit numaralar.
