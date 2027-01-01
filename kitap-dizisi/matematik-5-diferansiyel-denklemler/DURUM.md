# M5 yazım durumu (oturum notu)

Kitap: **Diferansiyel Denklemler: Değişimin Hikâyesi**. Ayrıntılı plan: `notlar/PLAN.md`.
Yazar alt ajanı yönergesi: `notlar/YAZAR-YONERGESI.md` (bir ajana TEK bölüm; aynı anda en çok bir yazar).
Tek bölüm sınaması (kitap-dizisi dizininden): `bash araclar/derle.sh matematik-5-diferansiyel-denklemler N`.
Bütün kitap: `kitap.tex`'in başındaki komut (kum havuzu yüzünden kitap-dizisi dizininden `\input@path` ile; her geçişten önce
çıktı dizinindeki eski .pdf/.log/.out silinir).

**Durum: 🔄 yazılıyor.** Başlangıç 1 Ocak 2027 (zamanlanmış görev).

| Dosya | Durum |
|---|---|
| notlar/PLAN.md, notlar/YAZAR-YONERGESI.md, kitap.tex, m5-makrolar.tex, test-bolum.tex | bitti (1 Ocak) |
| kapak (y'=x−y² eğim alanı, python ile RK4 çözüm eğrileri) | bitti, derlendi ve görsel olarak denetlendi (1 Ocak) |
| onsoz-metni | bölümler bitince yazılacak |
| b01--b15 | aşağıdaki tabloya bakın |
| ekler, kaynakca | kitap bitince `python3 araclar/ekleri_olustur.py matematik-5-diferansiyel-denklemler --yaz` |

## Bölümler

| Bölüm | KB | örnek | şekil | kanıt | alıştırma | kutu | test s. | doğrulama | durum |
|---|---|---|---|---|---|---|---|---|---|
| b01-degisimin-dili | 84,3 | 9 | 3 | 9 | 17 | 5 | 23 | 12 | ✅ 1 Ocak (Newton anagramı 24 Ekim 1676, Leibniz–Huygens 1691, Scala graduum caloris 1701, Malthus 1798, Verhulst 1838/1845, Pearl–Reed 1920, Libby 1949 ve 5568/5730, Torricelli 1643; ayrılabilir BDP teoremi, özerk denklemler ve kararlılık, lojistik, Torricelli kabında geçmişin belirsizliği) |
| b02-dogrusal-birinci-mertebe | 69,7 | 12 | 3 | 11 | 15 | 5 | 21 | 8 | ✅ 1 Ocak (Jacob Bernoulli 1695, Leibniz 1696, Johann 1697, Riccati 1720/1724, Teorell 1937, von Bertalanffy 1938, Liouville 1841; integral çarpanı ve global teorem, sabitin değişimi, tanklar ve ilaç bölmeleri, RC devresi, limit hız, kalıcı rejim, Bernoulli, Riccati ve çapraz oran) |
| b03-tam-denklemler-egriler | 72,3 | 8 | 3 | 12 | 15 | 6 | 21 | 10 | ✅ 1 Ocak (Galileo 1638, Jungius 1669, Haziran 1691 zincir eğrisi çözümleri, Johann'ın 29 Eylül 1718 Montmort mektubu, Haziran 1696 meydan okuması, Newton'un 29 Ocak 1697 gecesi, ex ungue leonem, Clairaut 1734 ve 1739–40, Horologium 1673; Perrault'nun saati anlatılır; tamlık ölçütü, integral çarpanları, homojen denklemler, Clairaut ve zarf, dik yörüngeler, zincir eğrisi, traktris, brakistokron) |

## Kalan iş
b04–b15, önsöz, ekler, bütün kitabın derlenmesi ve denetimi, yayım.
