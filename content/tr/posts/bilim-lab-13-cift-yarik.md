---
title: "Bilim Lab 13 · Çift Yarık Deneyi: Tek Tek Düşen Parçacıklar Nasıl Saçak Çizer?"
date: 2026-12-17T00:40:00+03:00
lastmod: 2026-12-26T02:00:00+03:00
summary: "Işık, elektron, nötron, helyum atomu ve büyük molekülleri iki yarıktan tek tek gönder: her biri ekranda tek bir noktaya düşer, binlercesi girişim saçaklarını çizer. Hangi yol dedektörü saçakları siler, kuantum silgisi geri getirir. Kendi yarık perdeni kur; beyaz ışığı, uyumu, faz kaydırıcıyı ve Talbot halısını dene. 28 testle sınandı."
tags: ["Bilim Lab", "Fizik", "Kuantum", "Optik", "Simülasyon"]
category: "Uygulama"
math: true
---

> **Güncelleme (26 Aralık 2026):** Simülasyon genişletildi. Artık yarık perdesini kendin kurabilirsin: yarık ekle, sürükle, genişlet, her birinin geçirgenliğini ve fazını ayarla. Faz kaydırıcı, kaynağın boyutu (uzaysal uyum), tayf genişliği ve beyaz ışık, kuantum silgisi, helyum atomu ve 25 kDa molekül eklendi. Hazır düzenek sayısı 7’den 18’e çıktı (Carnal–Mlynek 1991 ve Fein 2019 dahil). Beş yeni araç var: madde dalgası hesap makinesi, Talbot halısı, parametre tarayıcı, uyum grafikleri ve silgi eğrileri. Ayrıca katmanlar, olay günlüğü, paylaşım kodu, zaman çizelgesi, sık yapılan yanlışlar ve sabitler tablosu eklendi. Doğrulama testleri 13’ten 28’e çıktı.

Kuantum mekaniğinin en ünlü deneyi: parçacıklar iki ince yarığa birer birer gönderilir. Her biri ekranda tek bir noktaya düşer, ama binlercesi birikince açık ve koyu saçaklar belirir; sanki her parçacık bir dalga gibi iki yarıktan birden geçmiştir. Yarıklara "hangi yoldan geçti?" diye bakan bir dedektör koyunca saçaklar kaybolur. Bu simülasyonda bunu ışıkla, elektronla, nötronla ve 60 karbon atomlu moleküllerle deneyebilirsin.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/13/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/13.jpg" alt="Solda iki yarıktan geçen beyaz ışığın gri tonlu dalga şeması, sağda karanlık dedektör ekranında her biri kendi renginde 11.500 foton: merkezde beyaz, yanlarda renkli ve dışa doğru silinen saçaklar. Yan panelde saçak aralığı 3,30 mm, görünürlük 0,734 ve uyum uzunluğu yaklaşık 1 µm" loading="lazy"><figcaption>“Beyaz ışık” düzeneği: her foton kendi renginde; merkez saçak beyaz, birkaç saçak sonra renkler karışıp desen siliniyor</figcaption></figure>
</div>

### Neler var

