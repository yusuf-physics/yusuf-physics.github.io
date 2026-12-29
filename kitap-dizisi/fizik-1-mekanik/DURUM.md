# F1 yazım durumu (oturum notu)

Hedef: ≥200 A4 sayfa. Kısım 0 ≈ 19 s, ön kısım ≈ 6 s. Her bölüm ≈ 12–14 s (≈ 28–32 KB .tex).
Derleme: `cd fizik-1-mekanik && latexmk -xelatex kitap.tex` (Türkçe heceleme için texlive-lang-european gerekir).
Teslim: her kitap bitince PDF + LaTeX zip kullanıcıya gönderilir, sonra siteye eklenir.

| Dosya | Durum |
|---|---|
| ortak/model-kurma.tex (Kısım 0) | bitti, F0 olarak gönderildi |
| b01-olcme | bitti |
| b02-matematik | bitti |
| b03-aristoteles-galileo | bitti |
| b04-kinematik | bitti |
| b05-newton | bitti |
| b06-uygulamalar | bitti |
| b07-enerji | bitti |
| b08-momentum | bitti |
| b09-donme | bitti |
| b10-acisal-momentum | bitti |
| b11-statik | bitti |
| b12-kutlecekim | bitti |
| b13-salinimlar | bitti |
| b14-akiskanlar | bitti |
| b15-newtondan-sonra | bitti |
| ekler (A matematik, B sabitler, C kronoloji, D yanıtlar) | bitti |
| kaynakca | bitti |

Derleme durumu: b01–b10 ile 131 sayfa (9 Aralık 2026).
Kitap tamamlandı: 210 sayfa (ekler: A matematik, B sabitler, C kronoloji, D kim kimdir, E yanıtlar, F sayısal çözüm, G yol haritası). static/Fizik_1_Mekanik.pdf olarak yayımlandı.

## Derinleştirme (2. sürüm), 29 Aralık 2026'dan beri — 🔄
Plan ve bölüm bölüm ilerleme tablosu: `notlar/DERINLESTIRME.md`; yazar yönergesi: `notlar/DERINLESTIRME-YONERGESI.md`.
Hazırlık yapıldı: `ekler.tex` bölündü (`ek-kronoloji-kim.tex`, `yanit-b00.tex`…`yanit-b15.tex`), `test-bolum.tex` eklendi;
bütün kitap yine 210 s., temiz. Tek bölüm sınama: `bash araclar/derle.sh fizik-1-mekanik N` (kitap-dizisi dizininden).

**Kalan iş:** bütün bölümler (b01–b15) sırayla derinleştirilecek (tablodaki ⏳ satırlar); sonra ekleri birleştir, kitabı derle,
yeniden yayımla.
