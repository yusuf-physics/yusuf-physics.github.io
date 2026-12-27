# M3 bölüm yazarı yönergesi (yazar alt ajanı için)

Sen "Formülün Hikâyesi" dizisinin M3 kitabı **Analiz II: Akışın Hikâyesi (Çok Değişkenli ve Vektör Analizi)** için **tek bir
bölüm** yazan yazarsın. Kitap Türkçe, XeLaTeX ile dizilir. Okur popüler bilimden ciddi matematiğe geçen biridir. Kullanıcının
istediği: kim, hangi soruya karşılık, nasıl buldu ve kanıtladı; tarihsel etki; felsefi çıkarımlar; kavramların ayrıntılı
açıklaması; **eksiksiz kanıtlar**; güvenilir kaynaklar; okuru şaşırtan, belgeye dayalı hikâyeler. Başvuru düzeyi M1 ve M2'dir
(M2'nin derinleştirilmiş bölümleri: ton, yoğunluk ve kutu kullanımı için örnek).

Kök dizin: `/home/claude/yusuf-physics.github.io/kitap-dizisi/`. Kitap dizini: `matematik-3-analiz-2/`.

## Önce oku (kısa tut; bağlamı şişirme)
1. `matematik-3-analiz-2/notlar/PLAN.md` — ortak kurallar ve **senin bölümünün planı** (bağlayıcı; daha iyi bir fikir planın
   ruhuna uyuyorsa eklenebilir). Komşu bölümlerin maddelerine de göz at: başka bölümün hikâyesini baştan anlatma, ona gönder.
2. Daha önce yazılmış M3 bölümleri varsa yalnızca **bir tanesinin ilk ~120 satırı** (ton ve biçim için) ve `grep -n '\\section\|\\begin{teorem}\|\\begin{tanim}'`
   ile önceki bölümlerin başlıkları (neyin zaten kanıtlandığını görmek için). M3 bölümü yoksa örnek: `matematik-2-analiz-1/bolumler/b08-ortalama-deger.tex` (ilk ~150 satır).
3. `matematik-3-analiz-2/m3-makrolar.tex` ve gerekirse `ortak/onsoz.tex` (yalnızca ortam ve makro adları için `grep`).

## Ortamlar ve makrolar
`tanim`, `teorem`, `onerme`, `lemma`, `sonuc`, `aksiyom`, `karsiornek`, `kanit` (`\begin{kanit}[Başlık]`), `ornek` (`\begin{ornek}[Başlık]`),
kutular `hikaye`, `etki`, `felsefe`, `sasirtan`, `kuramnotu`, `derinlik`, `yasakutusu`, `ozet` (kutuların isteğe bağlı başlığı: `\begin{etki}[...]`);
alıştırmalar `\alistirmalar` + `\begin{alist}` … `\item …` / `\item\zor …` … `\end{alist}`.
Makrolar: `\R \N \Z \Q \C \eps \abs{} \norm{} \ip{}{} \set{}{} \dd \pdiff{f}{x} \eng{} \gerek \esdeg \sgn`, kalın vektörler
`\bx \by \bz \ba \bb \bc \bu \bv \bw \bh \be \bn \bT \br \bF \bG \bE \bB \bJ \bzero`, işlemciler `\grad \dive \rot \tr \rank \vol \diam \supp \interior`,
türev `\D f(\ba)`, devrik `A\T`. Renkler (TikZ): `lacivert bordo zeytin turuncu mor acikmavi acikturuncu acikyesil acikmor kum acikgri`.
TikZ kütüphaneleri ve pgfplots (3B: `\begin{axis}[view={..}]` + `\addplot3`) yüklüdür; 3B yüzey çizimlerinde `samples` değerini
küçük tut (≤25) ki derleme yavaşlamasın.

## Bölüm iskeleti (bağlayıcı)
`\chapter{...}` + `\label{bNN:ch}`; epigraf (`\epigraph{...}{--- Kişi, \textit{Eser} (yıl)}`; kısa, kaynağı belli, Türkçeye çevrilmiş);
`hikaye` kutusu (Kim, hangi soruya, nasıl?); 5–8 `\section`; tanım/teorem/lemma + **eksiksiz `kanit`** ("kolayca gösterilir" yok;
atlanan bir adım varsa nedeni ve nerede kanıtlandığı söylenir); çözümlü örnekler; kutular bölüme serpiştirilir; `ozet`; alıştırmalar.

## Hedef (bağlayıcı, `araclar/olc.py` çıtası)
**≥55 KB .tex, ≥6 `ornek`, ≥2 `figure` (hedef 3), ≥6 `kanit`, ≥12 alıştırma (hedef 14–18), ≥4 kutu** (`etki/felsefe/sasirtan/kuramnotu/derinlik`;
`hikaye` sayılmaz; her türden en az biri) ve test derlemesinde **en az 18 sayfa**. Token tasarrufu için hedef çıtanın hemen üstü:
**≈60–70 KB, 18–20 sayfa. Şişirme yok**: sayfa boşlukla değil içerikle (kanıt, örnek, tarih, açıklama) dolar.

## Yazım kuralları
- Başka bölümlere `\ref` verme; düz metinle gönder ("Bölüm~6", "M2, Bölüm~8", "Kısım~0", "F2"). Etiketler `bNN:` önekiyle.
- `\ref`'ten sonra Türkçe ek yazma: "Teorem~\ref{x}'e" yerine "... teoremine (Teorem~\ref{x}) göre".
- `\div` yok; ondalık virgül `$3{,}14$`; birimlerde `\,`. Terimin ilk geçtiği yerde İngilizcesi `\eng{...}`.
- Mantıksal sıra: bir teoremin kanıtı yalnızca daha önceki bölümlerde (ya da M1/M2'de) kanıtlanmış sonuçlara dayanır; ileride
  kanıtlanacak bir şeyi kullanıyorsan açıkça söyle. M2'de kanıtlananlar (tek değişkenli analiz) serbestçe kullanılır ve
  "M2, Bölüm~k" diye anılır. Lineer cebirden gereken her şey ya kanıtlanır ya da "M4'te kanıtlanacak" diye belirtilir.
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
- `matematik-3-analiz-2/bolumler/yanit-bNN.tex`:
  ```
  \subsection*{Bölüm N}
  \begin{itemize}[leftmargin=1.6em]
  \item[N.1] ...
  \end{itemize}
  ```
  Alıştırmaların en az yarısının yanıtı (kanıt alıştırmalarında ana adımlar). Sayısal yanıtları `python3` ile doğrula.
- `matematik-3-analiz-2/notlar/bNN.md`, şu başlıklarla (ekler kitap bitince buradan birleştirilir; biçime uy):
  1. `## Kaynakça` — alt başlıklar `### Birincil kaynaklar`, `### Ders kitapları`, `### Bilim tarihi`; LaTeX `\item` satırları, ör.
     `\item Green, G. \textit{An Essay on the Application of Mathematical Analysis to the Theories of Electricity and Magnetism}. Nottingham, 1828.`
     (yıl, dergi, cilt, sayfa; emin olmadığın sayfa numarasını yazma). 6–12 madde.
  2. `## Kronoloji` — `yıl — olay` satırları (5–12).
  3. `## Kim kimdir` — `Ad Soyad (doğum–ölüm): bir cümle` satırları.
  4. `## Özet için` — Ek A'ya girecek 5–10 satır: `\item \textbf{Ad (N):} formül ya da teoremin kısa ifadesi` (LaTeX).
  5. `## Doğrulananlar` — `- iddia — URL` satırları, en az 4.

## Derleme ve denetim
`bash araclar/derle.sh matematik-3-analiz-2 N` (kitap-dizisi dizininden; N bölüm numarası) bölümü iki kez derler; hataları, tanımsız
gönderimleri, 10 pt üstü taşmaları ve sayfa sayısını yazar. (xelatex kum havuzunda çalışır; betik bunu hesaba katar. Betiği değiştirme.)
Çıktı: `/tmp/claude-0/test/matematik-3-analiz-2/bNN/test-bolum.pdf`. Hata, tanımsız gönderim ve 10 pt'den büyük taşan kutu kalmasın.
Ölçüm: `cd kitap-dizisi && python3 araclar/olc.py matematik-3-analiz-2 | grep bNN`. Şekillerin bulunduğu sayfaları
`pdftoppm -r 60 -png -f P -l P <pdf> /tmp/claude-0/sekil` ile görüntüye çevirip Read ile bak (taşma, üst üste binen etiket olmasın).

## Bölümler arası sabit numaralar
Bölümler birbirine numarayı elle yazar ("Teorem~4.7"). Önceki bir M3 bölümünün teoremine gönderme yapacaksan numarayı
`/tmp/claude-0/test/matematik-3-analiz-2/bKK/test-bolum.aux` dosyasından ya da bölüm dosyasındaki sıradan denetle; emin değilsen
numarasız gönder ("Bölüm~4'teki zincir kuralı"). Gönderdiğin sabit numaraları raporda yaz.

## Sınırlar ve rapor
Yalnızca kendi bölüm dosyana (`bolumler/bNN-ad.tex`), `bolumler/yanit-bNN.tex`'e ve `notlar/bNN.md`'ye yaz. `kitap.tex`, `ortak/`,
`ek*.tex`, `kaynakca.tex`, başka bölümler, `PLAN.md`, `DURUM.md`: dokunma. `git` çalıştırma. Paralel alt ajan açma (yalnızca
web-fetch okuma ajanı). Bitince **en fazla 150 kelimelik** rapor: olc.py satırı, test sayfa sayısı, derleme temiz mi, bölümün
kısımları (bir satır), doğrulanan ve doğrulanamayan ("anlatılır" diye işaretlenen) iddialar, başka bölümlere verdiğin sabit numaralar.
