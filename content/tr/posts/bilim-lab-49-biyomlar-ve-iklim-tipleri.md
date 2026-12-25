---
title: "Bilim Lab 49 · Biyomlar ve İklim Tipleri: On İki Aydan Bir Manzaraya"
date: 2026-12-26T01:40:00+03:00
summary: "48 gerçek istasyonun 1991–2020 aylık normalleri (16'sı Türkiye'den): adım adım Köppen–Geiger karar ağacı, Whittaker biyom diyagramı, Walter–Lieth iklim diyagramı, iklimograf, dünya ve Türkiye haritası. İklimi ısıt, kurut, yükselt ya da öbür yarımküreye taşı; kendi iklimini çiz. Köppen faz haritası, Kaçkar'dan Kilimanjaro'ya yükseklik kuşakları, ısınma senaryosu, Thornthwaite su dengesi, Holdridge yaşam bölgeleri ve iklim bulmacası. 21 testle sınandı."
tags: ["Bilim Lab", "Coğrafya", "İklim", "Simülasyon"]
category: "Uygulama"
math: true
---

Bir yerin yalnızca on iki aylık ortalama sıcaklığı ve on iki aylık yağışı, orada yağmur ormanı mı, maki mi, step mi, tayga mı yoksa tundra mı olacağını büyük ölçüde söyler. Wladimir Köppen 1900'de bitki örtüsü haritalarına bakarak bu sınırları birkaç sıcaklık ve yağış eşiğine indirdi; sistem bugün hâlâ kullanılıyor. Bu laboratuvarda 48 gerçek istasyonun iklimini sınıflandırabilir, biyom haritasına yerleştirebilir, iklim diyagramını elle yeniden çizebilir, bir dağa tırmanabilir ya da dünyayı ısıtıp sınıfların nasıl kaydığını izleyebilirsin.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/49/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/49.jpg" alt="Whittaker biyom diyagramı: yatayda yıllık ortalama sıcaklık, dikeyde yıllık yağış; tundra, tayga, ılıman orman, maki, çöl, savan ve yağmur ormanı renkli alanlar. 48 istasyon Köppen renkleriyle noktalar halinde; Londra'dan çıkan bir ok 4 °C ısınmış Londra'yı gösteriyor. Yan panelde Köppen sınıfı Cfa, yıllık ortalama 15,7 °C ve yıllık yağış 615 mm" loading="lazy"><figcaption>Whittaker diyagramı ve “Londra +4 °C” senaryosu: bütün aylar 4 °C ısınınca Londra Cfb'den Cfa'ya geçiyor</figcaption></figure>
</div>

### Neler var

- **Altı görünüm:** Whittaker biyom diyagramı (bütün istasyonlar, değişikliğin oku); Walter–Lieth iklim diyagramı (kurak ve nemli dönemler, 100 mm üstü yağış, donlu aylar; karşılaştırma istasyonu kesikli); eşit dikdörtgen dünya haritası; Türkiye haritası ve 16 istasyonun sınıfları; Köppen karar ağacında seçili iklimin yolu ve her eşikteki değerler; iklimograf (aylık sıcaklık-yağış döngüsü).
- **İklimi değiştir:** bütün aylara sıcaklık ekle ya da çıkar, yağışı çarpanla ölçekle, istasyonu yükselt (6,5 °C/km, isteğe bağlı orografik yağış artışı) ya da öbür yarımküreye taşı. Köppen, Whittaker, Holdridge, Thornthwaite su dengesi, UNEP kuraklık indeksi, de Martonne indeksi, kıtasallık, yağış rejimi ve vejetasyon dönemi anında hesaplanır. En benzer beş istasyon listelenir.
- **Kendi iklimini çiz:** iklim diyagramında her ayın sıcaklık ve yağış noktasını sürükle; sınıf anında güncellenir.
- **On iki hazır senaryo:** Akdeniz iklimi (İzmir ve San Francisco), Rize ile Erzurum (dağın iki yüzü), İç Anadolu stebi, muson, sıcak çölden buz çölüne, tayga ve tundra, Ankara'yı yükselt, Londra +4 °C, Sidney'i kuzeye taşı, ekvatorda yükseklik, sınırdaki istasyon Trabzon, Kilimanjaro'ya tırmanış.
- **Grafikler:** kıtasallık (yıllık sıcaklık farkı ve enlem), seçili enlemde gün uzunluğu, 48 istasyonun ana gruplarının senaryoyla değişimi.
- **Araçlar:** Köppen faz haritası (sıcaklık değişimi × yağış çarpanı düzleminde sınıflar; tıklayınca uygulanır); Kaçkar, Toroslar, Erciyes, Kilimanjaro ve And Dağları için yükseklik kuşakları, ağaç sınırı ve ısınmayla kayma; bütün istasyonlar için ısınma ve yağış senaryosu (Akdeniz havzası seçeneğiyle); toprak kapasitesi ayarlanabilen Thornthwaite–Mather su dengesi ve aylık tablo; adı gizli istasyonun iklim diyagramından sınıfını bulma bulmacası.
- **Başvuru:** aranabilen ve sıralanabilen istasyon tablosu (her biri kaynağına bağlı); 25 Köppen sınıfının ölçütleri, bitki örtüsü ve bu sayfadaki örnekleri; kuraklık eşiğinin hesabı ve öbür indeksler; Türkiye'nin altı iklim bölgesi; dokuz Whittaker biyomu; tarihçe; sık yapılan yanlışlar. On bir bölümlük teori, sekiz “Kendin dene” sorusu, paylaşım kodu, CSV ve görüntü indirme.

### Model

