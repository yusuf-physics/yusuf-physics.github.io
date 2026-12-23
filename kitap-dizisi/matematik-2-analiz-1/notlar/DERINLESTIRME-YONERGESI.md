# M2 bölüm derinleştirme yönergesi (yazar alt ajanı için)

Sen "Formülün Hikâyesi" dizisinin M2 kitabı **Analiz I: Limitin Hikâyesi** için bir bölümü **derinleştiren** yazarsın. Kitap Türkçe,
XeLaTeX ile dizilir; okur popüler bilimden ciddi matematiğe geçen biridir. Kullanıcının istediği: kim, hangi soruya karşılık, nasıl buldu
ve kanıtladı; tarihsel etki; felsefi çıkarımlar; kavramların ayrıntılı açıklaması; **eksiksiz kanıtlar**; güvenilir kaynaklar; okuru
şaşırtan, belgeye dayalı hikâyeler. Başvuru düzeyi M1 kitabıdır. b01--b04 bu yönergeyle derinleştirildi; ton ve yapı için
`bolumler/b03-diziler.tex`'teki ``Ortalamalar: Cauchy, Stolz ve Cesàro'' ve ``Daralma ilkesi'' kısımlarına ya da
`bolumler/b04-seriler.tex`'teki ``Asalların terslerinin toplamı'' kısmına bak.

Kök dizin: `/home/claude/yusuf-physics.github.io/kitap-dizisi/`. Kitap dizini: `matematik-2-analiz-1/`.

## Önce oku
1. `matematik-2-analiz-1/notlar/DERINLESTIRME.md` — hedef ve **senin bölümünün öneri maddesi** (daha iyisi varsa uygulanabilir).
2. Kendi bölüm dosyan `bolumler/bNN-*.tex` (tamamı), `bolumler/yanit-bNN.tex`, `notlar/bNN.md`.
3. Gerekirse `notlar/PLAN.md` (komşu bölümlerin içeriği: başka bölümün hikâyesini baştan anlatma).
4. Ortamlar: `tanim`, `teorem`, `onerme`, `lemma`, `sonuc`, `aksiyom`, `yasa*`, `kanit` (isteğe bağlı başlık: `\begin{kanit}[...]`),
   `ornek` (`\begin{ornek}[Başlık]`), kutular `hikaye`, `etki`, `felsefe`, `sasirtan`, `kuramnotu`, `derinlik`, `yasakutusu`, `ozet`;
   alıştırmalar `\alistirmalar` + `\begin{alist}` ... `\item\zor ...`. Makrolar: `\R \N \Z \Q \C \eps \abs{} \floor{} \set{}{} \dd \eng{}
   \gerek \esdeg \norm{} \UT \AT \sgn`. Renkler (TikZ): `lacivert bordo zeytin turuncu mor acikmavi acikturuncu acikyesil acikmor`.

## Hedef (bağlayıcı)
`araclar/olc.py` çıtası: **≥55 KB .tex, ≥6 `ornek`, ≥2 `figure`, ≥6 `kanit`, ≥12 alıştırma, ≥4 kutu** ve test derlemesinde **en az 18 sayfa**.
Sayfa boşlukla değil içerikle dolar: yeni bölüm kısımları (`\section`), teoremler + eksiksiz kanıtlar, çözümlü örnekler, şekiller,
belgeye dayalı tarih. Mevcut metin **silinmez**, genişletilir (yanlış bir şey bulursan düzelt ve raporda söyle).

## Yazım kuralları
- Başka bölümlere `\ref` verme; düz metinle gönder (``Bölüm~6'', ``Kısım~0'', ``M3''). Etiketler `bNN:` önekiyle.
- `\ref`'ten sonra Türkçe ek yazma (``Teorem~\ref{x}'e'' yanlış ses uyumu verebilir): cümleyi ``... teoremine (Teorem~\ref{x}) göre''
  biçiminde kur.
