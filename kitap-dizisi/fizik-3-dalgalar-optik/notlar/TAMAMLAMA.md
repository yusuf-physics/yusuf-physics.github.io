# F3 bölüm tamamlama yönergesi (token tasarruflu)

Bölüm dosyası VAR ve yarım. Görev: eksikleri tamamlamak; mevcut metni yeniden yazmamak.
Token tasarrufu için:
- Bölüm dosyasının tamamını OKUMA. `grep -n '\\section\|\\chapter\|begin{ornek}\|begin{teorem}\|label{' dosya` ile iskeleti çıkar, son ~80 satırı oku.
- `notlar/PLAN.md`'nin yalnızca "Ortak kurallar" kısmını ve kendi bölüm maddeni oku (grep/sed ile). STIL.md, F2 örnek bölümü, onsoz.tex'i baştan okuma;
  ortam adları: tanim, teorem, onerme, lemma, sonuc, kanit, ornek, hikaye, etki, felsefe, sasirtan, modelnotu, derinlik, ozet; alıştırmalar `\alistirmalar` + `\begin{alist}...\end{alist}`, zor olanlar `\item\zor`.
  Biçim için gerekirse `bolumler/b03-dalga-denklemi.tex` dosyasının SON 60 satırına bak (tamamlanmış örnek).
- Web aramasını yalnızca gerçekten emin olmadığın bir tarih/sayı için kullan (en çok 3).
- Görsel denetimi (pdftoppm) yalnızca yeni eklediğin şekil varsa, tek sayfa, düşük çözünürlükle yap.

Yapılacaklar:
1. Plan maddesindeki eksik konuları (varsa) yeni `\section`'larla ekle; yarım kalan cümle/ortam varsa kapat. Eksik kanıt bırakma.
   Hedef: test derlemesinde en az 12 sayfa (zaten 12+ ise yalnızca kapanış).
2. `ozet` kutusu (6–10 madde) ve `\alistirmalar` + 10–14 alıştırma (son 2–3'ü `\item\zor`).
3. `bolumler/yanit-bNN.tex` (biçim: `\subsection*{Bölüm N}` + `\begin{itemize}[leftmargin=1.6em] \item[N.1] ...`), en az 6 yanıt; sayısalları python3 ile doğrula.
4. `notlar/bNN.md`: `## Kaynakça` (LaTeX `\item`, alt başlıklar *Birincil kaynaklar / Ders kitapları / Bilim tarihi*, 6–12 madde), `## Kronoloji` (yıl — olay), `## Kim kimdir` (Ad (doğum–ölüm): bir cümle).
5. Derle (iki kez), `^!` hatası ve `undefined` gönderim kalmasın:
   `cd fizik-3-dalgalar-optik && mkdir -p /tmp/claude-0/f3test/bNN && xelatex -interaction=nonstopmode -output-directory=/tmp/claude-0/f3test/bNN "\def\BOLUMNO{N}\def\BOLUMDOSYA{bNN-ad}\input{test-bolum}"`
Kurallar: `\div` yok; ondalık virgül `{,}`; başka bölümlere `\ref` yok (düz metin); etiketler `bNN:` önekli; git kullanma; yalnızca kendi dosyalarına yaz.
Rapor: en çok 60 kelime (sayfa sayısı, eklenenler, derleme temiz mi).
