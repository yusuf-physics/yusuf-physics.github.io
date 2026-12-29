---
title: "Bilim Lab 21 · Gaz Yasaları ve Moleküler Dinamik: Basınç Dediğimiz Şey Bir Çarpma Ortalaması"
date: 2026-12-18T00:56:00+03:00
lastmod: 2026-12-30T01:40:00+03:00
summary: "Pistonlu bir kapta yüzlerce molekül çarpışıyor; sıcaklık, basınç ve hacim canlı ölçülüyor. 14 senaryo: gaz yasaları, Dalton karışımı, Graham efüzyonu, serbest genleşme, barometrik atmosfer, Brown hareketi, ısı iletimi, yoğuşma ve kristalleşme. 20 gerçek gaz, van der Waals ve Redlich–Kwong, Türkiye’nin yükseltileriyle atmosfer ve kaynama noktası, Otto ve Carnot çevrimleri. 24 testle sınandı."
tags: ["Bilim Lab", "Kimya", "Gaz yasaları", "Simülasyon"]
category: "Uygulama"
math: true
---

> **Güncelleme (30 Aralık 2026):** Simülasyon baştan genişletildi. Artık iki tür molekül karışabiliyor (argonla helyum, neon, kripton, ksenon ya da 100 kat ağır bir parçacık); yerçekimi, ortaya delikli bir bölme ve biri sıcak biri soğuk iki duvar eklendi. Senaryolar 8’den 14’e çıktı: Dalton, Graham, serbest genleşme (Joule), barometrik atmosfer, Brown hareketi ve ısı iletimi. Fareyle molekül eklenip silinebiliyor, tek bir molekül seçilip izi izlenebiliyor; dördüncü grafik duruma göre radyal dağılım g(r), yükseklikle yoğunluk, sıcaklık profili ya da bölmeden geçişleri gösteriyor. Gaz kataloğu 7’den 20’ye, araçlar 2’den 6’ya çıktı: Z ve gerçek gaz (Redlich–Kwong), atmosfer ve yükseklik (Türkiye’den 11 yer, kaynama noktası, sıcak hava balonu), Otto ve Carnot çevrimleri, altı hesap makinesi. Deney tablosu, tarihçe, sık yapılan yanlışlar, güvenlik bölümü (karbonmonoksit, LPG, dalış), dokuz “Kendin dene” sorusu, olay günlüğü, paylaşım kodu ve geri alma da eklendi. Doğrulama testleri 14’ten 24’e çıktı.

Bir gazın basıncı, moleküllerinin duvara çarparken bıraktığı momentumun ortalamasıdır; sıcaklığı da bu moleküllerin ne kadar hızlı hareket ettiğidir. Bu simülasyonda birkaç yüz molekül, pistonlu bir kapta Newton yasalarına göre hareket ediyor. Pistonu itip kabı ısıtınca ya da molekül ekleyince gaz yasaları kendiliğinden ortaya çıkıyor. Kabı yeterince soğutursan gaz önce damlacıklara, sonra kristale dönüşüyor.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/21/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/21.jpg" alt="Ortasında delikli bir bölme olan pistonlu kap: mavi argon ve sarı helyum molekülleri sol yarıda yoğun, sağ yarıya geçenlerin çoğu helyum; sağda termometre ve basınç çubuğu, yan panelde gaz, ikinci tür ve ısı alışverişi denetimleri" loading="lazy"><figcaption>“Graham” senaryosu, 131 ps sonra: argon ve helyum aynı anda sol yarıdan başladı; delikten sağa geçenlerin çoğu, √(40/4) ≈ 3,2 kat hızlı olan helyum</figcaption></figure>
</div>

### Neler var

