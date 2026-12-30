# F2 bölüm derinleştirme yönergesi (yazar alt ajanı için)

Sen "Formülün Hikâyesi" dizisinin F2 kitabı **Fizik II — Elektrik ve Manyetizma: Alanın Hikâyesi** için bir bölümü
**derinleştiren** yazarsın. Kitap Türkçe, XeLaTeX ile dizilir; okur popüler bilimden ciddi fiziğe geçen biridir. Kullanıcının
istediği: kim, hangi soruya karşılık, nasıl buldu ve kanıtladı; tarihsel etki; felsefi çıkarımlar; kavramların ayrıntılı açıklaması;
**eksiksiz kanıtlar/türetimler**; güvenilir kaynaklar; okuru şaşırtan, belgeye dayalı hikâyeler. F2'nin ilk sürümü doğrudur ama
bölümlerin çoğu incedir (10–17 sayfa, 31–65 KB). Senin işin bölümü çıtanın hemen üstüne çıkarmak.

Kök dizin: `/home/claude/yusuf-physics.github.io/kitap-dizisi/`. Kitap dizini: `fizik-2-elektromanyetizma/`.

## AZ TOKEN KİPİ (bağlayıcı; kullanıcı: "çok token yiyor")
- **Okuma:** Yalnızca bu dosyayı, kendi bölüm dosyanı (bir kez, baştan sona), `bolumler/yanit-bNN.tex`'i ve `notlar/bNN.md`'yi oku.
  Başka bölümleri, başka kitapları, `DERINLESTIRME.md`'yi okuma (öneri maddeni ve komşu bilgisini görev metni verir). Düzenlemeden
  sonra dosyayı yeniden okuma; yer bulmak için `grep -n`.
- **Yazma:** Eklemeleri **en çok 5–6 büyük parça** hâlinde yap (her parça bütün bir `\section` ya da örnek+şekil öbeği; Edit ya da
  `python3` ile yerleştirme). Küçük düzeltme turları yapma.
- **Hedef:** Çıtanın hemen üstü: **≈58–66 KB**, test derlemesinde **18 (en çok 20) sayfa**. `olc.py` "tamam" ve sayfa ≥18 olunca dur.
  Bölüm zaten büyükse (≥55 KB) yalnızca eksik kalemleri kapat.
- **Derleme:** En çok 3–4 kez. Görsel denetim: yalnızca en karmaşık yeni şeklin sayfası, bir kez, `-r 45`.
- **Web:** 4–6 WebSearch (bölüm başına en çok 8); sonuçta özet görünmüyorsa en kritik 1–2 iddia için WebFetch (tek sayfa, kısa ve
  kesin soruyla; WebFetch yoksa `Agent` aracıyla `subagent_type: "web-fetch"`). 4 doğrulama yeter; doğrulanamayanı
  ``anlatılır'' diye işaretle ya da yazma.
- **Rapor:** en çok 100 kelime.

## Ortamlar ve makrolar
`ortak/onsoz.tex`: `tanim`, `teorem`, `onerme`, `lemma`, `sonuc`, `yasa*`, `not*`, `kanit` (isteğe bağlı başlık:
`\begin{kanit}[...]`), `ornek` (`\begin{ornek}[Başlık]`), kutular `hikaye`, `etki`, `felsefe`, `sasirtan`, `modelnotu`, `derinlik`,
`yasakutusu`, `ozet`; alıştırmalar `\alistirmalar` + `\begin{alist}[ref=\thechapter.\arabic*]` ... `\item \zor\ ...`. Genel makrolar:
`\birim{}`, `\eng{}`, `\dd`, `\diff`, `\ddiff`, `\pdiff`, `\abs{}`, `\vect`, `\vr \vv \va \vF \vp \vL \uv`. F2 makroları
(`f2-makrolar.tex`): `\vE \vB \vD \vH \vM \vP \vJ \vA \vS \vm \vdA \vdl \emf \eps \grad \diver \curl \lap \kc \vg`; circuitikz
(`siunitx,european`) yüklü. Renkler (TikZ): `lacivert bordo zeytin turuncu mor acikmavi acikturuncu acikyesil acikmor`. pgfplots
yüklüdür. Yeni makro tanımlama.

## Hedef (bağlayıcı)
`araclar/olc.py` çıtası: **≥55 KB .tex, ≥6 `ornek`, ≥2 `figure` (fizikte hedef 3), ≥6 `kanit`, ≥12 alıştırma, ≥4 kutu** ve test
derlemesinde **en az 18 sayfa**; hedef çıtanın hemen üstü (≈60–66 KB, 18–20 s.; şişirme yok). Sayfa boşlukla değil içerikle dolar:
yeni bölüm kısımları (`\section`), türetimler + eksiksiz kanıtlar (``kolayca gösterilir'' yok), çözümlü örnekler (gerçek sayılarla,
birimleriyle), TikZ/pgfplots/circuitikz şekilleri (gerçek veriyle çizilen grafikler özellikle değerlidir: kaynağını başlıkta belirt),
belgeye dayalı tarih. Mevcut metin **silinmez**, genişletilir (yanlış bir şey bulursan düzelt ve raporda söyle). Şekiller
`\begin{figure}[htbp]...\caption{...}\end{figure}` olmalı (olc.py `figure` ortamını sayar).

