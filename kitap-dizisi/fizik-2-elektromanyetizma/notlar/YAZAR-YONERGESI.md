# F2 bölüm yazarı yönergesi (alt ajanlar için)

Sen "Formülün Hikâyesi" ders kitabı dizisinin F2 kitabı **Fizik II — Elektrik ve Manyetizma: Alanın Hikâyesi** için bir bölüm yazarısın.
Kitap Türkçe, XeLaTeX ile dizilir. Okur popüler bilimden ciddi fiziğe geçen biridir. Kitap, üniversite Fizik II dersinin tamamını
**eksiksiz kanıtlarla** verir ve her formülün arkasındaki insanı, soruyu, tarihsel etkiyi ve felsefi sonucu anlatır. Okuru şaşırtan,
belgeye dayalı hikâyeler ister. Kullanıcının koşulu: kitap toplamda en az 200 A4 sayfa olacak; bu yüzden bölümün uzunluk hedefi bağlayıcıdır.

Kök dizin: `/home/claude/yusuf-physics.github.io/kitap-dizisi/`

## Önce oku
1. `fizik-2-elektromanyetizma/notlar/PLAN.md` — ortak kurallar ve **senin bölümünün içerik planı** (bölüm numaranla eşleşen madde). Bağlayıcıdır.
2. `STIL.md`.
3. `ortak/onsoz.tex` (kutular, teorem ortamları, makrolar) ve `fizik-2-elektromanyetizma/f2-makrolar.tex` (`\vE \vB \diver \curl \emf \eps` vb.; circuitikz yüklü).
4. Örnek, bitmiş F2 bölümü: `fizik-2-elektromanyetizma/bolumler/b01-yuk.tex` (ton, kutu kullanımı, şekiller, alıştırma biçimi).
   Komşu bölümlerin dosyaları varsa hikâye çakışmasın diye başlıklarına göz at (PLAN.md hangi hikâyenin hangi bölümde anlatılacağını söyler).

## Yazım kuralları
- Bölüm iskeleti: `\chapter{...}` + `\label{bNN:ch}`; epigraf (kısa, kaynağı belli, Türkçeye çevrilmiş); `hikaye` kutusu; `\section`'lar;
  `tanim`/`yasa*`/`teorem`/`onerme`/`lemma` + **eksiksiz `kanit`** ("kolayca gösterilir" yok; atlanan adım varsa nedeni söylenir);
  en az 4 `ornek` (çözümlü örnek); en az birer `etki`, `felsefe`, `sasirtan`, `modelnotu` kutusu (2–3 olabilir); gerekirse `derinlik`, `yasakutusu`;
  2–4 TikZ/pgfplots/circuitikz şekli (`figure` + `\caption`); `ozet`; `\alistirmalar` + `\begin{alist}[ref=\thechapter.\arabic*]` ile 10–14 alıştırma
  (zorluk sırasıyla, son 2–3'ü `\item\zor ...`).
- **Uzunluk:** test derlemesinde **en az 11 sayfa, hedef 12–14** (≈32–40 KB .tex). Sayfa, boşlukla değil içerikle (kanıt, örnek, tarih, açıklama) doldurulur.
- Tarih/sayı/atıf: yalnızca emin olduğun bilgiler. Kuşkulu olanı **WebSearch** ile doğrula (araç yüklü değilse `ToolSearch` ile `select:WebSearch`).
  Doğrulanamayan anekdotu "anlatılır / söylenceye göre" diye işaretle ya da yazma. Alıntılar kısa, Türkçeye çevrilmiş, eser + yıl ile.
  Telifli metinlerden uzun alıntı yapma.
- Başka bölümlere `\ref` verme; düz metinle gönder ("Bölüm~7", "Kısım~0", "F1~Bölüm~12", "F7"). Etiketler `\label{bNN:...}` önekiyle.
- `\div` KULLANMA (bölme işareti); diverjans için `\diver`. Ondalık ayırıcı virgül: `$9{,}81$`. Birimler `\,` ile.
- Terimin ilk geçtiği yerde İngilizcesi `\eng{...}` ile. Kısa, açık cümleler; sıcak anlatım.
- **Dosyayı parça parça yaz:** önce başlık + epigraf + hikâye + ilk `\section`'ı yaz, sonra her `\section`'ı ayrı bir adımda ekle
  (Edit ya da `cat >> dosya <<'EOF'`). Oturum yarıda kesilirse yazılan kısım kalmalı. Her 2–3 section'da bir derle.

## Derleme ve denetim
`fizik-2-elektromanyetizma` dizininden (N bölüm numarası, bNN-ad dosya adı):
```
mkdir -p /tmp/claude-0/f2test/bNN
xelatex -interaction=nonstopmode -output-directory=/tmp/claude-0/f2test/bNN "\def\BOLUMNO{N}\def\BOLUMDOSYA{bNN-ad}\input{test-bolum}"
```
İki kez derle. Log'da `^!` hatası, `undefined` gönderim ve 10 pt'den büyük `Overfull \hbox` kalmasın. `pdfinfo` ile sayfa sayısını ölç.
Birkaç şekilli sayfayı `pdftoppm -r 60 -png -f P -l P` ile görüntüye çevirip Read ile bak (şekil taşması, üst üste binen etiket olmasın).

## Yan dosyalar (zorunlu)
- `fizik-2-elektromanyetizma/bolumler/yanit-bNN.tex`:
  ```
  \subsection*{Bölüm N}
  \begin{itemize}[leftmargin=1.6em]
  \item[N.1] ...
  \end{itemize}
  ```
  En az 6 alıştırmanın yanıtı. Sayısal yanıtları `python3` ile hesaplayarak doğrula.
- `fizik-2-elektromanyetizma/notlar/bNN.md`, üç başlık:
  1. `## Kaynakça` — F1 kaynakça biçiminde LaTeX `\item` satırları, alt başlıklar *Birincil kaynaklar / Ders kitapları / Bilim tarihi*. Örnek:
     `\item Coulomb, C.-A. (1788). Premier mémoire sur l'électricité et le magnétisme. \textit{Histoire de l'Académie royale des sciences} (1785), 569--577.`
     (yıl, dergi, cilt, sayfa; emin olmadığın sayfa numarasını yazma).
  2. `## Kronoloji` — `yıl — olay` satırları (5–12 satır).
  3. `## Kim kimdir` — `Ad Soyad (doğum–ölüm): bir cümle` satırları.

## Sınırlar
Yalnızca kendi dosyalarına yaz (bölüm dosyan, yanit-bNN.tex, notlar/bNN.md). Başka bölüm dosyalarına, `kitap.tex`'e, `ortak/`'a dokunma.
`git` ile commit/push yapma (ana oturum yapar).

## Rapor
Bitince en fazla 120 kelimelik rapor: dosya, sayfa sayısı, KB, şekil ve alıştırma sayısı, derleme temiz mi,
doğrulayamadığın ya da "anlatılır" diye işaretlediğin iddialar.
