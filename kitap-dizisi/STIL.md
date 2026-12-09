# Dizi için yazım ve dizgi kuralları

## Biçim
- XeLaTeX, `\documentclass[11pt,openany,twoside,a4paper]{book}`, ortak önsöz `ortak/onsoz.tex` (`\input` ile).
- A4, 11 pt; kenar boşlukları önsözde sabittir. Sayfa sayısını şişirmek için yazı tipi, boşluk ya da kenar oynanmaz.
- Her kitap **en az 200 sayfa**. Derledikten sonra `pdfinfo` ile kontrol edilir.
- Her fizik kitabı `\input{../ortak/model-kurma}` ile Kısım 0'la açılır.

## Her bölümün iskeleti
1. Epigraf (kısa, kaynağı belli).
2. `hikaye` kutusu: **Kim, hangi soruya, nasıl?** Bölümün konusunu doğuran tarihsel soru.
3. Kavramlar: tanımlar (`tanim`), yasalar (`yasa`), teoremler (`teorem`) ve **eksiksiz kanıtlar** (`kanit`).
4. Çözümlü örnekler (`ornek`).
5. Kutular, bölüm içine serpiştirilir:
   - `etki`: Tarihsel Etki
   - `felsefe`: Felsefi Çıkarım
   - `sasirtan`: Şaşırtan Gerçek (yerleşik bir mit ya da beklenmedik bir sonuç)
   - `modelnotu`: Model Kurma Notu (Kısım 0'daki döngünün o bölümde nasıl işlediği)
6. `ozet`: Bölümün Özeti.
7. Alıştırmalar: zorluk sırasıyla; seçilmiş yanıtlar ekte.

## Kaynak ilkesi
- Tarih ve atıflar birincil eserlere (yıl ve başlıkla) ve tanınmış ikincil kaynaklara dayanır. Emin olunamayan anekdot "söylenceye göre" diye işaretlenir ya da hiç yazılmaz.
- Alıntılar kısa tutulur ve Türkçeye çevrilir; kaynağı belirtilir.
- Her kitabın sonunda kaynakça bulunur: birincil kaynaklar, ders kitapları, bilim tarihi eserleri.

## Dil
- Türkçe, açık ve sıcak bir anlatım; okur popüler bilimden geliyor, ama kanıt atlanmaz.
- Terimlerin ilk geçtiği yerde İngilizce karşılığı parantez içinde verilir: *eylemsizlik (inertia)*.