- **Parçacık birikimi:** parçacıklar ekrana tek tek düşer; gönderme hızı saniyede birden on binlere ayarlanabilir. Ekranın yanında kuramın beklediği dağılım, isteğe bağlı olarak zarf ve saçak numaraları çizilir.
- **Altı parçacık türü:** ışık (dalga boyu rengiyle), elektron (göreli de Broglie dalga boyu), nötron, helyum atomu, C₆₀ ve 25 000 u’luk molekül. Yarık sayısı (1–10), aralığı, genişliği ve ekran uzaklığı ayarlanabilir.
- **Kendi yarık perden:** düzenli dizi yerine perdeyi kendin kur. Boş yere tıklayınca yarık eklenir; yarık sürüklenir, kenarından genişletilir; seçili yarığın genlik geçirgenliği ve fazı (cam levha) ayarlanır, kopyalanır, silinir; geri al.
- **Işığın kalitesi:** 1. yarıkta faz kaydırıcı (desen φ/2π saçak kayar), kaynağın açısal boyutu (van Cittert–Zernike uyumu; θ = λ/d’de saçaklar söner), tayf genişliği (LED, lazer) ve 400–700 nm beyaz ışık. Beyaz ışıkta her foton ekrana kendi renginde düşer.
- **Hangi yol ve silgi:** dedektörün ayırt ediciliği D arttıkça saçaklar solar. Kuantum silgisi kipinde yol polarizasyonla işaretlenir; 45° polarizörün sonucuna göre “+” ya da “−” parçacıkları ayrı süzünce saçaklar ve karşı saçaklar geri gelir.
- **18 hazır düzenek:** tarihî deneyler (Young, Taylor’ın zayıf ışığı, Jönsson 1961, Zeilinger 1988, Carnal–Mlynek 1991, Arndt 1999, Bach 2013, Fein 2019) ve gösteriler (tek yarık, kırınım ağı, CD ızgarası, beyaz ışık, LED, Güneş ışığı ve uyum, kuantum silgisi, faz kaydırıcı, kısmi yol bilgisi, özel perde).
- **Grafikler:** sayım ile kuram karşılaştırması (silgi alt kümeleri dahil); görünürlük–yol bilgisi diyagramı; sayımın kuramdan sapmasının parçacık sayısıyla azalışı; fazör diyagramı.
- **Araçlar:** madde dalgası hesap makinesi (fotondan yürüyen insana kadar dokuz cisim; λ, saçak aralığı, Talbot uzunluğu, boyut/λ); Talbot halısı (paraksiyel ya da tam yayılmalı); parametre tarayıcı (λ, d, N, faz, tayf, kaynak boyutu ya da D taranır, her değer bir satır); uyum grafikleri; silgi eğrileri.
- **Başvuru:** gerçek deneyler tablosu, 1665’ten 2023’e zaman çizelgesi, yedi sık yapılan yanlış, sabitler tablosu. Altı bölüm daha eklenmiş uzun teori, sekiz “Kendin dene” sorusu, olay günlüğü, paylaşım kodu, CSV ve görüntü indirme.

### Yöntem ve doğrulama

Ekrandaki genlik, her yarığın onlarca noktasal kaynağa bölündüğü bir Huygens–Fresnel toplamıyla hesaplanıyor. Dedektör, girişim terimini iki iç durumun örtüşmesiyle çarpıyor:

$$P(y) = |\psi_1|^2 + |\psi_2|^2 + 2\gamma\,\mathrm{Re}(\psi_1\psi_2^*),\qquad \gamma = \sqrt{1-D^2}$$

