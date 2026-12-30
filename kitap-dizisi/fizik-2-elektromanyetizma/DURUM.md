# F2 yazım durumu (oturum notu)

Kitap: **Fizik II — Elektrik ve Manyetizma: Alanın Hikâyesi**. Ayrıntılı plan: `notlar/PLAN.md`.
Hedef: ≥200 A4 sayfa. Kısım 0 ≈ 21 s, ön kısım ≈ 6 s, 19 bölüm × ≈ 11 s, ekler + kaynakça ≈ 20 s.
Derleme: `latexmk -xelatex kitap.tex`. Tek bölüm sınaması: `test-bolum.tex` (başındaki yoruma bakın).

| Dosya | Durum |
|---|---|
| kapak, onsoz-metni | bitti |
| b01-yuk | bitti (17 s. test) |
| b02-coulomb | bitti (18 s. test) |
| b03-alan | bitti (20 s. test) |
| b04-gauss | bitti (17 s. test) |
| b05-potansiyel | bitti (17 s. test) |
| b06-potansiyel-kurami | bitti (12 s. test) |
| b07-kondansator | bitti (14 s. test) |
| b08-dielektrik | bitti (11 s. test) |
| b09-akim | bitti (13 s. test) |
| b10-dc-devre | bitti (11 s. test) |
| b11-manyetik-alan | bitti (16 s. test) |
| b12-biot-savart | bitti (11 s. test) |
| b13-faraday | bitti (15 s. test) |
| b14-induktans | bitti (10 s. test) |
| b15-ac | bitti (18 s. test) |
| b16-madde-manyetizma | bitti (10 s. test) |
| b17-maxwell | bitti (14 s. test) |
| b18-dalgalar | bitti (10 s. test) |
| b19-gorelilik-koprusu | bitti (14 s. test) |
| ekler (A vektör çözümlemesi, B sabitler/birimler, C kronoloji, D kim kimdir, E yanıtlar) | bitti |
| kaynakca | bitti |

Başlangıç: 10 Aralık 2026 (zamanlanmış görev).

**20 Aralık 2026: tamamlandı ve yayımlandı (338 s.).** Adres: https://yusuf-physics.github.io/posts/fizik-2-elektrik-ve-manyetizma/
Kronoloji, kim kimdir ve kaynakça `notlar/bNN.md` dosyalarından birleştirildi; düzeltme gerekirse `bolumler/ek-kronoloji-kim.tex` ve `bolumler/kaynakca.tex` doğrudan düzenlenebilir.

## Derinleştirme (2. sürüm), 31 Aralık 2026'da başladı — 🔄 sürüyor
Plan, bölüm bölüm öneriler ve ilerleme tablosu: `notlar/DERINLESTIRME.md`; yazar yönergesi (az token kipi): `notlar/DERINLESTIRME-YONERGESI.md`.
Başlangıç ölçümü (`araclar/olc.py`, 31 Aralık): ortalama 47,7 KB/bölüm; 152 kanıt, 98 örnek, 51 şekil, 251 alıştırma; çıtayı geçen 3/19
(b03, b04, b11); test sayfaları 10–20 (≥18 olan: b02, b03, b15). Yöntem: tek bölümlük yazar alt ajanı, aynı anda en çok bir ajan; her
bölümden sonra olc.py + test derlemesi + numara denetimi + commit/push.

**Kalan iş:** `notlar/DERINLESTIRME.md` → İlerleme tablosunda ⏳ olan bölümler (sırayla), sonra ekleri birleştir, bütün kitabı derle,
yeniden yayımla.

