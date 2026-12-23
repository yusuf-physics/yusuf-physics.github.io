# M2 yazım durumu (oturum notu)

Kitap: **Analiz I: Limitin Hikâyesi (Tek Değişkenli Analiz)**. Ayrıntılı plan: `notlar/PLAN.md`.
Derleme: `latexmk -xelatex kitap.tex` (ya da xelatex ×3). Tek bölüm sınaması: `test-bolum.tex` (başındaki yoruma bakın).

**Durum: 2. SÜRÜM TAMAM ve yayımlandı (23 Aralık 2026), 435 sayfa (A4, 11 pt).** İlk sürüm 21 Aralık'ta 257 sayfaydı. Bütün kitap temiz derleniyor (hata ve tanımsız gönderim yok). Derinleştirme planı ve bölüm tablosu: `notlar/DERINLESTIRME.md`.

`araclar/olc.py` (23 Aralık, yayım öncesi):
```
== matematik-2-analiz-1: 15 bölüm; ortalama KB 76.2, kanıt 255, örnek 179, şekil 66, alıştırma 361
  b01-tuketme.tex                     77.9 KB  kanıt 15  örnek  9  şekil  5  alıştırma 23  kutu  9  tamam
  b02-reel-sayilar.tex                63.4 KB  kanıt 17  örnek 12  şekil  3  alıştırma 21  kutu  7  tamam
  b03-diziler.tex                     57.4 KB  kanıt 18  örnek 14  şekil  3  alıştırma 21  kutu  6  tamam
  b04-seriler.tex                     57.7 KB  kanıt 21  örnek 10  şekil  4  alıştırma 20  kutu  7  tamam
  b05-fonksiyon-limit.tex             82.6 KB  kanıt 13  örnek 13  şekil  5  alıştırma 28  kutu 10  tamam
  b06-sureklilik.tex                  78.2 KB  kanıt 23  örnek 13  şekil  4  alıştırma 25  kutu  8  tamam
  b07-turev.tex                       84.9 KB  kanıt 15  örnek 17  şekil  6  alıştırma 28  kutu  8  tamam
  b08-ortalama-deger.tex              64.5 KB  kanıt 17  örnek 11  şekil  4  alıştırma 24  kutu  7  tamam
  b09-taylor.tex                      70.9 KB  kanıt 11  örnek 12  şekil  4  alıştırma 22  kutu  6  tamam
  b10-riemann-integrali.tex           76.4 KB  kanıt 17  örnek 12  şekil  4  alıştırma 25  kutu  6  tamam
  b11-temel-teorem.tex                83.5 KB  kanıt 19  örnek 13  şekil  5  alıştırma 27  kutu  8  tamam
  b12-genellestirilmis-integral.tex   85.0 KB  kanıt 18  örnek 11  şekil  5  alıştırma 27  kutu  7  tamam
  b13-duzgun-yakinsaklik.tex          71.7 KB  kanıt 15  örnek 14  şekil  4  alıştırma 21  kutu  6  tamam
  b14-kuvvet-serileri.tex             81.6 KB  kanıt 24  örnek  9  şekil  5  alıştırma 24  kutu  7  tamam
  b15-canavarlar.tex                 107.1 KB  kanıt 12  örnek  9  şekil  5  alıştırma 25  kutu  8  tamam
```
İlk sürümün notu: Plan ve bölüm bölüm ilerleme: `notlar/DERINLESTIRME.md`.
İlk sürüm: Derleme temiz: hata yok, tanımsız gönderim yok, taşan kutu yok.
155 kanıt, 244 alıştırma, 69 çözümlü örnek, 15 şekil.

| Dosya | Durum |
|---|---|
| kapak, onsoz-metni | bitti |
| b01--b15 | bitti; her bölümde özet, 14--18 alıştırma, yanıt dosyası (`yanit-bNN.tex`) |
| Kısım 0 (ortak/kuram-kurma*.tex, M0) | M1 ile ortak; yanıtları ve kaynakları `ortak/kuram-kurma-yanitlar.tex` ve `-kaynaklar.tex`'ten |
| ekler (A tanım/teorem/formül özeti `ek-ozet.tex`, B kronoloji, C kim kimdir, D yanıtlar), kaynakca | bitti |

Ekler ve kaynakça, `notlar/bNN.md` dosyalarından `/tmp` altındaki bir betikle birleştirildi (kronolojide yinelenen satırlar elle ayıklandı;
sayfa numarasından emin olunmayan makalelerde sayfa numarası silindi). Yeniden üretmek gerekirse notlar güncellenip birleştirme elle yapılabilir.

