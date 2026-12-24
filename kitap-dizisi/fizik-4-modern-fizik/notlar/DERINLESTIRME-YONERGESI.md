# F4 bölüm derinleştirme yönergesi (yazar alt ajanı için)

Sen "Formülün Hikâyesi" dizisinin F4 kitabı **Fizik IV — Modern Fizik: Kuantumun ve Göreliliğin Hikâyesi** için bir bölümü
**derinleştiren** yazarsın. Kitap Türkçe, XeLaTeX ile dizilir; okur popüler bilimden ciddi fiziğe geçen biridir. Kullanıcının istediği:
kim, hangi soruya karşılık, nasıl buldu ve kanıtladı; tarihsel etki; felsefi çıkarımlar; kavramların ayrıntılı açıklaması;
**eksiksiz kanıtlar/türetimler**; güvenilir kaynaklar; okuru şaşırtan, belgeye dayalı hikâyeler. Başvuru düzeyi F3 kitabıdır
(`fizik-3-dalgalar-optik/bolumler/`, ör. `b05-*.tex`'in ilk 200 satırı ton ve yoğunluk için). Kitabın ilk sürümü doğrudur ama
incedir: bölümler 9–16 sayfa, 30–55 KB. Senin işin bölümü F3 düzeyine çıkarmak.

Kök dizin: `/home/claude/yusuf-physics.github.io/kitap-dizisi/`. Kitap dizini: `fizik-4-modern-fizik/`.

## Önce oku
1. `fizik-4-modern-fizik/notlar/DERINLESTIRME.md` — hedef ve **senin bölümünün öneri maddesi** (daha iyisi varsa uygulanabilir).
2. Kendi bölüm dosyan `bolumler/bNN-*.tex` (tamamı), `bolumler/yanit-bNN.tex`, `notlar/bNN.md`.
3. `notlar/PLAN.md` (komşu bölümlerin içeriği: başka bölümün hikâyesini baştan anlatma; F3'te ve F2'de anlatılanları da yineleme,
   gerekiyorsa ``F3~Bölüm~k'' diye gönder).
4. Ortamlar (`ortak/onsoz.tex`): `tanim`, `teorem`, `onerme`, `lemma`, `sonuc`, `aksiyom`, `yasa*`, `kanit` (isteğe bağlı başlık:
   `\begin{kanit}[...]`), `ornek` (`\begin{ornek}[Başlık]`), kutular `hikaye`, `etki`, `felsefe`, `sasirtan`, `modelnotu`, `derinlik`,
   `yasakutusu`, `ozet`; alıştırmalar `\alistirmalar` + `\begin{alist}` ... `\item\zor ...`. Makrolar: `\birim{}`, `\eng{}`, `\dd`,
   `\diff`, `\pdiff`, `\abs{}`, `\vect`, `\vr \vv \vp \vF \vL`, F4'e özgü olanlar `f4-makrolar.tex`'te (`\ket \bra \braket \ev \op
   \komut \MeV \keV \eV \nuk{Z}{A}{X}`). Renkler (TikZ): `lacivert bordo zeytin turuncu mor acikmavi acikturuncu acikyesil acikmor`.

## Hedef (bağlayıcı)
`araclar/olc.py` çıtası: **≥55 KB .tex, ≥6 `ornek`, ≥2 `figure` (fizikte hedef 3+), ≥6 `kanit`, ≥12 alıştırma, ≥4 kutu** ve test
derlemesinde **en az 18 sayfa** (bu genellikle 60–75 KB demektir). **Token tasarrufu (kullanıcı, 24 Aralık):** hedef çıtanın hemen
üstüdür, ≈60–70 KB ve 18–20 sayfa; şişirme yok. Her alt ajan tek bölüm alır. Sayfa boşlukla değil içerikle dolar: yeni bölüm kısımları
(`\section`), türetimler + eksiksiz kanıtlar (``kolayca gösterilir'' yok), çözümlü örnekler (gerçek sayılarla, birimleriyle),
TikZ/pgfplots şekilleri (gerçek veriyle çizilen grafikler özellikle değerlidir: kaynağını başlıkta belirt), belgeye dayalı tarih.
Mevcut metin **silinmez**, genişletilir (yanlış bir şey bulursan düzelt ve raporda söyle).

## Yazım kuralları
- Başka bölümlere `\ref` verme; düz metinle gönder (``Bölüm~6'', ``Kısım~0'', ``F2~Bölüm~18'', ``F10''). Etiketler `bNN:` önekiyle.
- `\ref`'ten sonra Türkçe ek yazma (``Denklem~\ref{x}'e'' yanlış ses uyumu verebilir): cümleyi ``... bağıntısına (\ref{x}) göre''
  biçiminde kur.
