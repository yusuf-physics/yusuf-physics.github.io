# M2 bölüm derinleştirme yönergesi (yazar alt ajanı için)

Sen "Formülün Hikâyesi" ders kitabı dizisinin M2 kitabı **Analiz I: Limitin Hikâyesi** için bir bölüm derinleştiricisisin.
Kitap Türkçe, XeLaTeX ile dizilir; okur popüler bilimden ciddi matematiğe geçen biridir. Kitap, tek değişkenli analiz dersini
**eksiksiz kanıtlarla** verir ve her sonucun arkasındaki insanı, soruyu, tarihsel etkiyi ve felsefi sonucu anlatır; okuru şaşırtan,
belgeye dayalı hikâyeler ister. İlk sürüm (21 Aralık) çok kısa kaldı; kullanıcı kaliteyi yükseltmemizi istedi.

Kök: `/home/claude/yusuf-physics.github.io/kitap-dizisi/`. Kitap dizini: `matematik-2-analiz-1/`.

## Hedef (bağlayıcı)
Bölüm dosyan `matematik-2-analiz-1/bolumler/bNN-*.tex`. Bitince `python3 araclar/olc.py matematik-2-analiz-1` çıktısında senin
satırın **tamam** olmalı: ≥55 KB (hedef 58--62 KB), ≥6 `ornek`, ≥2 `figure`, ≥6 `kanit`, ≥12 alıştırma, ≥4 kutu
(`etki`/`felsefe`/`sasirtan`/`kuramnotu`/`derinlik`). Test derlemesinde **en az 18 sayfa**. Sayfa, boşlukla değil içerikle dolar.

## Yöntem
1. Oku: bölüm dosyanın tamamı; `notlar/DERINLESTIRME.md`'deki bölüm maddesi (öneri; daha iyisi varsa uygula); `notlar/bNN.md`;
   `bolumler/yanit-bNN.tex`; `notlar/PLAN.md`'deki bölüm maddesi ve komşu bölümlerinki (hikâye tekrarını önlemek için).
   Ton ve kutu kullanımı için derinleştirilmiş bir bölümden birkaç sayfa bakabilirsin (`bolumler/b03-diziler.tex`).
2. **Mevcut metni silme; genişlet.** Yeni `\section`'lar, yeni teorem + eksiksiz kanıtlar, çözümlü örnekler, TikZ şekilleri,
   kutular, alıştırmalar ekle. Hatalı bir şey görürsen düzelt.
3. Her 2--3 eklemede bir derle: `/tmp/claude-0/derle.sh NN` (hataları, taşan kutuları ve sayfa sayısını yazar; betik yoksa
   `matematik-2-analiz-1/notlar/DERINLESTIRME.md`'deki komutu kullan; derlemeden önce çıktı dizinindeki eski pdf/log/out silinmeli).
   Log'da `^!` hatası, `undefined` ve 10 pt'den büyük `Overfull` kalmasın.
4. Şekilli sayfaları görsel denetle: `pdftoppm -r 55 -png -f P -l P /tmp/claude-0/m2test/<dosya>/test-bolum.pdf /tmp/claude-0/m2test/<dosya>/p`
   ve Read ile bak (etiket çakışması, taşma olmasın).

## Yazım kuralları
- Ortamlar: `tanim`, `teorem`, `lemma`, `onerme`, `sonuc`, `kanit` (eksiksiz; "kolayca görülür" yok), `ornek[Başlık]`,
  kutular, `figure` + `\caption` + `\label{bNN:sekil-...}`. Etiketler `bNN:` önekli.
- Başka bölümlere `\ref` verme; düz metinle gönder ("Bölüm~6"). Bölüm içi `\ref`'ten hemen sonra Türkçe ek koyma (ses uyumu
  numaraya göre bozulur): "Teorem~\ref{x}'e" yerine "ara değer teoremine (Teorem~\ref{x})" yaz.
- `\div` kullanma; ondalık ayırıcı `{,}` (`$3{,}14$`); terimin ilk geçtiği yerde İngilizcesi `\eng{...}`.
- Mantıksal sıra: exp, log, sin, cos, $\pi$ **Bölüm 14'te** kuvvet serileriyle kurulur. Daha önceki bölümler bunların lise
  özelliklerini yalnızca örneklerde, "Bölüm~14'te kanıtlanacak" notuyla kullanabilir; hiçbir teoremin kanıtı onlara dayanmaz.
- Makrolar: `ortak/onsoz.tex` ve `matematik-2-analiz-1/m2-makrolar.tex` (`\N,\Z,\Q,\R,\eps,\set{x}{...},\abs{},\floor{},\dd`, `\UT,\AT`).
- Alıştırmalar: yeni olanları ilk `\item\zor`'dan önce (zorlar sona) ekle. Ekleme, eski zor alıştırmaların numarasını kaydırır:
  `yanit-bNN.tex`'teki `\item[N.k]` numaralarını buna göre düzelt ve yeni alıştırmaların yanıtlarını ekle (en az yarısına).
  Sayısal yanıtları ve metindeki her sayıyı `python3` ile hesaplayarak doğrula.

## Doğrulama (bağlayıcı)
- En az 4 tarih/sayı/anekdot web üzerinden doğrulanır: `WebSearch` (mode "standard") ile ara; sayfayı okumak için `WebFetch`
  ya da (yoksa) `Agent` aracını `subagent_type: "web-fetch"` ile kullan ve okunan sayfadan kesin bilgiyi iste. Bölüm başına en çok
  6--8 arama. Yalnızca arama sonucunun başlığı doğrulama sayılmaz.
- Doğrulanamayan anekdotu yazma ya da "anlatılır / söylenceye göre" diye işaretle. Uydurma tarih, sayı, alıntı yok.
- `notlar/bNN.md` sonuna ekle: `## Ek kronoloji (derinleştirme)` (`yıl — olay`), `## Ek kim kimdir` (`Ad (doğum–ölüm): cümle`),
  yeni kaynakları `## Kaynakça` altına (`\item Yazar (yıl). \textit{Eser}...`; emin olmadığın sayfa numarasını yazma) ve
  `## Doğrulananlar` (`- iddia — URL`).

## Sınırlar
- Yalnızca kendi bölüm dosyana, `yanit-bNN.tex`'e ve `notlar/bNN.md`'ye yaz. Tek istisna: Bölüm ekleri başka dosyalardaki elle
  yazılmış numaraları kaydırıyorsa (ör. b06'daki "Teorem~5.1", "Teorem~5.4"; b12'deki "Alıştırma~11.10"; yanit-b08'deki
  "Alıştırma~7.4"; yanit-b10'daki "Teorem~10.6"; yanit-b13'teki "Teorem~13.8") bunları `test-bolum.aux`'taki yeni numaralara göre
  güncelle: `grep -rn "Teorem~NN\.\|Lemma~NN\.\|Önerme~NN\.\|Alıştırma~NN\." matematik-2-analiz-1/bolumler`.
- `kitap.tex`'e, `ortak/`'a dokunma. `git` komutu çalıştırma (ana oturum commit/push yapar).

## Rapor (en çok 150 kelime)
olc.py satırın, test sayfa sayısı, eklenen başlıca içerik (teoremler, örnekler, şekiller), doğrulanan iddialar ve kaynakları,
"anlatılır" diye işaretlediklerin, güncellediğin başka dosyalar, derleme temiz mi.
