# M2 yazım durumu (oturum notu)

Kitap: **Analiz I: Limitin Hikâyesi (Tek Değişkenli Analiz)**. Ayrıntılı plan: `notlar/PLAN.md`.
Derleme: `latexmk -xelatex kitap.tex` (ya da xelatex ×3). Tek bölüm sınaması: `test-bolum.tex` (başındaki yoruma bakın).

**Durum: İLK SÜRÜM yayımlandı (21 Aralık 2026, 257 s.); 23 Aralık'tan beri DERİNLEŞTİRİLİYOR (🔄).** Plan ve bölüm bölüm ilerleme: `notlar/DERINLESTIRME.md`.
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
