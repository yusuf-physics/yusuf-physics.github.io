---
title: "Bilim Lab 13 · Çift Yarık Deneyi: Tek Tek Düşen Parçacıklar Nasıl Saçak Çizer?"
date: 2026-12-17T00:40:00+03:00
summary: "Işık, elektron, nötron ve C₆₀ moleküllerini iki yarıktan tek tek gönder: her biri ekranda tek bir noktaya düşer, binlercesi girişim saçaklarını çizer. Hangi yol dedektörü saçakları siler; kısmi bilgiyle görünürlük V² + D² = 1 eğrisini izler."
tags: ["Bilim Lab", "Fizik", "Kuantum", "Optik", "Simülasyon"]
category: "Uygulama"
math: true
---

Kuantum mekaniğinin en ünlü deneyi: parçacıklar iki ince yarığa birer birer gönderilir. Her biri ekranda tek bir noktaya düşer, ama binlercesi birikince açık ve koyu saçaklar belirir; sanki her parçacık bir dalga gibi iki yarıktan birden geçmiştir. Yarıklara "hangi yoldan geçti?" diye bakan bir dedektör koyunca saçaklar kaybolur. Bu simülasyonda bunu ışıkla, elektronla, nötronla ve 60 karbon atomlu moleküllerle deneyebilirsin.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/13/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/13.jpg" alt="Solda iki yarıktan geçen kırmızı ışık dalgasının şeması, sağda karanlık dedektör ekranında tek tek noktalardan oluşan girişim saçakları ve kuram eğrisi" loading="lazy"><figcaption>Young düzeneği: 2.500 fotondan sonra saçaklar seçilmeye başlıyor</figcaption></figure>
</div>

### Neler var

- **Parçacık birikimi:** parçacıklar ekrana tek tek düşer; gönderme hızı saniyede birden on binlere ayarlanabilir. Ekranın yanında kuramın beklediği dağılım çizilir.
- **Dört parçacık türü:** ışık (dalga boyu rengiyle), elektron (göreli de Broglie dalga boyu), nötron ve C₆₀ molekülü. Yarık sayısı (1–10), aralığı, genişliği ve ekran uzaklığı ayarlanabilir.
- **Hangi yol dedektörü:** dedektörün ayırt ediciliği D arttıkça saçaklar solar. Tam bilgide her nokta geçtiği yarığın rengini alır ve desen tek yarık desenlerinin toplamına döner.
- **Grafikler:** sayım ile kuram karşılaştırması; görünürlük–yol bilgisi diyagramı (kuram ve ölçülen); sayımın kuramdan sapmasının parçacık sayısıyla azalışı.
- **Fazör diyagramı:** ekrandaki bir noktaya gelen dalgacıkların uç uca eklenmesi; karanlık saçakta okların neden sıfıra kapandığı.
- **Gerçek deneyler:** Young düzeneği, Jönsson (1961), Bach ve arkadaşları (2013), Zeilinger ve arkadaşları (1988, nötron), Arndt ve arkadaşları (1999, C₆₀). Hepsi tek tıkla yüklenebilir.

### Yöntem ve doğrulama

Ekrandaki genlik, her yarığın onlarca noktasal kaynağa bölündüğü bir Huygens–Fresnel toplamıyla hesaplanıyor. Dedektör, girişim terimini iki iç durumun örtüşmesiyle çarpıyor:

$$P(y) = |\psi_1|^2 + |\psi_2|^2 + 2\gamma\,\mathrm{Re}(\psi_1\psi_2^*),\qquad \gamma = \sqrt{1-D^2}$$

- **Uzak alan:** sayısal desen ile Fraunhofer formülü arasındaki en büyük fark %0,011.
- **Saçak aralığı:** ölçülen 3,898 mm, λL/d = 3,900 mm. Tek yarığın ilk karanlığı 16,250 mm, λL/a ile aynı.
- **Enerji korunumu:** iki yarığın ekrana bıraktığı toplam ışık tek yarığınkinin tam 2,0000 katı; girişim ışığı yalnızca yeniden dağıtıyor.
- **İkilik bağıntısı:** D = 0,6'da görünürlük 0,8002 (beklenen 0,8000); D = 0,95'te 0,3128 (beklenen 0,3122).
- **Kırınım ağı:** 5 yarıkta merkez şiddeti tek yarığın 24,999 katı (N² = 25), iki ana tepe arasında 3 küçük tepe (N − 2).
- **İstatistik:** 20.000 parçacıkta χ²/serbestlik derecesi 0,83. Sayımın kuramdan sapması N^−0,502 ile azalıyor (beklenen −0,5).
- **de Broglie:** 600 eV elektron 50,05 pm, 50 keV elektron 5,355 pm, 220 m/s hızla C₆₀ 2,52 pm.

### Basitleştirmeler

Parçacıkların tek bir hızı var (gerçek deneylerde hız dağılımı saçakları biraz bulandırır), kaynak tamamen uyumlu ve yarıklar sonsuz ince bir perdede. C₆₀ deneyindeki binlerce yarıklı ağ 10 yarıkla temsil ediliyor; molekül ile yarık kenarı arasındaki van der Waals etkileşimi yok. Jönsson ve Bach deneylerinde gerçek düzenekte elektron mercekleri deseni büyütüyor; buradaki ekran uzaklıkları temsili. Soldaki dalga paneli şematik, sağdaki ekran ve grafikler gerçek ölçekte.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