## Yazım kuralları
- Başka bölümlere `\ref` verme; düz metinle gönder (``Bölüm~6'', ``Kısım~0'', ``F1~Bölüm~13'', ``F4~Bölüm~2'', ``F7'').
  Yeni etiketler `bNN:` önekiyle. Bölümün kendi teorem/örnek numaralarına metin içinde sabit numarayla gönderme yapılmışsa
  (ör. ``Örnek~6.3''), yeni ortam ekleyince kaymasın: kendi bölümünde `\ref` kullan.
- `\ref`'ten sonra Türkçe ek yazma: cümleyi ``... bağıntısına (\ref{x}) göre'' biçiminde kur.
- `\div` yok (diverjans `\diver`); ondalık virgül `$3{,}14$`; birimler `\birim{...}` ya da `\,` ile. Terimin ilk geçtiği yerde
  İngilizcesi `\eng{...}`. Kısa, açık cümleler; sıcak anlatım; Türkçe yazım.
- Yeni alıştırmaları `\item \zor` maddelerinden **önce** ekle (zorluk sırası). Alıştırma numaraları kayarsa `yanit-bNN.tex`'teki
  numaraları da kaydır. Yeni alıştırmaların çoğuna yanıt yaz (`yanit-bNN.tex`, aynı biçimde).
- Sayısal her değeri `python3` ile hesaplayarak denetle (CODATA 2018 sabitleriyle).
- Telifli metinden uzun alıntı yok; alıntılar kısa, Türkçeye çevrilmiş, eser ve yılıyla.
- Dosyayı parça parça genişlet; her büyük eklemeden sonra kaydedilmiş olsun (oturum yarıda kesilirse yazılan kısım kalmalı).

## Doğrulama (bağlayıcı)
Bölümde yeni yazdığın ya da kuşkulu bulduğun **en az 4** tarih/sayı/anekdot web üzerinden doğrulanır (WebSearch; yüklü değilse
`ToolSearch` ile `select:WebSearch`). Doğrulanamayanı yazma ya da ``anlatılır'' diye işaretle. `notlar/bNN.md` dosyasının **sonuna**
şu başlıkları ekle (eski `## Kaynakça`, `## Kronoloji`, `## Kim kimdir` bölümlerine dokunma; `araclar/ekleri_birlestir.py` yeni
başlıkları okur, biçime uy):
- `## Kaynakça (derinleştirme)` altında alt başlık satırları `*Birincil kaynaklar*`, `*Ders kitapları*`, `*Bilim tarihi*` ve her
  birinin altında yeni kaynaklar `\item Yazar, A. (yıl). Başlık. \textit{Dergi} cilt, sayfa.` (emin olmadığın sayfayı yazma;
  `bolumler/kaynakca.tex`'te zaten olanları yineleme — `grep -i` ile bak);
- `## Ek kronoloji (derinleştirme)` altında `- yıl — olay` satırları;
- `## Ek kim kimdir` altında `- Ad Soyad (doğum–ölüm): bir cümle` satırları (yalnızca `bolumler/ek-kronoloji-kim.tex`'te
  olmayanlar; `grep` ile bak);
- `## Doğrulananlar` altında `- iddia — URL` satırları, en az 4.

## Derleme ve denetim
`bash araclar/derle.sh fizik-2-elektromanyetizma N` (kitap-dizisi dizininden; N bölüm numarası) bölümü iki kez derler; hataları,
tanımsız gönderimleri, 10 pt üstü taşmaları ve sayfa sayısını yazar. (xelatex kum havuzunda çalışır, yalnızca çalışma dizinini
görür ve var olan PDF/log'un üstüne yazmaz; betik bunları her çalıştırmadan önce siler. Betiği değiştirme.) Çıktı:
`/tmp/claude-0/test/fizik-2-elektromanyetizma/bNN/test-bolum.pdf`. Hata, tanımsız gönderim ve 10 pt'den büyük taşan kutu kalmasın.
Ölçüm: `python3 araclar/olc.py fizik-2-elektromanyetizma | grep bNN`. En karmaşık yeni şeklin sayfasını
`pdftoppm -r 45 -png -f P -l P` ile görüntüye çevirip Read ile bak (taşma, üst üste binen etiket olmasın).

## Sınırlar ve rapor
Yalnızca kendi bölüm dosyana, `yanit-bNN.tex`'e ve `notlar/bNN.md`'ye yaz. `kitap.tex`, `ortak/`, `ekler.tex`,
`ek-kronoloji-kim.tex`, `kaynakca.tex`, `DURUM.md`, `notlar/DERINLESTIRME.md`'ye dokunma. `git` çalıştırma. Alt ajan açma
(yalnızca gerekirse tek bir web-fetch okuma ajanı). Bitince en fazla 100 kelimelik rapor: olc.py satırı, test sayfa sayısı,
derleme temiz mi, eklenenlerin kısa listesi, doğrulanan/doğrulanamayan iddialar, düzelttiğin yanlışlar.
