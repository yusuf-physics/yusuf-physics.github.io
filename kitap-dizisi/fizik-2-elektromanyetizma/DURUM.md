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

## Derinleştirme (2. sürüm), 31 Aralık 2026 — ✅ bitti, yeniden yayımlandı
Plan, bölüm bölüm öneriler ve ilerleme tablosu: `notlar/DERINLESTIRME.md`; yazar yönergesi (az token kipi): `notlar/DERINLESTIRME-YONERGESI.md`.
Başlangıç ölçümü (31 Aralık, ilk sürüm): ortalama 47,7 KB/bölüm; 152 kanıt, 98 örnek, 51 şekil, 251 alıştırma; çıtayı geçen 3/19.
19 bölümün her biri tek bölümlük yazar alt ajanıyla (aynı anda tek ajan, az token kipi; bölüm başına 110–190 bin token) derinleştirildi;
b03 yalnızca doğrulandı (metin değişmedi). Her bölümün `notlar/bNN.md` dosyasında `## Doğrulananlar` (en az 4 iddia — URL) var.
Ekler `python3 araclar/ekleri_birlestir.py fizik-2-elektromanyetizma --yaz` ile birleştirildi (kronoloji +104, kim kimdir +58,
kaynakça +109; bir yinelenen Treatise kaydı ve bir yinelenen kronoloji satırı elle silindi). `\ref`'ten sonraki 64 Türkçe ek, bütün
kitabın .aux'undaki gerçek numaralara göre ses uyumuna getirildi (ör. ``Önerme~12.5'e''). b12'deki Helmholtz şeklinde pgfplots
lejantının boş yazı tipine bastığı ``0.1pt'' kılavuz çizgileri `\draw` ile çizilerek giderildi.
Bütün kitap: **447 sayfa** (ilk sürüm 338); hata, tanımsız gönderim, 10 pt üstü taşma ve eksik glif yok; `numara_denetle.py`: sorunlu 0.

`araclar/olc.py` (31 Aralık, 2. sürüm):
```
== fizik-2-elektromanyetizma: 19 bölüm; ortalama KB 67.0, kanıt 221, örnek 146, şekil 82, alıştırma 295
  b01-yuk.tex                         76.7 KB  kanıt  6  örnek  6  şekil  4  alıştırma 14  kutu  9  tamam
  b02-coulomb.tex                     73.4 KB  kanıt  6  örnek  7  şekil  3  alıştırma 14  kutu  7  tamam
  b03-alan.tex                        70.0 KB  kanıt  8  örnek  7  şekil  4  alıştırma 14  kutu  7  tamam
  b04-gauss.tex                       70.4 KB  kanıt 13  örnek  7  şekil  5  alıştırma 16  kutu  5  tamam
  b05-potansiyel.tex                  66.0 KB  kanıt 12  örnek  6  şekil  5  alıştırma 15  kutu  6  tamam
  b06-potansiyel-kurami.tex           68.7 KB  kanıt 14  örnek  8  şekil  4  alıştırma 17  kutu  6  tamam
  b07-kondansator.tex                 67.3 KB  kanıt  9  örnek 10  şekil  5  alıştırma 15  kutu  6  tamam
  b08-dielektrik.tex                  64.9 KB  kanıt 11  örnek  9  şekil  5  alıştırma 16  kutu  5  tamam
  b09-akim.tex                        69.0 KB  kanıt 13  örnek  6  şekil  4  alıştırma 16  kutu  8  tamam
  b10-dc-devre.tex                    62.3 KB  kanıt 19  örnek  8  şekil  6  alıştırma 19  kutu  5  tamam
  b11-manyetik-alan.tex               74.0 KB  kanıt  8  örnek  9  şekil  6  alıştırma 16  kutu  9  tamam
  b12-biot-savart.tex                 59.2 KB  kanıt 15  örnek  9  şekil  4  alıştırma 17  kutu  4  tamam
  b13-faraday.tex                     66.1 KB  kanıt  8  örnek  7  şekil  4  alıştırma 13  kutu  7  tamam
  b14-induktans.tex                   63.3 KB  kanıt 15  örnek 10  şekil  4  alıştırma 16  kutu  5  tamam
  b15-ac.tex                          65.8 KB  kanıt  9  örnek  6  şekil  3  alıştırma 14  kutu  6  tamam
  b16-madde-manyetizma.tex            66.1 KB  kanıt 16  örnek  9  şekil  4  alıştırma 18  kutu  6  tamam
  b17-maxwell.tex                     65.2 KB  kanıt 12  örnek  6  şekil  4  alıştırma 16  kutu  8  tamam
  b18-dalgalar.tex                    60.8 KB  kanıt 15  örnek  9  şekil  4  alıştırma 15  kutu  6  tamam
  b19-gorelilik-koprusu.tex           63.8 KB  kanıt 12  örnek  7  şekil  4  alıştırma 14  kutu  7  tamam
```

**31 Aralık 2026: 2. sürüm yayımlandı (447 s.).** Adres: https://yusuf-physics.github.io/posts/fizik-2-elektrik-ve-manyetizma/ (PDF, TR/EN yazılar ve dizi sayfası güncellendi; GitHub Actions başarılı, sayfa ve PDF açılıyor). Sıradaki: M5 Diferansiyel Denklemler (yeni kitap).