Mantıksal sıra notu: $e^x$, $\ln$, $\sin$, $\cos$ ve $\pi$ Bölüm 14'te kuvvet serileriyle kesin olarak kurulur; daha önceki bölümler
bunları yalnızca örneklerde kullanır (Bölüm 12'deki Gamma kısmı, $e^{-t}$'nin Bölüm 14'te kanıtlanan özelliklerini açıkça belirterek kullanır).

Başlangıç ve bitiş: 21 Aralık 2026 (zamanlanmış görev, tek oturum).

## Derinleştirme (23 Aralık 2026'dan beri; plan ve bölüm tablosu: `notlar/DERINLESTIRME.md`)

**İlerleme (23 Aralık, zamanlanmış görev):** b01, b02, b03, b04 derinleştirildi; dördü de `araclar/olc.py` çıtasını geçiyor ve test
derlemesinde 22, 18, 18, 18 sayfa. Bütün kitap temiz derleniyor: **285 sayfa** (ilk sürüm 257), hata, tanımsız gönderim ve taşan kutu yok.
(Bu not 23 Aralık gecesine aittir; kitap aynı gün b05--b15 de derinleştirilerek tamamlandı ve yayımlandı.)

`araclar/olc.py` çıktısı (23 Aralık, derinleştirilen bölümler):
```
b01-tuketme.tex        77.7 KB  kanıt 15  örnek  9  şekil 5  alıştırma 23  kutu 9  tamam
b02-reel-sayilar.tex   63.4 KB  kanıt 17  örnek 12  şekil 3  alıştırma 21  kutu 7  tamam
b03-diziler.tex        57.4 KB  kanıt 18  örnek 14  şekil 3  alıştırma 21  kutu 6  tamam
b04-seriler.tex        57.7 KB  kanıt 21  örnek 10  şekil 4  alıştırma 20  kutu 7  tamam
```

**Kalan iş (sıradaki çalışma buradan sürdürür):**
1. b05--b15'i `notlar/DERINLESTIRME.md`'deki öneriler ve çıtaya göre derinleştir (her biri ≥55 KB, ≥6 örnek, ≥2 şekil, ≥6 kanıt,
   ≥12 alıştırma, ≥4 kutu, test derlemesinde ≥18 s., ≥4 web doğrulaması). b05 için yalnızca uzunluk eksik (örnek/şekil/kanıt yeterli).
2. (Tamamlandı, 23 Aralık canlı oturum: b04'ün doğrulamaları yapıldı; Raabe testinin tarihi 1834 olarak düzeltildi.)
3. Bütün bölümler bitince: kronoloji, kim kimdir ve kaynakçayı `notlar/bNN.md`'lerden (her birinin sonundaki ``Ek kronoloji'', ``Ek kim kimdir''
   ve kaynakça eklemeleri dâhil) yeniden birleştir; `ek-ozet.tex`'e yeni teoremleri (Theon, sarmal, Liu Hui, Dirichlet yaklaşımı, Q(t),
   Cauchy ortalama, Stolz--Cesàro, daralma ilkesi, AGM, Kronecker, Raabe, Euler çarpımı, Erdős, sonsuz çarpımlar\dots) ekle; önsözdeki
   sayıları güncelle; kitabı derle; PDF'yi ve TR/EN yazılarını (sayfa/kanıt sayıları) güncelleyip main'e yeniden yayımla; SERI-PLANI'de M2'yi ✅ yap
   ve matematik hattının sıradaki işini (M3) aç.

**Derleme notu:** Bu ortamda xelatex bir kum havuzunda çalışıyor ve yalnızca çalışma dizinini görüyor; `../ortak` erişilemez. Bu yüzden
derlemeyi `kitap-dizisi` dizininden `\input@path` ile yapın (ayrıntı `notlar/DERINLESTIRME.md`). Çıktı dizininde eski PDF varsa
xelatex yenisini geri getirmeyebilir; her çalıştırmadan önce `kitap.pdf`/`test-bolum.pdf`, `.log`, `.out` dosyalarını silin.

**Bölümler arası sabit numaralar:** Bölümler birbirine `\ref` vermez; numaraları elle yazar. Bir bölüme teorem eklenince öbür
bölümlerdeki sabit numaralar kayar. 23 Aralık'ta düzeltilenler: b03 ve b05'te ``Lemma~2.4'' → ``Lemma~2.5'' (supremumun $\eps$
karakterizasyonu), b03'te ``Teorem~2.12'' → ``Teorem~2.16'' (AO--GO). Hâlâ sabit numara içerenler: b06 (Teorem~5.1, 5.4), b12 (Alıştırma~11.10),
yanit-b08 (Alıştırma~7.4), yanit-b10 (Teorem~10.6), yanit-b13 (Teorem~13.8). İlgili bölüm (b05, b07, b10, b11, b13) derinleştirilirken
bu numaraları `test-bolum.aux` dosyasından denetleyip güncelleyin.
