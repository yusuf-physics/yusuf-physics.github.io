# M3 yazım durumu (oturum notu)

Kitap: **Analiz II: Akışın Hikâyesi (Çok Değişkenli ve Vektör Analizi)**. Ayrıntılı plan: `notlar/PLAN.md`.
Yazar alt ajanı yönergesi: `notlar/YAZAR-YONERGESI.md` (bir ajana TEK bölüm; aynı anda en çok bir yazar).
Tek bölüm sınaması (kitap-dizisi dizininden): `bash araclar/derle.sh matematik-3-analiz-2 N`.
Bütün kitap: `kitap.tex`'in başındaki komut (kum havuzu yüzünden kitap-dizisi dizininden `\input@path` ile; her geçişten önce
çıktı dizinindeki eski .pdf/.log/.out silinir).

**Durum: 🔄 yazılıyor** (başlangıç 25 Aralık 2026, zamanlanmış görev).

| Dosya | Durum |
|---|---|
| notlar/PLAN.md, notlar/YAZAR-YONERGESI.md, kitap.tex, m3-makrolar.tex, test-bolum.tex | bitti (25 Aralık) |
| kapak, onsoz-metni | bitti (önsözdeki hikâye listesi bölümler bitince denetlenecek) |
| b01--b15 | aşağıdaki tabloya bakın |
| ekler (ek-ozet, kronoloji, kim kimdir, yanıtlar), kaynakca | kitap bitince notlardan birleştirilecek |

## Bölümler

| Bölüm | KB | örnek | şekil | kanıt | alıştırma | kutu | test s. | doğrulama | durum |
|---|---|---|---|---|---|---|---|---|---|
| b01-vektorler | 82,3 | 10 | 3 | 23 | 17 | 7 | 23 | 8+ | ✅ 25 Aralık (Hamilton, Grassmann, Gibbs–Tait; Cauchy–Schwarz, normlar, işlemci normu T1.13, determinant ve hacim T1.22) |
| b02-topoloji | 75,2 | 13 | 3 | 22 | 16 | 7 | 19 | 7+ | ✅ 25 Aralık (Cantor–Heine, Genocchi–Peano; BW T2.8, Heine–Borel T2.9, süreklilik T2.12, uç değer T2.15, Heine–Cantor T2.17, normların denkliği T2.18, bağlantılılık T2.21–22) |

## Kalan iş (sıradaki çalışma buradan sürdürür)
1. Tabloda olmayan bölümleri sırayla yaz (her biri bir yazar alt ajanıyla, `notlar/YAZAR-YONERGESI.md`).
2. Bütün bölümler bitince: `bolumler/ek-ozet.tex` (notlardaki `## Özet için`), `bolumler/ekler.tex` (kronoloji, kim kimdir,
   yanıtlar: `../ortak/kuram-kurma-yanitlar` + `yanit-b01..b15`) ve `bolumler/kaynakca.tex`'i (`../ortak/kuram-kurma-kaynaklar`
   dahil) notlardan birleştir (M2'nin `ekler.tex`/`kaynakca.tex` biçimi); önsözü denetle; bütün kitabı derle (≥200 s., tanımsız
   gönderim yok); `araclar/olc.py` çıktısını buraya yaz; yayımla.
