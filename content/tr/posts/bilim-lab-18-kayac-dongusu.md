---
title: "Bilim Lab 18 · Kayaç Döngüsü ve Mineraller: Bir Kum Tanesinin Yüz Milyon Yılı"
date: 2026-12-18T00:51:00+03:00
summary: "Bir kayaç parçasını magmadan volkana, akarsudan deniz tabanına, dağ kökünden yeniden magmaya kadar izle. Basınç–sıcaklık diyagramında metamorfik fasiyesler ve ıslak granit solidusu, soğuma hızı ile kristal boyu, Mohs çizme testi oyunu ve küresel kayaç döngüsünün kutu modeli."
tags: ["Bilim Lab", "Jeoloji", "Kayaç döngüsü", "Simülasyon"]
category: "Uygulama"
math: true
---

Elindeki bir kum tanesi bir zamanlar granitin içindeydi; granit ise bir zamanlar magmaydı. Kayaçlar erir, soğur, ufalanır, taşınır, gömülür, ezilip ısınır ve yeniden erir. Bu döngünün bir turu yüz milyonlarca yıl sürebilir. Bu simülasyonda bir kayaç parçasını bu yolculukta adım adım izleyebilir, basınç ve sıcaklığın onu nasıl değiştirdiğini görebilir ve mineralleri sertlik, çizgi rengi ve yoğunluk testleriyle kendin tanıyabilirsin.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/18/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/18.jpg" alt="Okyanus hendeğinden dağ kuşağına uzanan renkli yer kabuğu kesiti: eş sıcaklık eğrileri, dalan okyanus levhası, volkan ve magma odası, granit plütonu; deniz havzasından dağ köküne uzanan iz ve 31 km derinlikte turuncu bir nokta olarak migmatit; sağda kayaç adı, geçen süre, derinlik, basınç ve sıcaklık" loading="lazy"><figcaption>“Çamurdan gnaysa ve granite” yolculuğu, 21,9 milyon yıl: şeyl 30 km'de gnaysa dönüştü, 31,3 km'de (631 °C, 8,6 kbar) ıslak granit solidusunu geçip migmatit oldu; eriyik yükselmeye başlıyor</figcaption></figure>
</div>

### Neler var

- **Kesit ve yolculuk:** okyanus hendeğinden volkanik yaya ve dağ kuşağına uzanan kesitte bir kayaç parçası magma, volkanik ya da plütonik kayaç, tane, gevşek tortu, tortul kayaç, metamorfik kayaç ve yeniden magma olur. Her adımın süresi gerçekçi hızlardan hesaplanır: saniyeler süren çökelmeden on milyonlarca yıl süren yükselmeye kadar.
- **Seçimler:** yol ayrımlarında (püskürme mi plüton mu, yükselme mi çarpışma mı dalma-batma mı, yüzeye çıkış mı erime mi) seçimi sen yaparsın ya da otomatik seçime bırakırsın. Altı hazır yolculuk: granitten kumtaşına, çamurdan gnaysa ve granite, kireçtaşından mermere, okyanus kabuğundan mavişist ve eklojite, Kapadokya ignimbiriti, serbest döngü.
- **Ayarlar:** yüzey ısı akısı (jeoterm), yükselme ve çökelme hızları, levha yakınlaşma hızı ve ayrışmadan sonra izlenen tane (kil, silt, kum, çakıl, çözünmüş karbonat).
- **Basınç–sıcaklık diyagramı:** metamorfik fasiyesler, ıslak granit solidusu, kiyanit–andaluzit–sillimanit sınırları, jeotermler ve parçanın izlediği yol. Yanında derinlik–zaman grafiği ve CSV ile indirilebilen yolculuk günlüğü.
- **Magma ve kristal boyu:** 2 cm'den 10 km'ye kalınlıkta soğuyan cisimler; el örneği ve büyüteç görünümü, kristal boyu–soğuma hızı grafiği, Bowen serisi.
- **Mineral tanıma oyunu:** bilinmeyen bir minerali tırnak, bakır para, çakı, cam, çelik eğe ya da Mohs takımıyla çiz, çizgi levhasına sür, havada ve suda tart, asit damlat; 28 mineralin tablosu ve Mohs ölçeğinin mutlak sertlikle karşılaştırması.
- **Kutu modeli:** beş kutulu küresel kayaç döngüsü; aşınmayı, metamorfizmayı ya da erimeyi değiştirip kabuğun yeni dengeye geçişini izle.
- **Türkiye örnekleri:** Kapadokya ignimbiriti, Marmara ve Afyon mermeri, Tavşanlı zonunun mavişist ve eklojitleri, Pamukkale travertenleri, Emet ve Bigadiç bor mineralleri.

