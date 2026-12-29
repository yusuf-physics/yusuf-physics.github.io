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

## Derinleştirme (2. sürüm), 29 Aralık 2026 — ✅ bitti, yeniden yayımlandı
Plan ve bölüm bölüm ilerleme tablosu: `notlar/DERINLESTIRME.md`; yazar yönergesi (az token kipi dahil): `notlar/DERINLESTIRME-YONERGESI.md`.
`ekler.tex` bölündü (`ek-kronoloji-kim.tex`, `yanit-b00.tex`…`yanit-b15.tex`), `test-bolum.tex` eklendi. b01–b08 tam yönergeyle
(bölüm başına 250–330 bin token), b09–b15 kullanıcının isteğiyle az token kipinde (125–160 bin token) yazıldı. Ekler
`python3 araclar/ekleri_birlestir.py fizik-1-mekanik --yaz` ile birleştirildi (kronoloji +147, kim kimdir +105, kaynakça +140);
kronoloji sırası MÖ/yüzyıl tarihlerini doğru sıralayacak biçimde düzeltildi, Unicode üst/alt simgeler matematiğe çevrildi.
Bütün kitap: **369 sayfa** (ilk sürüm 210), hata, tanımsız gönderim, 10 pt üstü taşma ve eksik glif yok.

`araclar/olc.py` (29 Aralık, 2. sürüm):
```

== fizik-1-mekanik: 15 bölüm; ortalama KB 68.0, kanıt 185, örnek 121, şekil 58, alıştırma 241
  b01-olcme.tex                       70.7 KB  kanıt  9  örnek  7  şekil  4  alıştırma 17  kutu  8  tamam
  b02-matematik.tex                   75.0 KB  kanıt 17  örnek 11  şekil  4  alıştırma 18  kutu  7  tamam
  b03-aristoteles-galileo.tex         71.5 KB  kanıt 12  örnek  6  şekil  4  alıştırma 15  kutu 10  tamam
  b04-kinematik.tex                   68.9 KB  kanıt 15  örnek 12  şekil  5  alıştırma 18  kutu  5  tamam
  b05-newton.tex                      73.4 KB  kanıt  9  örnek  7  şekil  4  alıştırma 16  kutu  7  tamam
  b06-uygulamalar.tex                 72.3 KB  kanıt 14  örnek 11  şekil  4  alıştırma 17  kutu  7  tamam
  b07-enerji.tex                      66.8 KB  kanıt 11  örnek 12  şekil  3  alıştırma 17  kutu  4  tamam
  b08-momentum.tex                    66.8 KB  kanıt 19  örnek  7  şekil  3  alıştırma 18  kutu  6  tamam
  b09-donme.tex                       59.9 KB  kanıt 15  örnek  7  şekil  3  alıştırma 15  kutu  5  tamam
  b10-acisal-momentum.tex             64.0 KB  kanıt 13  örnek  7  şekil  5  alıştırma 15  kutu  4  tamam
  b11-statik.tex                      61.9 KB  kanıt 12  örnek  7  şekil  4  alıştırma 13  kutu  5  tamam
  b12-kutlecekim.tex                  65.5 KB  kanıt 10  örnek  6  şekil  3  alıştırma 14  kutu  8  tamam
  b13-salinimlar.tex                  63.8 KB  kanıt  9  örnek  7  şekil  5  alıştırma 17  kutu  4  tamam
  b14-akiskanlar.tex                  62.6 KB  kanıt 11  örnek  7  şekil  4  alıştırma 18  kutu  7  tamam
  b15-newtondan-sonra.tex             76.8 KB  kanıt  9  örnek  7  şekil  3  alıştırma 13  kutu  4  tamam
```