Köppen–Geiger sınıflandırması Peel ve arkadaşlarının (2007) ölçütleriyle yapılır. Kurak grubun (B) sınırı sıcaklığa ve yağışın mevsimine bağlıdır:

$$P_{\text{eşik}} = 2\,\bar T + \begin{cases}0 & \text{yağışın }\ge\%70\text{'i kışın}\\ 28 & \text{yağışın }\ge\%70\text{'i yazın}\\ 14 & \text{öbür durumlarda}\end{cases}\qquad P < 10\,P_{\text{eşik}} \Rightarrow \text{B}.$$

Sonra en sıcak ayın 10 °C'nin altında olup olmadığı (E), en soğuk ayın 18 °C'yi aşıp aşmadığı (A) ve 0 °C'yi aşıp aşmadığı (C ya da D) sorulur; yaz ya da kış kuraklığı ve yaz sıcaklığı ikinci ve üçüncü harfleri verir. Potansiyel evapotranspirasyon Thornthwaite yöntemiyle hesaplanır:

$$I=\sum_{i=1}^{12}\Big(\frac{T_i}{5}\Big)^{1{,}514},\qquad \mathrm{PET}_i = 16\Big(\frac{10\,T_i}{I}\Big)^{a}\,\frac{N_i}{12}\,\frac{d_i}{30}\ \text{mm},$$

burada $N_i$ gün uzunluğu, $d_i$ ayın gün sayısı ve $a$, $I$'nın üçüncü dereceden bir polinomudur. Toprak nemi Thornthwaite–Mather yöntemiyle aylık olarak izlenir. Biyomlar, Ricklefs'in (2008) Whittaker diyagramının sayısallaştırılmış çokgenleriyle (R paketi plotbiomes) belirlenir. Rakımla sıcaklık 6,5 °C/km düşer.

### Doğrulama

- **Sınıflandırma:** sınırdan uzak 18 istasyonun hepsinde Wikipedia'daki Köppen sınıfı bulunur (Manaus Am, Kahire BWh, Londra Cfb, Moskova Dfb, Pekin Dwa, Konya BSk, Rize Cfa, Vostok EF, Utqiagvik ET…). Sidney'in ayları altı ay kaydırılıp kuzeye taşınınca sınıfı değişmez (Cfa). Yakutsk 1991–2020 normalleriyle Dfc, 1,2 °C daha soğukla Dfd çıkar.
- **Gün uzunluğu:** ekvatorda ekinoks 12,00 saat; 41° K'de 21 Haziran'da 14,95 saat (analitik değerle aynı); kutup dairesinde 24 saat.
- **Su dengesi:** Thornthwaite'in iki formülü 26,5 °C'de %3 içinde birleşir (133,2 ve 136,5 mm/ay); Londra'nın yıllık PET'i 687 mm (literatürde 650–700 mm); 48 istasyonun hepsinde yıllık yağış, gerçek buharlaşma ile su fazlasının toplamına 1 mm içinde eşit.
- **Öbür indeksler:** Ankara için de Martonne indeksi 18,3 (yarı kurak); Gorczyński kıtasallığı Yakutsk'ta 89, Londra'da 8,7; Manaus'un Holdridge biyosıcaklığı 27,4 °C (tropikal kuşak); Antalya 1000 m yükseltilince 6,5 °C soğur; Kaçkar profili kıyıdan zirveye C → D → E.
- **Senaryolar:** +2 °C'de 48 istasyondan 6'sının sınıfı değişir (Ankara Csa → BSk, Moskova Dfb → Dfa, Tahran BSk → BSh, Dakar BSh → BWh…). Ankara için faz haritasında 12 farklı sınıf vardır. 21 testin hepsi sayfanın içinden de çalıştırılabilir.

Kaynaklar: istasyon normalleri Wikipedia iklim tablolarından alındı (Türkiye için kaynak [Meteoroloji Genel Müdürlüğü](https://www.mgm.gov.tr/) 1991–2020 normalleri; her istasyonun bağlantısı sayfadaki tabloda); Peel, Finlayson ve McMahon, [Updated world map of the Köppen–Geiger climate classification](https://hess.copernicus.org/articles/11/1633/2007/) (2007); Beck ve ark., [Present and future Köppen–Geiger climate classification maps](https://www.nature.com/articles/sdata2018214) (2018); [plotbiomes](https://github.com/valentinitnelav/plotbiomes) (Whittaker çokgenleri); Thornthwaite (1948); Holdridge (1947); [Natural Earth](https://www.naturalearthdata.com/) ülke sınırları.

### Basitleştirmeler

Yaz ve kış kuzey yarımkürede nisan–eylül ve ekim–mart olarak alınır; ekvatora çok yakın istasyonlarda (Nairobi, Quito) bu ayrım yapaydır. C ile D arasında 0 °C sınırı kullanılır; Köppen'in özgün −3 °C eşiğiyle bazı istasyonlar farklı sınıflanır. Whittaker çokgenleri mevsimselliği görmez. Thornthwaite PET yalnız sıcaklığa ve gün uzunluğuna dayanır; rüzgârı, nemi ve ışınımı görmez. Isınma bütün aylara ve bütün istasyonlara eşit uygulanır; gerçekte kışlar, kutuplar ve kıta içleri daha hızlı ısınır. Dağ profillerindeki bitki kuşakları genel ders kitabı bilgileridir; Erciyes, Kilimanjaro ve And profilleri yakındaki bir istasyonun verisinden türetilir. Bazı istasyonlarda tabloda yalnız yağmur verilir; Moskova verisi 2009–2018 ortalamasıdır; ABD istasyonları °F ve inçten çevrildi; istasyon rakımları ve koordinatları yaklaşıktır.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
