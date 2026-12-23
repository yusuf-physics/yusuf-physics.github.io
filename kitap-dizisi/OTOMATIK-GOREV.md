# Zamanlanmış görev: sıradaki kitabı yaz ve yayımla

Bu dosya, her gün çalışan zamanlanmış görevin izleyeceği yöntemdir. Kullanıcı (Muhammet Yusuf Aktaş) 9 Aralık 2026'da şunu istedi:
popüler bilimden fiziğe geçenler için Fizik 1-2-3'ten başlayıp ders sırasıyla bütün fizik alt alanları ve aynı koşullarla matematik
alt alanları için **her biri en az 200 sayfa** kitaplar; yalnızca formül ve tanım değil, **kim, hangi soruya karşılık, nasıl buldu ve
kanıtladı, tarihsel etkisi, felsefi çıkarımları**; kavramların ayrıntılı açıklaması; **kanıtlar eksiksiz**; kaynaklar güvenilir;
okurken şaşırtsın ve hikâyeyi de öğretsin. Her fizik kitabının başında göze çarpan "Fiziksel Model Nasıl Kurulur?" kısmı olacak.
Hepsi siteye yayımlanacak. Kullanıcı devam yolu olarak bu zamanlanmış görevi ve plandaki sırayı seçti.
**14 Aralık 2026 güncellemesi:** Kullanıcı "Her çalışmaya başlayınca bir matematik bir fizik kitabı yap" dedi. Bu yüzden her çalışma
**iki hattı birlikte** yürütür: bir fizik kitabı ve bir matematik kitabı (paralel yazarlarla, aynı oturumda).
**14 Aralık 2026 ikinci güncelleme (geçerli olan budur):** 16 paralel yazar kullanım sınırını dakikalar içinde bitirdi; kullanıcı "Sen tek kitap tek kitap yap, çok token yiyor" dedi.
Bu yüzden her çalışma **yalnızca TEK kitap** üzerinde çalışır. Kullanıcı ardından "Önce fiziği bitir, sonra matematik kitabına başla" dedi: **önce F3** (Titreşimler, Dalgalar ve Optik) bitirilip yayımlanır; F3 yayımlanana kadar matematiğe dokunulmaz. Sonra matematik hattına geçilir (önce M0, sonra M1). Ondan sonra hatlar kitap kitap sırayla değişir.
**16 Aralık 2026 güncellemesi:** Kullanıcı "Fizikte sırada F2, sonra F4 ve devamı sırasıyla gitsin" dedi. Fizik hattı F2, F4, F5, F6, … sırasıyla ilerler; hiçbir fizik kitabı atlanmaz. (F2 o gün kullanıcının isteğiyle canlı oturumda sürdürüldü.)
**22 Aralık 2026 güncellemesi — KALİTE (geçerli olan budur):** Kullanıcı şunu yazdı: "Günde tek kitap yapmanın nedeni
çıkartabildiğin en kaliteli iş olmasını istemem. ... Kaliteyi düşürdüysen kalite düşmüş kitapları tekrar ele al." Ölçüm
(`python3 araclar/olc.py`) F4 ve M2'nin F3/M1 düzeyinin yaklaşık yarısında, F1'in daha da altında, F2'nin biraz altında
kaldığını gösterdi. Bu yüzden:
- **Çıta:** Başvuru kitapları F3 ve M1'dir. Her bölüm `araclar/olc.py` çıtasını geçmelidir (≥55 KB .tex, ≥6 çözümlü örnek,
  ≥2 şekil (fizikte hedef 3), ≥6 kanıt (kanıt içermeyen tarih ağırlıklı bölümler dışında), ≥12 alıştırma, ≥4 kutu) ve test
  derlemesinde **en az 18 sayfa** olmalıdır. Yayımlamadan önce `araclar/olc.py` çıktısı DURUM.md'ye yazılır; çıtanın altındaki
  bölüm varsa kitap yayımlanmaz.
- **Doğrulama:** Her bölümde en az 4 tarih/sayı/anekdot web aramasıyla doğrulanır ve `notlar/bNN.md` sonuna `## Doğrulananlar`
  (iddia — kaynak URL) olarak yazılır.
- **Acele yok:** Bir çalışmada kitap bitmezse kalite düşürülmez; kitap 🔄 bırakılır, DURUM.md'ye kalan iş yazılır, sonraki
  çalışma sürdürür. Bitirme hızı hiçbir zaman ölçüt değildir.