- **Pistonlu kap:** 2–800 molekül, hızına ya da türüne göre renkli. Piston fareyle sürüklenebilir, kaydırıcıyla ayarlanabilir ya da serbest bırakılıp sabit bir dış basınçla dengeye gelebilir. Fareyle molekül eklenip silinebiliyor; tıklanan molekülün hızı, enerjisi ve izi gösteriliyor.
- **Karışımlar:** argonun yanına helyum, neon, kripton, ksenon ya da 100 kat ağır bir parçacık; karışım oranı kaydırıcıyla değişiyor, her türün kısmi basıncı ayrı ölçülüyor.
- **Yerçekimi, bölme ve sıcaklık farkı:** yerçekimiyle moleküller yükseklikle seyrekleşiyor; ortadaki bölmenin deliği kapatılıp açılabiliyor; sol duvar sıcak, sağ duvar soğuk tutulabiliyor.
- **14 senaryo:** serbest gaz, Boyle, Charles, Gay-Lussac, Avogadro, adyabatik sıkıştırma, serbest genleşme (Joule), Dalton, Graham, barometrik atmosfer, Brown hareketi, ısı iletimi, yoğuşma ve kristalleşme.
- **Dört grafik:** türlere göre hız histogramı ve 2B Maxwell–Boltzmann eğrileri, P–A diyagramı, sıcaklık ve (kısmi) basınç zaman serileri; dördüncü grafik duruma göre radyal dağılım g(r), yükseklikle yoğunluk ve barometrik formül, duvardan duvara sıcaklık profili ya da bölmenin sağına geçenlerin oranı.
- **Hız dağılımı (3B):** 20 gerçek gazın Maxwell–Boltzmann eğrileri; en olası, ortalama ve karesel ortalama hız, ses hızı, ortalama serbest yol.
- **Van der Waals:** 20 gazdan seçilen izotermler, Maxwell eşit alan kuralıyla sıvı–buhar bölgesi, kritik nokta, doymuş buhar basıncı ve ölçülen değerlerle karşılaştırma.
- **Z ve gerçek gaz:** 14 gaz için ideal, van der Waals ve Redlich–Kwong denklemlerinden sıkıştırılabilirlik çarpanı.
- **Atmosfer ve yükseklik:** standart atmosferde basınç ve sıcaklık; Ankara, Erzurum, Erciyes, Ağrı Dağı ve Everest gibi 12 yerde suyun kaynama noktası, oksijenin kısmi basıncı ve sıcak hava balonunun kaldırma gücü.
- **Motor çevrimleri:** Otto ve Carnot çevrimlerinin P–V döngüleri, iş ve verim.
- **Hesap makineleri:** PV = nRT, birleşik gaz yasası, lastik basıncı, Graham oranı, dalış derinliği ve kısmi basınçlar, ortalama serbest yol ve yoğunluk.
- **Başvuru:** 20 gazın sabitleri (molar kütle, a, b, kritik nokta, kinetik çap, γ, kaynama noktası), sabitler ve birimler, tıklanınca kurulan 13 tarihî deney, zaman çizelgesi, sık yapılan yanlışlar ve gaz güvenliği (karbonmonoksit, LPG ve doğal gaz, basınçlı kaplar, kuru buz, düdüklü tencere, dalış).
- Dokuz “Kendin dene” sorusu, olay günlüğü, paylaşım kodu, geri alma, CSV ve görüntü indirme.

### Yöntem

Moleküller düzlemde hareket ediyor; denklemler hız Verlet yöntemiyle 0,005 τ'luk adımlarla (τ = 2,16 ps) çözülüyor, komşular hücre listesiyle bulunuyor. Etkileşim Lennard-Jones potansiyeli:

$$u(r) = 4\varepsilon\left[\left(\frac{\sigma}{r}\right)^{12} - \left(\frac{\sigma}{r}\right)^{6}\right]$$

Basınç, duvarlara aktarılan momentumun çevre ve zamana bölünmesiyle ölçülüyor; virial denklemi ayrıca hesaplanıyor. İki boyutta ideal gaz yasası ve hız dağılımı:

$$PA = NkT,\qquad f(v) = \frac{mv}{kT}\,e^{-mv^2/2kT}$$

Gerçek gazlar için van der Waals denklemi ve kritik sabitleri:

$$\left(P + \frac{a}{V_m^2}\right)(V_m - b) = RT,\qquad T_c = \frac{8a}{27Rb},\quad P_c = \frac{a}{27b^2}$$

### Doğrulama

24 test sayfada tarayıcıda yeniden çalıştırılabiliyor.