### Model

Basınç üstteki kayaçların ağırlığıdır (kabuk 2800, manto 3300 kg/m³):

$$P = \int_0^z \rho\, g\, dz \approx \rho g h \quad (1\ \mathrm{km} \approx 0{,}27\ \mathrm{kbar})$$

Sıcaklık, kabuktaki radyoaktif ısı üretimi derinlikle üstel azalan kararlı iletim çözümüyle hesaplanır:

$$T(z) = T_0 + \frac{q_m z}{k} + \frac{A_0 h_r^2}{k}\left(1 - e^{-z/h_r}\right),\qquad q_m = q_0 - A_0 h_r$$

Metamorfik fasiyesler basınç ve sıcaklıktan belirlenir (yeşilşist 250–450 °C, amfibolit 450–700 °C, granülit 700 °C üstü; mavişist 8 kbar üstü ve 500 °C altı; eklojit 10 kbar üstü). Şeyl ve granit, su doygun granit solidusunu (2 kbar'da 680, 10 kbar'da 620 °C) geçince erir. Akarsuyun bıraktığı tanelerin çökelme hızı Ferguson ve Church (2004) formülüyle hesaplanır:

$$w = \frac{R g D^2}{C_1 \nu + \sqrt{0{,}75\, C_2 R g D^3}}$$

Kristal boyu için bu sayfa basit bir Avrami modeli kullanır: çekirdeklenme hızı aşırı soğumanın $m$. kuvvetiyle artar, büyüme hızı sabittir. Sonuç $L \propto q^{-m/(m+4)}$; soğuma hızı $q$, kalınlığı $H$ olan bir cisim için $(H/2)^2/\kappa$ soğuma süresinden bulunur.

### Doğrulama

- **Basınç:** 10 km'de 2,747 kbar; 50 km'de sayısal integral ile analitik değer aynı, 14,470 kbar. 1 GPa yaklaşık 36,2 km derinliğe karşılık gelir.
- **Jeoterm:** ısı denkleminin RK4 çözümü ile analitik çözüm 35 km'de aynı (698,19 °C); yüzeyde sıcaklık artışı 24 °C/km.
- **Fasiyes dizileri:** normal jeotermle gömülen kayaç zeolit → yeşilşist → amfibolit → granülit; 10 °C/km'lik dalan levhada … → mavişist → eklojit.
- **Erime:** q₀ = 60 mW/m² jeotermi solidusu 31,3 km'de (631 °C) keser; q₀ = 40'ta 50 km'ye kadar erime yok.
- **Kiyanit = sillimanit:** üçlü noktadan (530 °C, 4,2 kbar; Bohlen vd. 1991) geçen doğru deneysel noktalara 0,6 kbar içinde uyar.
- **Çökelme:** 10 µm'de Ferguson–Church / Stokes = 0,994; 5 cm'lik çakılda büyük tane sınırına oran 1,000. 2 µm'lik kil 100 m suda 322 günde çöker.
- **Kristal boyu:** log–log eğim −0,5000 (beklenen −m/(m+4) = −0,5); sayısal Avrami integrali kapalı çözümle aynı. 10 m'lik lavda 63 µm, 2 km'lik plütonda 12,6 mm, 2 cm'lik kabukta 0,13 µm (cam).
- **Mohs:** mutlak sertlik sırayla artıyor; elmas korindondan 3,75 kat sert. Arşimet tartısı kuvars için 2,650 g/cm³ veriyor.
- **Kutu modeli:** 4 milyar yılda toplam kütlenin göreli değişimi 1,7 × 10⁻¹⁵; uzun integral doğrusal kararlı durum çözümüne 10⁻¹³ içinde ulaşıyor; tortul kayaçların kalış süresi 125 milyon yıl.

### Basitleştirmeler

Kesit şematiktir ve derinlik ekseni doğrusal değildir. Sıcaklık dağılımı kararlıdır: kayacın ısınması için gereken süre ve yükselirken soğuması hesaba katılmaz; geri dönüşüm (retrograd metamorfizma) yoktur. Fasiyes sınırları dikdörtgenlerle yuvarlandı, andaluzit sınırlarının eğimleri yaklaşıktır. Kum ve çakılın akarsudaki ilerleme hızı, kalsiyumun okyanusta kalış süresi ve eriyiğin toplanma süresi mertebe tahminleridir. Kristal modeli tek bir mineral için yazıldı ve mutlak ölçeği bu sayfa tarafından seçildi (1 °C/yıl'da 1 mm). Kutu modelinin kütleleri ve akıları yuvarlak, temsilî değerlerdir.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