- **Yeniden ele alma sırası (kendi hatlarında yeni kitaplardan ÖNCE; hatlar yine kitap kitap değişir):** Fizik hattı
  F4 (plan: `fizik-4-modern-fizik/notlar/DERINLESTIRME.md`) → F1 → F2, sonra F5. Matematik hattı M2, sonra M3. Derinleştirilen
  kitap SERI-PLANI tablosunda 🔄 olarak işaretlidir, dolayısıyla adım 4'teki ``🔄 varsa sürdür'' kuralı onu seçer; bir
  derinleştirme bitince kitabı yeniden ✅ yap ve aynı hattın sıradaki derinleştirmesini (F1, sonra F2) 🔄 yap.
  Her biri bir ``kitap'' sayılır (çalışma başına tek kitap kuralı geçerli). Mevcut metin silinmez, genişletilir; eksik örnek,
  şekil, kanıt ve doğrulamalar eklenir; bitince PDF ve yazılar (sayfa/kanıt sayıları) güncellenip yeniden yayımlanır.
  M2, F1 ve F2 için çalışma, kendi DERINLESTIRME.md planını olc.py çıktısına göre önce yazar. Sıra `SERI-PLANI.md`'deki
  ``Yeniden ele alınacaklar'' tablosundadır. 
**23 Aralık 2026 güncellemesi — HER ÇALIŞMADA BİR DÜZELTME + BİR YENİ KİTAP (geçerli olan budur):** Kullanıcı şunu yazdı:
"Şöyle yap, her akşam bir düzeltme yap ve her akşam yeni bir kitap yaz. Böylece yeni kitap sekanslarımız da uzamamış olur."
Bir akşamdaki düzeltme payı olarak da "her akşam bir kitabın tamamı"nı seçti. Bu yüzden her çalışma iki iş yapar:
(1) **Düzeltme:** ``Yeniden ele alınacaklar'' tablosundaki bitmemiş ilk kitap (sıra: F4 → F1 → F2) o çalışmada baştan sona
derinleştirilip yeniden yayımlanır. (2) **Yeni kitap:** hatlar kitap kitap değişir; son yeni kitap F4 idi, sıradakiler M3, F5, M4,
F6, … Kalite çıtası ve doğrulama kuralları aynen geçerlidir; bir iş bitmezse kalite düşürülmez, 🔄 bırakılır. M2'nin düzeltmesi
23 Aralık'taki canlı oturumda kullanıcının isteğiyle bitirilir. Zamanlanmış görevin istemi de bu kurala göre güncellendi.
**23 Aralık 2026 güncellemesi — İKİ İŞ (geçerli olan budur; zamanlanmış görevin istemi de buna göre güncellendi):** Kullanıcı
``Her akşam bir düzeltme yap ve her akşam yeni bir kitap yaz. Böylece yeni kitap sekanslarımız da uzamamış olur. ... zaten çok uzatma.''
dedi ve bir akşamdaki düzeltme payı olarak bir kitabın tamamını seçti. Her çalışma: (1) **Düzeltme:** ``Yeniden ele alınacaklar''
tablosundaki bitmemiş ilk kitabı baştan sona derinleştirip yeniden yayımlar (M2 23 Aralık'ta bitirildi; sıra F4 → F1 → F2);
(2) **Yeni kitap:** hatlar kitap kitap değişerek sıradaki yeni kitabı yazıp yayımlar (son yeni kitap F4; sıra M3, F5, M4, F6, …).
Yeniden ele alma artık yeni kitapları bekletmez. Kalite çıtası aynen geçerlidir; bir çalışmada iş bitmezse biten yayımlanır,
bitmeyen 🔄 bırakılır. Bölüm derinleştirmeleri sırayla, aynı anda en çok bir yazar alt ajanıyla yapılabilir
(örnek yönerge: `matematik-2-analiz-1/notlar/DERINLESTIRME-YONERGESI.md`).
**Paralel yazar (alt ajan) yığını açma:** bölümleri sırayla yaz, aynı anda en çok bir yazar alt ajanı (ya da hiç). Her bölümden sonra commit ve push.

## Her çalışmada

1. **Depo:** `yusuf-physics/yusuf-physics.github.io` deposunu yazma (push) erişimiyle ekle ve klonla.
2. **Araçlar:** `apt-get update && apt-get install -y --no-install-recommends texlive-lang-european` (Türkçe heceleme). xelatex, latexmk, TeX Gyre Pagella gerekir.
3. **Eşzamanlı oturum denetimi:** `kitap-dizisi/AKTIF-OTURUM.md`'yi hem `main` hem `kitap-dizisi-taslak` dalında oku. Son **12 saat** içinde
   tarihlenmiş bir üstlenme satırı varsa, o satırdaki kitaplara ve dosyalara **dokunma** (başka bir oturum yazıyor). Kendi üstlendiğin kitapları
   bu dosyaya (taslak dalında) tarih ve oturum adresiyle ekle; kitap bitince ya da oturum sonunda kendi satırlarını sil. 12 saatten eski satırlar
   geçersizdir; o kitabı devralabilirsin.
4. **Sıradaki iş — iki hat:**
   - **Fizik hattı:** fizik tablosunda durumu 🔄 olan ve başka oturumca üstlenilmemiş kitap varsa onu sürdür; yoksa fizik tablosundaki ilk ⏳ kitabı al (F2, F3, …, F23).
   - **Matematik hattı:** matematik tablosunda durumu 🔄 olan ve üstlenilmemiş kitap varsa onu sürdür; yoksa matematik tablosundaki ilk ⏳ kitabı al (M0, M1, …, M18).
   Taslak `kitap-dizisi-taslak` dalında olabilir; ilgili klasördeki `DURUM.md`'ye bak. Aldığın kitabın durumunu 🔄 yap.
   Kullanım sınırı oturumu yarıda kesebilir (12 Aralık çalışması böyle düştü): işi küçük parçalara böl ve sık sık it.
5. **Yazım:** `kitap-dizisi/STIL.md`'ye ve F1'in (`kitap-dizisi/fizik-1-mekanik/`) yapısına birebir uy:
   - `\documentclass[11pt,openany,twoside,a4paper]{book}` + `\input{../ortak/onsoz}`; kapak, künye, "Okura" önsözü, içindekiler.
   - Fizik kitapları: `\setcounter{part}{-1}\setcounter{chapter}{-1}\input{../ortak/model-kurma}` ile Kısım 0.
   - Matematik kitapları: M0'ın planı `kitap-dizisi/m0-kuram-kurma/PLAN.md`'dedir (taslak dalında). M0 kitabı yazılırken `kitap-dizisi/ortak/kuram-kurma.tex` (≈20 s., "Matematiksel Kuram Nasıl Kurulur?": aksiyom, tanım, teorem, kanıt, karşı örnek, soyutlama, genelleme; Öklid, Hilbert, Gödel, Bourbaki örnekleriyle; göze çarpan `buyukmodel` kutuları) yazılır ve M0 bu kısmın tek başına baskısıdır (en az 20 sayfa yeterli, çünkü F0 gibi bir giriş kısmıdır). Diğer bütün matematik kitapları bununla açılır.
   - Her bölüm: epigraf, `hikaye` kutusu, tanım/teorem/**eksiksiz kanıt**, çözümlü örnekler, `etki`/`felsefe`/`sasirtan`/`modelnotu` kutuları, `ozet`, alıştırmalar. Ekler: matematik/formül özeti, sabitler, kronoloji, kim kimdir, seçilmiş yanıtlar (sayısal yanıtları hesaplayarak doğrula), kaynakça (birincil eserler + ders kitapları + bilim tarihi; yıl, dergi, cilt, sayfa).
   - Tarih ve atıflarda yalnızca emin olunan bilgiler; şüpheli anekdotları "anlatılır/söylenceye göre" diye işaretle ya da yazma. Belirsiz tarih ve sayıları web aramasıyla doğrula.
   - Alıntılar kısa, Türkçeye çevrilmiş ve kaynaklı. Telifli metinlerden uzun alıntı yapma.
   - Bölümleri ayrı dosyalara yaz (`bolumler/bNN-ad.tex`), her bölümden sonra derle ve `DURUM.md`'yi güncelle; ara ara `kitap-dizisi-taslak` dalına it (yarıda kalırsa sonraki çalışma sürdürür).
6. **Denetim:** `latexmk -xelatex kitap.tex` (ya da xelatex ×3). `pdfinfo` ile **en az 200 sayfa** (kenar boşluğu, yazı tipi ya da aralık oynanmadan). 200'ün altındaysa yayımlama; anlamlı içerik ekle (daha fazla kanıt, örnek, bölüm). Tanımsız gönderim (`??`) ve 10 pt'den büyük taşan kutu kalmamalı. Şekilli birkaç sayfayı görüntüye çevirip gözle bak.
7. **Yayım** (yalnızca kitap tamamsa; iki hattın kitapları birbirinden bağımsız yayımlanır):
   - PDF'yi `static/<Ad>.pdf` olarak kopyala (ASCII dosya adı, ör. `Fizik_2_Elektrik_ve_Manyetizma.pdf`).
   - `content/tr/posts/<slug>.md` ve `content/en/posts/<slug>.md`: F1 yazılarındaki front matter biçimi (`title`, `date`, `summary`, `tags`, `category`, `pdf`, `pdfPages`, `math: true`), içerik özeti, bölüm listesi (**`date` gelecekte olmasın:** Hugo gelecek tarihli yazıyı derlemez; UTC'de henüz gelmemiş bir günse `2026-12-15T01:00:00+03:00` gibi saat dilimli yazın ve yayımdan sonra sayfanın açıldığını denetleyin), "Bu kitap, yapay zekâ (Claude) yardımıyla hazırlanmıştır." / EN: "(Full text in Turkish.)".
   - `content/tr/posts/formulun-hikayesi-dizisi.md` tablosunda satırı bağlantı + "Yayımlandı (N s.)" yap; EN sayfasında "Published" tablosuna ekle.
   - `SERI-PLANI.md`'de durumu ✅ ve sayfa sayısıyla güncelle.
   - `main`'e commit ve push (GitHub Actions siteyi yayımlar). Commit mesajında oturumun kendi atıf kurallarına uy.
8. **Özet:** Her iki hat için yayımlanan ya da ilerletilen kitabın adı, sayfa sayısı ya da ilerlemesi, sitedeki adresi (`https://yusuf-physics.github.io/posts/<slug>/`) ve hattın sıradaki kitabı.

Kullanıcıya soru sorma; karar gereken yerde plana ve F1'deki örneğe göre makul olanı seç ve özette belirt.