- **Uzak alan:** sayısal desen ile Fraunhofer formülü arasındaki en büyük fark %0,011.
- **Saçak aralığı:** ölçülen 3,898 mm, λL/d = 3,900 mm. Tek yarığın ilk karanlığı 16,250 mm, λL/a ile aynı.
- **Enerji korunumu:** iki yarığın ekrana bıraktığı toplam ışık tek yarığınkinin tam 2,0000 katı; girişim ışığı yalnızca yeniden dağıtıyor.
- **İkilik bağıntısı:** D = 0,6'da görünürlük 0,8002 (beklenen 0,8000); D = 0,95'te 0,3128 (beklenen 0,3122).
- **Kırınım ağı:** 5 yarıkta merkez şiddeti tek yarığın 24,999 katı (N² = 25), iki ana tepe arasında 3 küçük tepe (N − 2).
- **İstatistik:** 20.000 parçacıkta χ²/serbestlik derecesi 0,72. Sayımın kuramdan sapması N^−0,53 ile azalıyor (beklenen −0,5).
- **de Broglie:** 600 eV elektron 50,05 pm, 50 keV elektron 5,355 pm, 220 m/s hızla C₆₀ 2,52 pm, 1000 m/s hızla helyum 99,7 pm, 300 m/s hızla 25 000 u’luk molekül 53,2 fm (Fein ve arkadaşları en kısa 53 fm bildiriyor).
- **Özel perde ve faz:** elle kurulan iki yarık düzenli diziyle birebir aynı desen verir. 1. yarıkta φ = π merkez saçağı tam karartır; φ = π/2 deseni 0,2499 saçak kaydırır (beklenen 0,25). Genlikleri 1 ve 0,5 olan iki yarıkta görünürlük 0,8003 (beklenen 2t/(1 + t²) = 0,8).
- **Uyum:** kaynak boyutu θ = λ/(πd) iken görünürlük 0,8417 (sinc 1 = 0,8415), θ = λ/d’de 0,0007. Tayf genişliği %5 iken 3. saçağın görünürlüğü 0,6399 (exp(−(2πmσ)²/2) = 0,6414).
- **Kuantum silgisi:** “+” ve “−” alt kümelerinin toplamı girişimsiz desene tam eşit. 100.000 parçacıkta merkez saçakta “−”/“+” oranı 0,094 (beklenen 0,095).
- **Talbot etkisi:** z<sub>T</sub> = 2d²/λ’daki desen ile ağın benzerliği r = 0,997, z<sub>T</sub>/2’de yarım periyot kaymış ağla 0,991. 41 yarıklı Huygens toplamı ile tam yayılmalı Fourier serisi r = 0,987 ile uyuşuyor. d/λ = 20’de tam yayılmada yineleme r = 0,857’ye düşüyor: kusursuz yineleme yalnız d ≫ λ yaklaşımında.

### Kaynaklar

- Tonomura ve ark., [Demonstration of single-electron buildup of an interference pattern](https://doi.org/10.1119/1.16104), Am. J. Phys. 57, 117 (1989)
- Carnal ve Mlynek, [Young’s double-slit experiment with atoms](https://doi.org/10.1103/PhysRevLett.66.2689), Phys. Rev. Lett. 66, 2689 (1991)
- Englert, [Fringe visibility and which-way information](https://doi.org/10.1103/PhysRevLett.77.2154), Phys. Rev. Lett. 77, 2154 (1996)
- Arndt ve ark., [Wave–particle duality of C₆₀ molecules](https://doi.org/10.1038/44348), Nature 401, 680 (1999)
- Jacques ve ark., [Wheeler’s delayed-choice gedanken experiment](https://doi.org/10.1126/science.1136303), Science 315, 966 (2007)
- Bach ve ark., [Controlled double-slit electron diffraction](https://doi.org/10.1088/1367-2630/15/3/033018), New J. Phys. 15, 033018 (2013)
- Fein ve ark., [Quantum superposition of molecules beyond 25 kDa](https://doi.org/10.1038/s41567-019-0663-9), Nature Physics 15, 1242 (2019)
- Tirole ve ark., [Double-slit time diffraction at optical frequencies](https://doi.org/10.1038/s41567-023-01993-w), Nature Physics 19, 999 (2023)

### Basitleştirmeler

Parçacıkların hız dağılımı yalnız “tayf genişliği” ile, Gauss biçiminde temsil ediliyor. Kaynak boyutu düzgün bir yarık kaynak olarak alınıyor. Yarıklar sonsuz ince bir perdede ve eğiklik çarpanı yok. Beyaz ışık eşit enerjili 16 renkle temsil ediliyor; gözün renk duyarlılığı hesaba katılmıyor. Silgi ve dedektör ideal (iki iç durum tam dik ya da kısmen örtüşen). Talbot halısı sonsuz bir ağ için; Fein ve arkadaşlarının Talbot–Lau interferometresi laboratuvarda 10 yarıkla ve varsayılan 300 m/s hızla temsil ediliyor. C₆₀ deneyindeki binlerce yarıklı ağ 10 yarıkla temsil ediliyor; molekül ile yarık kenarı arasındaki van der Waals etkileşimi yok. Jönsson ve Bach deneylerinde gerçek düzenekte elektron mercekleri deseni büyütüyor; buradaki ekran uzaklıkları temsili. Soldaki dalga paneli şematik, sağdaki ekran ve grafikler gerçek ölçekte.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
