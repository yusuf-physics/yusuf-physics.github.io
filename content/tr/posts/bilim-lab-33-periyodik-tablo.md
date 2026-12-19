---
title: "Bilim Lab 33 · Etkileşimli Periyodik Tablo: Elementlerin Düzeni Nereden Geliyor?"
date: 2026-12-20T02:10:00+03:00
summary: "118 elementi iyonlaşma enerjisine, yarıçapa, elektronegatifliğe ya da keşif yılına göre renklendir; elektron dizilimlerini kabuk kabuk gör, sıcaklığı değiştirip hangi elementlerin eridiğini izle ve Mendeleev'in 1869'da bildiği tabloya geri dön."
tags: ["Bilim Lab", "Kimya", "Periyodik tablo", "Simülasyon"]
category: "Uygulama"
math: true
---

Periyodik tablo, ezberlenecek bir kutu dizisi değil, atomların içindeki elektronların düzeninin bir haritasıdır. Elementleri atom numarasına göre dizdiğinde benzer özellikler belli aralıklarla geri gelir, çünkü en dıştaki elektronların sayısı ve dizilişi tekrar eder. Bu simülasyonda 118 elementi istediğin özelliğe göre renklendirebilir, herhangi birinin elektronlarını kabuklar ve orbital kutuları hâlinde görebilir, sıcaklığı değiştirip elementlerin erimesini izleyebilir ve tabloyu Mendeleev'in 1869'da bildiği hâline geri sarabilirsin.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/33/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/33.jpg" alt="Element ailelerine göre renklendirilmiş periyodik tablo: alkali metaller kırmızı, geçiş metalleri mavi, halojenler sarı, soygazlar mor; sağda demir seçili, elektron kabukları ve 3d orbital kutuları çizili" loading="lazy"><figcaption>Element aileleri görünümü. Sağda seçili elementin elektron kabukları, en dıştaki alt kabukların orbital kutuları ve ölçülen özellikleri</figcaption></figure>
</div>

### Neler var

- **13 renklendirme:** element ailesi, blok (s, p, d, f), oda sıcaklığındaki hâl, atom yarıçapı, birinci iyonlaşma enerjisi, elektronegatiflik, elektron ilgisi, etkin çekirdek yükü, atom kütlesi, yoğunluk, erime ve kaynama noktası, keşif yılı.
- **Element kartı:** elektron kabukları, en dıştaki alt kabukların orbital kutuları (Hund kuralına göre), elektron dizilimi ve Madelung kuralından ayrılan dizilimlerin açıklaması; ölçülen özellikler ve Slater kurallarıyla yapılan tahminler.
- **Sıcaklık sürgüsü:** 0–6000 K arasında her elementin 1 atm'deki hâli (katı, sıvı, gaz).
- **Zaman sürgüsü:** 1650'den bugüne, o yıla kadar bulunmuş elementler; Mendeleev'in 1869 tablosu.
- **Üç grafik:** seçili özelliğin atom numarasına göre değişimi; ölçülen iyonlaşma enerjisi ile Slater tahmini; Slater ve Clementi–Raimondi etkin çekirdek yükleri.
- **Mol kütlesi hesaplayıcı:** parantezli ve hidratlı formüller (Ca3(PO4)2, CuSO4·5H2O) için mol kütlesi ve kütlece yüzdeler.
- Klavyeyle gezinme (ok tuşları), hazır senaryolar, CSV ve görüntü indirme.

### Model

Elektronlar alt kabuklara n + l değerine göre, eşitlikte küçük n önce olmak üzere yerleştirilir (Madelung kuralı). Bir elektronun gördüğü etkin çekirdek yükü Slater kurallarıyla hesaplanır:

$$Z^* = Z - S,\qquad E \approx -13{,}6\ \text{eV}\sum_i \left(\frac{Z_i^*}{n_i^*}\right)^2$$

İyonlaşma enerjisi tahmini, atomun ve bir elektronunu kaybetmiş iyonun bu enerjileri arasındaki farktır. Ölçülen değerler (kütle, dizilim, iyonlaşma enerjisi, elektronegatiflik, yarıçap, yoğunluk, erime ve kaynama noktası) PubChem'in periyodik tablo verisinden, keşif yılları bu veriden ve tarihsel kaynaklardan alındı.

### Doğrulama

- **Veri bütünlüğü:** 118 elementin hepsinde dizilimdeki elektron sayısı atom numarasına eşit. Atom kütlesinin sırayı bozduğu çiftler Ar–K, Co–Ni ve Te–I; Mendeleev'in kimyaya bakarak yer değiştirdiği çiftler bunlar.
- **Madelung kuralı:** kurala uymayan 19 element (Cr, Cu, Nb, Mo, Ru, Rh, Pd, Ag, La, Ce, Gd, Pt, Au, Ac, Th, Pa, U, Np, Cm) bilinen istisnalar listesiyle aynı.
- **Hidrojen:** indirgenmiş kütleyle Bohr modeli 13,5983 eV veriyor; NIST değeri 13,598 eV.
- **Etkin çekirdek yükü:** Z = 1–36 için Slater değerleri Clementi ve Raimondi'nin (1963) Hartree–Fock hesaplarından ortalama 0,84 farklı, korelasyon 0,92; oksijenin 2p elektronu için 4,55 (Hartree–Fock 4,45).
- **İyonlaşma enerjisi tahmini:** 1. ve 2. dönemde ortalama hata %10–12, ağır atomlarda %40–70. Bu Slater kurallarının bilinen sınırıdır ve grafikte açıkça görünür.
- **Eğilimler:** iyonlaşma enerjisi her dönemde soygazda en büyük, alkali metalde en küçük; elektronegatiflik en büyük flüorda (3,98), en küçük fransiyumda (0,70).
- **Hâller:** 298 K'de yalnızca brom ve cıva sıvı; 11 element gaz.
- **Mol kütleleri:** su 18,015, karbondioksit 44,009, glikoz 180,156, CuSO4·5H2O 249,691, kalsiyum fosfat 310,180, kafein 194,194 g/mol; PubChem'le aynı.

### Basitleştirmeler

Elektron dizilimleri ve Slater kuralları göreli etkileri ve elektronlar arası karmaşık etkileşimleri hesaba katmaz; bu yüzden ağır atomlarda tahminler kabadır. Erime ve kaynama noktaları 1 atm içindir; karbon gibi süblimleşen elementler ve kaynama noktası ölçülmemiş ağır elementler yaklaşık gösterilir. 100'den büyük atom numaralı elementlerin özelliklerinin çoğu ölçülmemiştir ya da tahmindir.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
