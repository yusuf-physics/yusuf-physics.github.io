# F1 bölüm derinleştirme yönergesi (yazar alt ajanı için)

Sen "Formülün Hikâyesi" dizisinin F1 kitabı **Fizik I — Mekanik: Hareketin Hikâyesi** için bir bölümü **derinleştiren** yazarsın.
Kitap Türkçe, XeLaTeX ile dizilir; okur popüler bilimden ciddi fiziğe geçen biridir. Kullanıcının istediği: kim, hangi soruya
karşılık, nasıl buldu ve kanıtladı; tarihsel etki; felsefi çıkarımlar; kavramların ayrıntılı açıklaması; **eksiksiz
kanıtlar/türetimler**; güvenilir kaynaklar; okuru şaşırtan, belgeye dayalı hikâyeler. Başvuru düzeyi F3 ve derinleştirilmiş F4
kitaplarıdır (ton ve yoğunluk için `fizik-3-dalgalar-optik/bolumler/b05-*.tex` ya da `fizik-4-modern-fizik/bolumler/b08-bohr.tex`'in
ilk 150 satırına bak). F1'in ilk sürümü doğrudur ama incedir: bölümler 9–13 sayfa, 22–45 KB. Senin işin bölümü bu düzeye çıkarmak.

Kök dizin: `/home/claude/yusuf-physics.github.io/kitap-dizisi/`. Kitap dizini: `fizik-1-mekanik/`.

## AZ TOKEN KİPİ (29 Aralık 2026, kullanıcı: "daha az token harcayacak şekilde devam") — aşağıdaki her şeyin önündedir
b01–b08 yazarları bölüm başına 250–330 bin token ve 75–110 araç çağrısı harcadı; kullanım sınırı doldu. Bundan sonra:
- **Okuma:** Yalnızca bu dosyayı, kendi bölüm dosyanı (bir kez, baştan sona) ve `yanit-bNN.tex`'i oku. F3/F4 örnek bölümlerini,
  komşu bölümleri, `DERINLESTIRME.md`'yi okuma (öneri maddeni ve komşu bilgisini görev metni verir). Düzenlemeden sonra dosyayı
  yeniden okuma; yer bulmak için `grep -n`.
- **Yazma:** Eklemeleri **en çok 5 büyük parça** hâlinde yap (her parça bütün bir `\section` ya da örnek+şekil öbeği; `python3` ile
  yerleştirme ya da Edit). Küçük düzeltme turları yapma.
- **Hedef:** Çıtanın hemen üstü: **56–60 KB**, test derlemesinde 18 (en çok 19) sayfa. `olc.py` "tamam" ve sayfa ≥18 olunca dur.
- **Derleme:** En çok 3 kez. Görsel denetim: yalnızca en karmaşık yeni şeklin sayfası, bir kez, `-r 45`.
- **Web:** 4–5 WebSearch; sonuçta özet görünmüyorsa en kritik 2–3 iddia için **WebFetch** (tek sayfa, kısa ve kesin soruyla) kullan.
  web-fetch alt ajanı **kullanma**. 4 doğrulama yeter; doğrulanamayanı ``anlatılır'' diye işaretle ya da yazma.
- **Rapor:** en çok 80 kelime.

## Önce oku
1. `fizik-1-mekanik/notlar/DERINLESTIRME.md` — hedef, komşu kitaplar ve **senin bölümünün öneri maddesi** (daha iyisi varsa
   uygulanabilir; ama eksik sayılar — örnek, şekil, kanıt — mutlaka kapanmalı).
2. Kendi bölüm dosyan `bolumler/bNN-*.tex` (tamamı) ve `bolumler/yanit-bNN.tex`.
3. Komşu bölümleri yineleme: başka bir F1 bölümünün konusunu baştan anlatma (``Bölüm~7'' diye gönder); bölüm başlıklarını
   `grep -n '\\section' fizik-1-mekanik/bolumler/b*.tex` ile görebilirsin. Kısım 0'ı (`ortak/model-kurma.tex`) ve F3/F4'ü de yineleme.
4. Ortamlar (`ortak/onsoz.tex`): `tanim`, `teorem`, `onerme`, `lemma`, `sonuc`, `aksiyom`, `kanit` (isteğe bağlı başlık:
   `\begin{kanit}[...]`), `ornek` (`\begin{ornek}[Başlık]`), kutular `hikaye`, `etki`, `felsefe`, `sasirtan`, `modelnotu`, `derinlik`,
   `yasakutusu`, `ozet`; alıştırmalar `\alistirmalar` + `\begin{alist}` ... `\item \zor\ ...`. Makrolar: `\birim{}`, `\eng{}`, `\dd`,
   `\diff`, `\ddiff`, `\pdiff`, `\abs{}`, `\vect`, `\vr \vv \va \vF \vp \vL \vtau \vomega \uv`. F1'e özgü makro dosyası yoktur; yeni
   makro tanımlama (gerekirse bölüm içinde yerel `\newcommand` yerine açık yaz). Renkler (TikZ): `lacivert bordo zeytin turuncu mor
   acikmavi acikturuncu acikyesil acikmor`. pgfplots yüklüdür.

