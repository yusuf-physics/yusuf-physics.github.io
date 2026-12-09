# Zamanlanmış görev: sıradaki kitabı yaz ve yayımla

Bu dosya, her gün çalışan zamanlanmış görevin izleyeceği yöntemdir. Kullanıcı (Muhammet Yusuf Aktaş) 9 Aralık 2026'da şunu istedi:
popüler bilimden fiziğe geçenler için Fizik 1-2-3'ten başlayıp ders sırasıyla bütün fizik alt alanları ve aynı koşullarla matematik
alt alanları için **her biri en az 200 sayfa** kitaplar; yalnızca formül ve tanım değil, **kim, hangi soruya karşılık, nasıl buldu ve
kanıtladı, tarihsel etkisi, felsefi çıkarımları**; kavramların ayrıntılı açıklaması; **kanıtlar eksiksiz**; kaynaklar güvenilir;
okurken şaşırtsın ve hikâyeyi de öğretsin. Her fizik kitabının başında göze çarpan "Fiziksel Model Nasıl Kurulur?" kısmı olacak.
Hepsi siteye yayımlanacak. Kullanıcı devam yolu olarak bu zamanlanmış görevi ve plandaki sırayı seçti.

## Her çalışmada

1. **Depo:** `yusuf-physics/yusuf-physics.github.io` deposunu yazma (push) erişimiyle ekle ve klonla.
2. **Araçlar:** `apt-get update && apt-get install -y --no-install-recommends texlive-lang-european` (Türkçe heceleme). xelatex, latexmk, TeX Gyre Pagella gerekir.
3. **Sıradaki iş:** `kitap-dizisi/SERI-PLANI.md`'de durumu 🔄 olan kitap varsa onu sürdür (taslak `kitap-dizisi-taslak` dalında olabilir; ilgili klasördeki `DURUM.md`'ye bak). Yoksa tablolarda yukarıdan aşağı ilk ⏳ olanı al: önce fizik tablosu (F2, F3, …, F23), sonra matematik tablosu (M0, M1, …, M18). Durumunu 🔄 yap.
4. **Yazım:** `kitap-dizisi/STIL.md`'ye ve F1'in (`kitap-dizisi/fizik-1-mekanik/`) yapısına birebir uy:
   - `\documentclass[11pt,openany,twoside,a4paper]{book}` + `\input{../ortak/onsoz}`; kapak, künye, "Okura" önsözü, içindekiler.
   - Fizik kitapları: `\setcounter{part}{-1}\setcounter{chapter}{-1}\input{../ortak/model-kurma}` ile Kısım 0.
   - Matematik kitapları: M0 kitabı yazılırken `kitap-dizisi/ortak/kuram-kurma.tex` (≈20 s., "Matematiksel Kuram Nasıl Kurulur?": aksiyom, tanım, teorem, kanıt, karşı örnek, soyutlama, genelleme; Öklid, Hilbert, Gödel, Bourbaki örnekleriyle; göze çarpan `buyukmodel` kutuları) yazılır ve M0 bu kısmın tek başına baskısıdır (en az 20 sayfa yeterli, çünkü F0 gibi bir giriş kısmıdır). Diğer bütün matematik kitapları bununla açılır.
   - Her bölüm: epigraf, `hikaye` kutusu, tanım/teorem/**eksiksiz kanıt**, çözümlü örnekler, `etki`/`felsefe`/`sasirtan`/`modelnotu` kutuları, `ozet`, alıştırmalar. Ekler: matematik/formül özeti, sabitler, kronoloji, kim kimdir, seçilmiş yanıtlar (sayısal yanıtları hesaplayarak doğrula), kaynakça (birincil eserler + ders kitapları + bilim tarihi; yıl, dergi, cilt, sayfa).
   - Tarih ve atıflarda yalnızca emin olunan bilgiler; şüpheli anekdotları "anlatılır/söylenceye göre" diye işaretle ya da yazma. Belirsiz tarih ve sayıları web aramasıyla doğrula.
   - Alıntılar kısa, Türkçeye çevrilmiş ve kaynaklı. Telifli metinlerden uzun alıntı yapma.
   - Bölümleri ayrı dosyalara yaz (`bolumler/bNN-ad.tex`), her bölümden sonra derle ve `DURUM.md`'yi güncelle; ara ara `kitap-dizisi-taslak` dalına it (yarıda kalırsa sonraki çalışma sürdürür).
5. **Denetim:** `latexmk -xelatex kitap.tex` (ya da xelatex ×3). `pdfinfo` ile **en az 200 sayfa** (kenar boşluğu, yazı tipi ya da aralık oynanmadan). 200'ün altındaysa yayımlama; anlamlı içerik ekle (daha fazla kanıt, örnek, bölüm). Tanımsız gönderim (`??`) ve 10 pt'den büyük taşan kutu kalmamalı. Şekilli birkaç sayfayı görüntüye çevirip gözle bak.
6. **Yayım** (yalnızca kitap tamamsa):
   - PDF'yi `static/<Ad>.pdf` olarak kopyala (ASCII dosya adı, ör. `Fizik_2_Elektrik_ve_Manyetizma.pdf`).
   - `content/tr/posts/<slug>.md` ve `content/en/posts/<slug>.md`: F1 yazılarındaki front matter biçimi (`title`, `date`, `summary`, `tags`, `category`, `pdf`, `pdfPages`, `math: true`), içerik özeti, bölüm listesi, "Bu kitap, yapay zekâ (Claude) yardımıyla hazırlanmıştır." / EN: "(Full text in Turkish.)".
   - `content/tr/posts/formulun-hikayesi-dizisi.md` tablosunda satırı bağlantı + "Yayımlandı (N s.)" yap; EN sayfasında "Published" tablosuna ekle.
   - `SERI-PLANI.md`'de durumu ✅ ve sayfa sayısıyla güncelle.
   - `main`'e commit ve push (GitHub Actions siteyi yayımlar). Commit mesajında oturumun kendi atıf kurallarına uy.
7. **Özet:** Yayımlanan kitabın adı, sayfa sayısı, sitedeki adresi (`https://yusuf-physics.github.io/posts/<slug>/`) ve sıradaki kitap.

Kullanıcıya soru sorma; karar gereken yerde plana ve F1'deki örneğe göre makul olanı seç ve özette belirt.