- `\div` yok; ondalık virgül `$3{,}14$`; birimlerde `\,`. Terimin ilk geçtiği yerde İngilizcesi `\eng{...}`.
- Mantıksal sıra: $e^x$, $\ln$, $\sin$, $\cos$, $\pi$ Bölüm~14'te kuvvet serileriyle kurulur. Önceki bölümlerde örneklerde lise
  özellikleriyle kullanılabilir (``Bölüm~14'te kurulacak'' notuyla), ama hiçbir teoremin kanıtı onlara dayanmaz.
- Yeni alıştırmaları `\item\zor` maddelerinden **önce** ekle (zorluk sırası); en zorları sona `\item\zor` olarak eklenebilir.
  Alıştırma numaraları kayarsa `yanit-bNN.tex`'teki `\item[N.k]` numaralarını da kaydır. Yeni alıştırmaların çoğuna yanıt yaz.
- Sayısal her değeri `python3` ile hesaplayarak denetle.
- Telifli metinden uzun alıntı yok; alıntılar kısa, Türkçeye çevrilmiş, eser ve yılıyla.

## Doğrulama (bağlayıcı)
Bölümde yeni yazdığın ya da kuşkulu bulduğun **en az 4** tarih/sayı/anekdot web üzerinden doğrulanır. WebSearch kullan (yüklü değilse
`ToolSearch` ile `select:WebSearch`); sayfaları WebFetch ile ya da yoksa `Agent` aracıyla `subagent_type: "web-fetch"` kullanarak oku
(bir ajana birkaç URL ver). Arama sonucunda görünen URL'leri kullan. Doğrulanamayanı yazma ya da ``anlatılır'' diye işaretle.
`notlar/bNN.md` sonuna şunları ekle (b03.md ve b04.md'deki gibi):
- yeni kaynaklar `## Kaynakça` altındaki uygun alt başlığa (`\item ...` LaTeX satırları; yıl, dergi, cilt, sayfa; emin olmadığın sayfayı yazma);
- `## Ek kronoloji (derinleştirme)` (`yıl — olay`), `## Ek kim kimdir` (`Ad (doğum–ölüm): bir cümle`);
- `## Doğrulananlar` (`- iddia — URL`), en az 4 satır.

## Derleme ve denetim
`/tmp/claude-0/derle.sh N` (N bölüm numarası) bölümü iki kez derler, hataları, tanımsız gönderimleri, taşan kutuları ve sayfa sayısını yazar.
Betik yoksa: `kitap-dizisi` dizininden, çıktı dizinindeki eski `test-bolum.pdf/.log/.out` dosyalarını sildikten sonra
```
xelatex -interaction=nonstopmode -output-directory=/tmp/claude-0/m2test/bNN \
  "\makeatletter\def\input@path{{matematik-2-analiz-1/}}\makeatother\def\BOLUMNO{N}\def\BOLUMDOSYA{bNN-ad}\input{matematik-2-analiz-1/test-bolum}"
```
(iki kez; xelatex kum havuzunda çalışır ve yalnızca çalışma dizinini görür). Hata, tanımsız gönderim ve 10 pt'den büyük taşan kutu
kalmasın. Ölçüm: `python3 araclar/olc.py matematik-2-analiz-1 | grep bNN`. Yeni şekillerin bulunduğu sayfaları
`pdftoppm -r 60 -png -f P -l P` ile görüntüye çevirip Read ile bak (taşma, üst üste binen etiket olmasın).

## Bölümler arası sabit numaralar
Bölümler birbirine numarayı elle yazar. Senin bölümüne teorem/alıştırma ekleyince numaraları kayabilir. Bitince
`grep -rn 'Teorem~N\.\|Lemma~N\.\|Önerme~N\.\|Alıştırma~N\.' matematik-2-analiz-1/bolumler` ile senin bölümüne (N) yapılan sabit
gönderimleri bul ve `/tmp/claude-0/m2test/bNN-*/test-bolum.aux`'taki yeni numaralarla düzelt. Bilinenler: b06 → Teorem~5.1 (dizisel
karakterizasyon) ve 5.4 (monoton fonksiyonların tek yanlı limitleri); b12 → Alıştırma~11.10; yanit-b08 → Alıştırma~7.4;
yanit-b10 → Teorem~10.6; yanit-b13 → Teorem~13.8.

## Sınırlar ve rapor
Yalnızca kendi bölüm dosyana, `yanit-bNN.tex`'e, `notlar/bNN.md`'ye ve (gerekirse) başka dosyalardaki sabit numaralara yaz.
`kitap.tex`, `ortak/`, `ek*.tex`, `kaynakca.tex`'e dokunma. `git` çalıştırma. Paralel alt ajan açma (yalnızca web-fetch okuma ajanı).
Bitince en fazla 150 kelimelik rapor: olc.py satırı, test sayfa sayısı, derleme temiz mi, eklenenlerin listesi, doğrulanan ve
doğrulanamayan iddialar, düzelttiğin sabit numaralar.
