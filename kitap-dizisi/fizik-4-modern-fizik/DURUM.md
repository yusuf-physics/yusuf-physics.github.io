# F4 yazım durumu (oturum notu)

Kitap: **Fizik IV — Modern Fizik: Kuantumun ve Göreliliğin Hikâyesi**. Plan: `notlar/PLAN.md`; yazım kuralları F3'teki
`../fizik-3-dalgalar-optik/notlar/YAZAR-YONERGESI.md` ile aynıdır (dizin adları F4'e göre).
Hedef: ≥200 A4 sayfa. Derleme: `latexmk -xelatex kitap.tex`. Tek bölüm sınaması: `test-bolum.tex`.
Bir bölüm dosyası var ama burada "bitti" yazmıyorsa yarımdır: sonuna bakıp eksik kısımları tamamlayın.

| Dosya | Durum |
|---|---|
| kapak, onsoz-metni | bitti |
| b01 | derinleştirildi (27 s. test, olc.py tamam; 24 Aralık) |
| b02 | derinleştirildi (22 s. test, olc.py tamam; 24 Aralık) |
| b03 | derinleştirildi (25 s. test, olc.py tamam; 24 Aralık) |
| b04 | derinleştirildi (21 s. test, olc.py tamam; 24 Aralık) |
| b05 | derinleştirildi (24 s. test, olc.py tamam; 24 Aralık) |
| b06 | derinleştirildi (20 s. test, olc.py tamam; 24 Aralık) |
| b07 | derinleştirildi (22 s. test, olc.py tamam; 24 Aralık) |
| b08 | derinleştirildi (19 s. test, olc.py tamam; 24 Aralık) |
| b09 | derinleştirildi (23 s. test, olc.py tamam; 24 Aralık) |
| b10 | derinleştirildi (21 s. test, olc.py tamam; 24 Aralık) |
| b11 | derinleştirildi (23 s. test, olc.py tamam; 24 Aralık) |
| b12 | derinleştirildi (19 s. test, olc.py tamam; 24 Aralık) |
| b13 | derinleştirildi (20 s. test, olc.py tamam; 24 Aralık) |
| b14 | derinleştirildi (19 s. test, olc.py tamam; 24 Aralık) |
| b15 | derinleştirildi (20 s. test, olc.py tamam; 24 Aralık) |
| b16 | derinleştirildi (18 s. test, olc.py tamam; 24 Aralık) |
| ekler (A matematik, B sabitler ve tablolar, C kronoloji, D kim kimdir, E yanıtlar), kaynakca | bitti (kronoloji, kim kimdir ve kaynakça notlar/bNN.md'den betikle birleştirildi) |

Başlangıç: 21 Aralık 2026, 22:58 UTC (zamanlanmış görev).

**İlk sürüm yayımlandı: 22 Aralık 2026, 242 sayfa** (xelatex ×3; hata, tanımsız gönderim ve 10 pt üstü taşma yok; 115 kanıt, 16 bölüm).

**2. SÜRÜM TAMAM ve yayımlandı (24 Aralık 2026): 428 sayfa** (A4, 11 pt; xelatex, hata, tanımsız gönderim ve 10 pt üstü taşma yok). İlk sürüm 22 Aralık'ta 242 sayfaydı. 16 bölümün hepsi `araclar/olc.py` çıtasını geçiyor; test derlemelerinde 18–27 sayfa. Bölüm bölüm eklenenler ve doğrulama sayıları: `notlar/DERINLESTIRME.md` (İlerleme tablosu). Yazar yönergesi: `notlar/DERINLESTIRME-YONERGESI.md`.

Ekler: kronoloji (321 satır), kim kimdir (179 kişi) ve kaynakça (383 madde), `notlar/bNN.md`'deki `## Ek kronoloji`, `## Ek kim kimdir` ve `## Kaynakça` satırlarından `python3 araclar/ekleri_birlestir.py fizik-4-modern-fizik --yaz` ile eklendi (yalnızca eksik olanlar). Bölümler arası sabit numaralar (Teorem/Lemma/Örnek/Alıştırma N.M) bütün kitabın PDF metnine karşı betikle denetlendi: sorun yok. Ortak düzeltme: `ortak/onsoz.tex`'teki `\birim` içinde `\mu` artık doğru (µ) çıkıyor (önce "¯" çıkıyordu; bütün kitapları etkiler).

`araclar/olc.py` (24 Aralık, yayım öncesi):
```
== fizik-4-modern-fizik: 16 bölüm; ortalama KB 81.5, kanıt 222, örnek 139, şekil 73, alıştırma 330
  b01-postulatlar.tex                100.0 KB  kanıt 14  örnek  7  şekil  4  alıştırma 21  kutu  9  tamam
  b02-uzay-zaman.tex                  82.4 KB  kanıt 15  örnek 10  şekil  6  alıştırma 21  kutu  8  tamam
  b03-goreli-dinamik.tex              94.4 KB  kanıt 20  örnek 14  şekil  5  alıştırma 24  kutu  7  tamam
  b04-atomlar-gercek-mi.tex           86.0 KB  kanıt 14  örnek 10  şekil  5  alıştırma 23  kutu  7  tamam
  b05-kara-cisim.tex                  91.5 KB  kanıt 16  örnek  7  şekil  6  alıştırma 20  kutu  8  tamam
  b06-isik-kuantumu.tex               74.1 KB  kanıt 11  örnek 11  şekil  4  alıştırma 20  kutu  7  tamam
  b07-rutherford.tex                  83.1 KB  kanıt 10  örnek  9  şekil  4  alıştırma 21  kutu  6  tamam
  b08-bohr.tex                        67.0 KB  kanıt 10  örnek  9  şekil  4  alıştırma 20  kutu  5  tamam
  b09-madde-dalgalari.tex             92.5 KB  kanıt 16  örnek 11  şekil  4  alıştırma 21  kutu  7  tamam
  b10-schrodinger.tex                 76.3 KB  kanıt 17  örnek  7  şekil  4  alıştırma 22  kutu  7  tamam
  b11-bir-boyut.tex                   91.2 KB  kanıt 20  örnek  7  şekil  6  alıştırma 21  kutu  7  tamam
  b12-tunelleme.tex                   73.3 KB  kanıt 10  örnek  9  şekil  6  alıştırma 19  kutu  6  tamam
  b13-belirsizlik.tex                 73.8 KB  kanıt 12  örnek  7  şekil  4  alıştırma 22  kutu  5  tamam
  b14-hidrojen.tex                    74.3 KB  kanıt 15  örnek  7  şekil  4  alıştırma 20  kutu  6  tamam
  b15-cekirdek.tex                    74.2 KB  kanıt 13  örnek  8  şekil  3  alıştırma 17  kutu  9  tamam
  b16-fisyon-fuzyon.tex               69.1 KB  kanıt  9  örnek  6  şekil  4  alıştırma 18  kutu  8  tamam
```

İlk sürümün notu (22 Aralık): **Derinleştirme gerekiyor (22 Aralık 2026):** İlk sürüm F3 çıtasının altında (bkz. `notlar/DERINLESTIRME.md`, `../araclar/olc.py`).
Sıradaki çalışma bu kitabı bölüm bölüm derinleştirir; bitirilen bölümleri buraya "derinleştirildi (N s. test, olc.py tamam)" diye yazın.