- **Enerji korunumu:** yalıtılmış Lennard-Jones gazında 40 τ boyunca enerji dalgalanması kinetik enerjinin 7,9 × 10⁻⁴'ü; adım yarıya inince 2,7 × 10⁻⁴.
- **Eşbölüşüm:** iki eksenin kinetik enerji payı 0,494 / 0,506 (beklenen 0,5 / 0,5). Isı banyosu duvarları 1,5 ε/k'de tutulan gazı 1,516'ya getiriyor.
- **Maxwell–Boltzmann:** 15 000 hız örneğinde Kolmogorov–Smirnov uzaklığı 0,0061 (%5 eşiği 0,0111).
- **Seyrek gaz basıncı:** PA/NkT duvardan 1,059, virialden 1,050; ikinci virial katsayısıyla beklenen 1,049.
- **Boyle:** alan yarıya inince basınç (sıcaklık farkı düzeltilmiş) 2,077 kat; beklenen 2,073.
- **Adyabatik sıkıştırma:** alan yarıya inince sıcaklık 2,130 kat; ideal 2B gaz için 2, moleküllerin kendi alanı hesaba katılınca 2,134.
- **Yoğuşma:** 0,35 ε/k'de moleküllerin %87'si yoğun fazda, Z = 0,06.
- **Van der Waals, CO₂:** T<sub>c</sub> = 304,1 K ve P<sub>c</sub> = 73,75 bar (NIST: 304,18 K, 73,80 bar). Kritik hacim 0,129 L/mol, ölçülen 0,092: modelin bilinen zayıf yanı. 0,9 T<sub>c</sub>'de eşit alan kuralı P/P<sub>c</sub> = 0,647 veriyor; iki fazın kimyasal potansiyelleri eşit.
- **N₂, 300 K:** karesel ortalama hız 516,8 m/s.
- **Dalton:** 100 hafif (m = 1) ve 100 ağır (m = 4) molekülün kısmi basınçlarının oranı 1,030 (beklenen 1); kısmi basınçların toplamı toplam basınca tam eşit; hafif türün kısmi basıncı ideal değerin 1,084 katı, ikinci virial katsayısıyla beklenen kadar.
- **Graham:** kütleleri 1 ve 4 olan iki türün 200 τ’daki geçiş sayıları 294 (kuram 295) ve 151 (kuram 148); oran 1,95, beklenen √4 = 2.
- **Barometrik formül:** yerçekimli seyrek gazda kütlesi 1 ve 2 olan moleküllerin ortalama yükseklikleri 16,9σ ve 9,9σ; e^(−mgy/kT) dağılımıyla beklenen 16,9σ ve 9,9σ.
- **Serbest genleşme:** yalnız itmeli gazda sıcaklık oranı 1,019 (ideal gazda 1), Lennard-Jones gazında 0,806: çekim gazı soğutuyor.
- **Isı iletimi:** duvarlar 2 ve 0,5 ε/k’de; sıcaklık profili soldan sağa tekdüze 1,78 → 1,23 → 0,62 iniyor (ortada beklenen 1,25). Uçlardaki fark duvardaki sıcaklık sıçramasından.
- **Radyal dağılım:** yoğuşmuş Lennard-Jones damlacıklarında g(r)’nin ilk tepesi 1,15σ’da (potansiyelin dibi 2<sup>1/6</sup>σ ≈ 1,12σ), yüksekliği 10.
- **Van der Waals Z<sub>c</sub>:** 3/8 = 0,375; Redlich–Kwong’da kritik noktada P/P<sub>c</sub> = 1,0000. CO₂ 320 K ve 50 bar’da Z: vdW 0,785, RK 0,769.
- **Standart atmosfer:** 11 km’de 22 633 Pa ve 216,65 K (ICAO tablosuyla aynı).
- **Kaynama noktası (Antoine):** deniz düzeyinde 100,00 °C, Ankara’da (938 m) 96,9 °C.
- **Motor çevrimleri:** Otto ve Carnot döngülerinin alanla bulunan işi ısı farkıyla 1,00000 oranında aynı; Otto verimi formülle eşleşiyor.

### Basitleştirmeler

Model iki boyutlu: 2B gazda γ = 2'dir ve hız dağılımı 3B'dekinden farklıdır; 3B sonuçlar sayfada ayrıca gösteriliyor. Birkaç yüz molekül kullanıldığı için ölçümler dalgalanıyor. Lennard-Jones kuvveti 2,5σ'da kesiliyor; bu, faz sınırlarını biraz kaydırır. Duvarlar düz ve sert. Van der Waals bir ortalama alan modelidir; kritik nokta civarında ve sıvı yoğunluğunda nicel olarak kaba sonuç verir. Atmosfer aracı standart atmosferi kullanır; gerçek basınç ve sıcaklık havaya göre değişir. Motor çevrimleri ideal: sürtünme, ısı kaybı ve gerçek yanma yok.

Kaynaklar: gaz sabitleri için CRC Handbook of Chemistry and Physics ve NIST Chemistry WebBook; kinetik çaplar Breck (1974); standart atmosfer ISO 2533 / ICAO; yükseltiler ilgili ansiklopedi maddelerinden.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
