# M1 yazım durumu (oturum notu)

Kitap: **Mantık, Kümeler ve Kanıt: Kesinliğin Hikâyesi**. Ayrıntılı plan: `notlar/PLAN.md`; yazar yönergesi: `notlar/YAZAR-YONERGESI.md`.
Derleme: `latexmk -xelatex kitap.tex`. Tek bölüm sınaması: `test-bolum.tex` (başındaki yoruma bakın).

**Durum: TAMAM ve yayımlandı (16 Aralık 2026), 409 sayfa (A4, 11 pt).** Derleme temiz: hata yok, tanımsız gönderim yok, 10 pt'den büyük taşan kutu yok.

| Dosya | Durum |
|---|---|
| kapak, onsoz-metni | bitti |
| b01--b17 | bitti; her bölümde özet, 14--18 alıştırma, yanıt dosyası (`yanit-bNN.tex`) |
| Kısım 0 (ortak/kuram-kurma*.tex, M0) | bitti; yanıtları ve kaynakları `ortak/kuram-kurma-yanitlar.tex` ve `-kaynaklar.tex`'ten `\input` edilir |
| ekler (A gösterim sözlüğü, B kronoloji, C kim kimdir, D yanıtlar), kaynakca | bitti |

Notlar: `notlar/bNN.md` dosyaları yazılmadı; kaynakça, kronoloji ve kim kimdir doğrudan `bolumler/ekler.tex` ve `bolumler/kaynakca.tex`'e yazıldı.
16 Aralık 2026 oturumunda eklenenler: b07 sıralı ikili ve kartezyen çarpım; b08'in büyük kısmı (kongrüans, Hasse, kafesler, topolojik sıralama, kapanış, Condorcet--Arrow); b10 kompleks sayılar ve dörtlüler; b11 Cantor 1874 kanıtı ve Liouville; b12 kardinal aritmetik, Cantor kümesi, SH; b13 sonsuz ötesi tümevarım, aritmetik, normal biçim, Goodstein, Hartogs; b14 üç okul; b15 NBG, Benacerraf, büyük kardinaller; b16 Gödel L ve Cohen; b17 Entscheidungsproblem, Church--Turing, onuncu problem, meşgul kunduz, Lucas--Penrose, kapanış; bütün özet ve alıştırmalar; ekler.

Başlangıç: 14 Aralık 2026 (zamanlanmış görev). Bitiş: 16 Aralık 2026.

## Gözden geçirilmiş sürüm, 31 Aralık 2026 — ✅ bitti, yeniden yayımlandı (421 s.)
b08'e Mirsky–Dilworth ve bağıntılar cebiri–Codd, b10'a iki örnek, b12'ye Kőnig eşitsizliği, b13'e G(4)'ün uzunluğu, Hydra ve iki şekil eklendi.
17 bölümün hepsinde en az 4 iddia web'den doğrulandı (`notlar/bNN.md` → `## Doğrulananlar`), bulunan yanlışlar düzeltildi. Kronoloji ve kim kimdir
`bolumler/ek-kronoloji-kim.tex`'e taşındı. `\ref` sonrası Türkçe ekler (97) düzeltildi. Önceki baskıda basılmayan karakterler (`DÇ`, `Kanıt`,
`Doğru`, `Ört`, `✱`) ve Şekil 14.3'teki çakışan etiket giderildi. Hata, tanımsız gönderim, 10 pt üstü taşma ve eksik glif yok.
```
== matematik-1-mantik-kumeler: 17 bölüm; ortalama KB 71.9, kanıt 239, örnek 146, şekil 45, alıştırma 273
  b01-akil-yurutme.tex                71.1 KB  kanıt 11  örnek  9  şekil  2  alıştırma 15  kutu  8  tamam
  b02-onermeler.tex                   76.8 KB  kanıt 12  örnek 10  şekil  3  alıştırma 16  kutu  8  tamam
  b03-cikarim.tex                     72.0 KB  kanıt 13  örnek 12  şekil  3  alıştırma 16  kutu  8  tamam
  b04-niceleyiciler.tex               78.6 KB  kanıt 10  örnek  6  şekil  2  alıştırma 16  kutu  8  tamam
  b05-kanit-yazmak.tex                67.6 KB  kanıt 12  örnek 12  şekil  2  alıştırma 16  kutu  8  tamam
  b06-tumevarim.tex                   70.6 KB  kanıt 12  örnek 13  şekil  3  alıştırma 16  kutu  8  tamam
  b07-kumeler.tex                     74.6 KB  kanıt 13  örnek 11  şekil  4  alıştırma 19  kutu 10  tamam
  b08-bagintilar.tex                  72.2 KB  kanıt 16  örnek 10  şekil  3  alıştırma 19  kutu  4  tamam
  b09-fonksiyonlar.tex                75.9 KB  kanıt 20  örnek  8  şekil  3  alıştırma 17  kutu  8  tamam
  b10-sayilarin-insasi.tex            72.9 KB  kanıt 18  örnek  6  şekil  2  alıştırma 18  kutu  7  tamam
  b11-sayilabilir.tex                 66.1 KB  kanıt 18  örnek  7  şekil  2  alıştırma 16  kutu  8  tamam
  b12-kardinaller.tex                 72.0 KB  kanıt 14  örnek  7  şekil  3  alıştırma 16  kutu  7  tamam
  b13-siralama-sayilari.tex           72.3 KB  kanıt 19  örnek  7  şekil  3  alıştırma 14  kutu  6  tamam
  b14-paradokslar.tex                 65.2 KB  kanıt 10  örnek  9  şekil  3  alıştırma 15  kutu  8  tamam
  b15-zfc.tex                         67.5 KB  kanıt 14  örnek  6  şekil  2  alıştırma 15  kutu  7  tamam
  b16-secim.tex                       74.6 KB  kanıt 13  örnek  6  şekil  3  alıştırma 14  kutu 10  tamam
  b17-godel-turing.tex                72.2 KB  kanıt 14  örnek  7  şekil  2  alıştırma 15  kutu  7  tamam
```