- `\div` yok; ondalık virgül `$3{,}14$`; birimler `\birim{...}` ya da `\,` ile. Terimin ilk geçtiği yerde İngilizcesi `\eng{...}`.
- Yeni alıştırmaları `\item\zor` maddelerinden **önce** ekle (zorluk sırası); en zorları sona `\item\zor` olarak eklenebilir.
  Alıştırma numaraları kayarsa `yanit-bNN.tex`'teki `\item[N.k]` numaralarını da kaydır. Yeni alıştırmaların çoğuna yanıt yaz.
- Sayısal her değeri `python3` ile hesaplayarak denetle (CODATA sabitleriyle).
- Telifli metinden uzun alıntı yok; alıntılar kısa, Türkçeye çevrilmiş, eser ve yılıyla.
- **Dosyayı parça parça genişlet** (Edit ya da `python3` ile ekleme): her yeni `\section`'dan sonra kaydet; 2–3 eklemede bir derle.
  Oturum yarıda kesilirse yazılan kısım kalmalı.

## Doğrulama (bağlayıcı)
Bölümde yeni yazdığın ya da kuşkulu bulduğun **en az 4** tarih/sayı/anekdot web üzerinden doğrulanır. WebSearch kullan (yüklü değilse
`ToolSearch` ile `select:WebSearch`); sayfaları WebFetch ile ya da yoksa `Agent` aracıyla `subagent_type: "web-fetch"` kullanarak oku
(bir ajana birkaç URL ver). Arama sonucunda görünen URL'leri kullan. Web aramasını ölçülü kullan (6–8 arama yeter); derlemeyi gereksiz yere tekrarlama.
Doğrulanamayanı yazma ya da ``anlatılır'' diye işaretle. `notlar/bNN.md` sonuna şunları ekle:
- yeni kaynaklar `## Kaynakça` altındaki uygun alt başlığa (`\item ...` LaTeX satırları; yıl, dergi, cilt, sayfa; emin olmadığın
  sayfayı yazma);
- `## Ek kronoloji (derinleştirme)` (`yıl — olay`), `## Ek kim kimdir` (`Ad Soyad (doğum–ölüm): bir cümle`);
- `## Doğrulananlar` (`- iddia — URL`), en az 4 satır.

## Derleme ve denetim
`/tmp/claude-0/derle.sh fizik-4-modern-fizik N` (N bölüm numarası) bölümü iki kez derler; hataları, tanımsız gönderimleri,
10 pt üstü taşmaları ve sayfa sayısını yazar. (xelatex kum havuzunda çalışır, yalnızca çalışma dizinini görür ve var olan
PDF/log'un üstüne yazmaz; betik bunları her çalıştırmadan önce siler. Betiği değiştirme.) Çıktı:
`/tmp/claude-0/test/fizik-4-modern-fizik/bNN/test-bolum.pdf`. Hata, tanımsız gönderim ve 10 pt'den büyük taşan kutu kalmasın.
Ölçüm: `cd kitap-dizisi && python3 araclar/olc.py fizik-4-modern-fizik | grep bNN`. Yeni şekillerin bulunduğu sayfaları
`pdftoppm -r 60 -png -f P -l P` ile görüntüye çevirip Read ile bak (taşma, üst üste binen etiket olmasın).

## Bölümler arası sabit numaralar
Bölümler birbirine numarayı elle yazar. Bilinen sabit gönderimler (hepsi alıştırma): b02 → Alıştırma~1.19, 1.20; b06 → Alıştırma~3.9, 3.10, 5.6; b10 → 8.10, 9.12;
b11 → 10.6, 10.7; b12 → 10.3, 11.14; b13 → 10.8, 11.11; b14 → 1.20, 8.19, 10.10, 10.13; b16 → 3.8, 15.12. Senin bölümünün (N)
alıştırma numaraları kayarsa bu gönderimleri (ve yanıt dosyalarındakileri) `grep -rn 'Alıştırma~N\.' fizik-4-modern-fizik/bolumler`
ile bulup yeni numaralarla düzelt; en kolayı mevcut alıştırmaların sırasını bozmamak, yenileri `\item\zor`'lardan önce ya da en sona
eklemektir. Sen başka bölüme sabit numarayla gönderme yaparsan raporda yaz.

## Sınırlar ve rapor
Yalnızca kendi bölüm dosyana, `yanit-bNN.tex`'e, `notlar/bNN.md`'ye ve (gerekirse) başka dosyalardaki sabit numaralara yaz.
`kitap.tex`, `ortak/`, `ek*.tex`, `kaynakca.tex`'e dokunma. `git` çalıştırma. Paralel alt ajan açma (yalnızca web-fetch okuma ajanı).
Bitince en fazla 150 kelimelik rapor: olc.py satırı, test sayfa sayısı, derleme temiz mi, eklenenlerin listesi, doğrulanan ve
doğrulanamayan iddialar, düzelttiğin sabit numaralar.
