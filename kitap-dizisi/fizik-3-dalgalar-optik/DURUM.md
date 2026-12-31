# F3 yazım durumu (oturum notu)

Kitap: **Fizik III — Titreşimler, Dalgalar ve Optik: Dalganın Hikâyesi**. Ayrıntılı plan: `notlar/PLAN.md`; yazar yönergesi: `notlar/YAZAR-YONERGESI.md`.
Hedef: ≥200 A4 sayfa. Kısım 0 ≈ 21 s, ön kısım ≈ 6 s, 16 bölüm × ≈ 13 s, ekler + kaynakça ≈ 15 s.
Derleme: `latexmk -xelatex kitap.tex`. Tek bölüm sınaması: `test-bolum.tex` (başındaki yoruma bakın).
Bir bölüm dosyası var ama burada "bitti" yazmıyorsa yarımdır: sonuna bakıp eksik kısımları (özet, alıştırmalar, yanıt dosyası, notlar/bNN.md) tamamlayın.

| Dosya | Durum |
|---|---|
| kapak, onsoz-metni | bitti |
| b01–b08 | bitti (20, 19, 19, 21, 22, 17, 16, 19 s. test; yanıt ve notlar yazıldı) |
| b09–b16 | bitti (19, 18, 21, 21, 19, 20, 20, 22 s. test) |
| yanit-bNN.tex, notlar/bNN.md | bitti (16/16) |
| ekler (A matematik, B tablolar, C kronoloji, D kim kimdir, E yanıtlar), kaynakca | bitti (kronoloji, kim kimdir ve kaynakça notlar/bNN.md'den betikle birleştirildi) |

Başlangıç: 14 Aralık 2026 (zamanlanmış görev).

**Tamamlandı ve yayımlandı: 14 Aralık 2026, 388 sayfa** (xelatex; hata, tanımsız gönderim ve 10 pt üstü taşma yok; 173 kanıt).

## Gözden geçirilmiş sürüm, 31 Aralık 2026 — ✅ bitti, yeniden yayımlandı (393 s.)
b03'e teklik önermesi, b06'ya Sabine formülü, b07'ye şokun içi eklendi; 16 bölümün hepsinde en az 4 iddia web'den doğrulandı
(`notlar/bNN.md` → `## Doğrulananlar`; yöntem `araclar/DOGRULAMA-YONERGESI.md`) ve bulunan yanlışlar düzeltildi. `\ref` sonrası 135
Türkçe ek `araclar/ref_ekleri.py` ile düzeltildi. Hata, tanımsız gönderim, 10 pt üstü taşma ve eksik glif yok.
```
== fizik-3-dalgalar-optik: 16 bölüm; ortalama KB 71.4, kanıt 178, örnek 114, şekil 49, alıştırma 217
  b01-titresim-dili.tex               69.0 KB  kanıt 15  örnek  6  şekil  3  alıştırma 13  kutu  5  tamam
  b02-normal-modlar.tex               68.3 KB  kanıt 10  örnek  6  şekil  3  alıştırma 12  kutu  6  tamam
  b03-dalga-denklemi.tex              66.2 KB  kanıt  6  örnek  7  şekil  4  alıştırma 13  kutu  6  tamam
  b04-fourier.tex                     74.1 KB  kanıt 12  örnek  6  şekil  3  alıştırma 13  kutu  4  tamam
  b05-enerji-dagilim.tex              77.1 KB  kanıt 14  örnek  7  şekil  4  alıştırma 13  kutu  7  tamam
  b06-ses.tex                         66.9 KB  kanıt  8  örnek  8  şekil  3  alıştırma 15  kutu  7  tamam
  b07-doppler-sok.tex                 67.3 KB  kanıt 10  örnek 10  şekil  3  alıştırma 14  kutu  7  tamam
  b08-huygens-ilkesi.tex              66.6 KB  kanıt  9  örnek  6  şekil  3  alıştırma 14  kutu 10  tamam
  b09-isik-nedir.tex                  69.3 KB  kanıt  6  örnek  7  şekil  3  alıştırma 13  kutu  7  tamam
  b10-fermat.tex                      66.8 KB  kanıt  9  örnek  7  şekil  3  alıştırma 14  kutu  7  tamam
  b11-mercekler.tex                   72.0 KB  kanıt 16  örnek  7  şekil  3  alıştırma 14  kutu  5  tamam
  b12-girisim.tex                     78.5 KB  kanıt 13  örnek  8  şekil  4  alıştırma 14  kutu  8  tamam
  b13-kirinim.tex                     70.1 KB  kanıt 13  örnek  8  şekil  2  alıştırma 13  kutu  6  tamam
  b14-polarizasyon.tex                74.9 KB  kanıt 13  örnek  6  şekil  2  alıştırma 14  kutu  5  tamam
  b15-optigin-sinirlari.tex           75.2 KB  kanıt 15  örnek  7  şekil  3  alıştırma 14  kutu  6  tamam
  b16-dalga-mi-parcacik-mi.tex        80.4 KB  kanıt  9  örnek  8  şekil  3  alıştırma 14  kutu  9  tamam
```