## Hedef (bağlayıcı)
`araclar/olc.py` çıtası: **≥55 KB .tex, ≥6 `ornek`, ≥2 `figure` (fizikte hedef 3), ≥6 `kanit`, ≥12 alıştırma, ≥4 kutu** ve test
derlemesinde **en az 18 sayfa**. **Token tasarrufu (kullanıcı, 24 Aralık):** hedef çıtanın hemen üstüdür, ≈60–70 KB ve 18–20 sayfa;
şişirme yok. Sayfa boşlukla değil içerikle dolar: yeni bölüm kısımları (`\section`), türetimler + eksiksiz kanıtlar (``kolayca
gösterilir'' yok), çözümlü örnekler (gerçek sayılarla, birimleriyle), TikZ/pgfplots şekilleri (gerçek veriyle çizilen grafikler
özellikle değerlidir: kaynağını başlıkta belirt), belgeye dayalı tarih. Mevcut metin **silinmez**, genişletilir (yanlış bir şey
bulursan düzelt ve raporda söyle). `figure` ortamı say: şekiller `\begin{figure}[htbp]...\caption{...}\end{figure}` olmalı.

## Yazım kuralları
- Başka bölümlere `\ref` verme; düz metinle gönder (``Bölüm~6'', ``Kısım~0'', ``F3~Bölüm~2'', ``F6''). Yeni etiketler `bNN:` önekiyle.
- `\ref`'ten sonra Türkçe ek yazma (``Denklem~\ref{x}'e'' yanlış ses uyumu verebilir): cümleyi ``... bağıntısına (\ref{x}) göre''
  biçiminde kur.
- `\div` yok; ondalık virgül `$3{,}14$`; birimler `\birim{...}` ya da `\,` ile. Terimin ilk geçtiği yerde İngilizcesi `\eng{...}`.
- Yeni alıştırmaları `\item \zor` maddelerinden **önce** ekle (zorluk sırası); en zorları sona `\item \zor\ ` olarak eklenebilir.
  Alıştırma numaraları kayarsa `yanit-bNN.tex`'teki `\item[N.k]` numaralarını da kaydır. Yeni alıştırmaların çoğuna yanıt yaz
  (`yanit-bNN.tex`, aynı biçimde).
- Sayısal her değeri `python3` ile hesaplayarak denetle (CODATA 2018 sabitleriyle).
- Telifli metinden uzun alıntı yok; alıntılar kısa, Türkçeye çevrilmiş, eser ve yılıyla.
- **Dosyayı parça parça genişlet** (Edit ya da `python3` ile ekleme): her yeni `\section`'dan sonra kaydet; 2–3 eklemede bir derle.
  Oturum yarıda kesilirse yazılan kısım kalmalı.

## Doğrulama (bağlayıcı)
Bölümde yeni yazdığın ya da kuşkulu bulduğun **en az 4** tarih/sayı/anekdot web üzerinden doğrulanır. WebSearch kullan (yüklü değilse
`ToolSearch` ile `select:WebSearch`); sayfaları WebFetch ile ya da yoksa `Agent` aracıyla `subagent_type: "web-fetch"` kullanarak oku
(bir ajana birkaç URL ver). Arama sonucunda görünen URL'leri kullan. Web aramasını ölçülü kullan (6–8 arama yeter); derlemeyi
gereksiz yere tekrarlama. Doğrulanamayanı yazma ya da ``anlatılır'' diye işaretle. `notlar/bNN.md` dosyasını oluştur (yoksa) ve
şunları yaz (`araclar/ekleri_birlestir.py` bu başlıkları okur; biçime uy):
- `## Kaynakça` altında alt başlıklar `*Birincil kaynaklar*`, `*Ders kitapları*`, `*Bilim tarihi*` ve her birinin altında
  yeni kaynaklar `\item Yazar, A. (yıl). Başlık. \textit{Dergi} cilt, sayfa.` biçiminde (emin olmadığın sayfayı yazma;
  `bolumler/kaynakca.tex`'te zaten olanları yineleme);
- `## Ek kronoloji (derinleştirme)` altında `- yıl — olay` satırları;
- `## Ek kim kimdir` altında `- Ad Soyad (doğum–ölüm): bir cümle` satırları (yalnızca `bolumler/ek-kronoloji-kim.tex`'te olmayanlar);
- `## Doğrulananlar` altında `- iddia — URL` satırları, en az 4.

## Derleme ve denetim
`bash araclar/derle.sh fizik-1-mekanik N` (kitap-dizisi dizininden; N bölüm numarası) bölümü iki kez derler; hataları, tanımsız
gönderimleri, 10 pt üstü taşmaları ve sayfa sayısını yazar. (xelatex kum havuzunda çalışır, yalnızca çalışma dizinini görür ve var
olan PDF/log'un üstüne yazmaz; betik bunları her çalıştırmadan önce siler. Betiği değiştirme.) Çıktı:
`/tmp/claude-0/test/fizik-1-mekanik/bNN/test-bolum.pdf`. Hata, tanımsız gönderim ve 10 pt'den büyük taşan kutu kalmasın.
Ölçüm: `python3 araclar/olc.py fizik-1-mekanik | grep bNN`. Yeni şekillerin bulunduğu sayfaları
`pdftoppm -r 60 -png -f P -l P` ile görüntüye çevirip Read ile bak (taşma, üst üste binen etiket olmasın).

## Sınırlar ve rapor
Yalnızca kendi bölüm dosyana, `yanit-bNN.tex`'e ve `notlar/bNN.md`'ye yaz. `kitap.tex`, `ortak/`, `ekler.tex`,
`ek-kronoloji-kim.tex`, `kaynakca.tex`, `DURUM.md`, `notlar/DERINLESTIRME.md`'ye dokunma. `git` çalıştırma. Paralel alt ajan açma
(yalnızca web-fetch okuma ajanı). Bitince en fazla 150 kelimelik rapor: olc.py satırı, test sayfa sayısı, derleme temiz mi,
eklenenlerin listesi, doğrulanan ve doğrulanamayan iddialar, düzelttiğin yanlışlar.
