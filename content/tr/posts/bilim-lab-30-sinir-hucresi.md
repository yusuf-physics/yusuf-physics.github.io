---
title: "Bilim Lab 30 · Sinir Hücresi: Hodgkin–Huxley'in Dört Denklemi"
date: 2026-12-20T01:30:00+03:00
summary: "Bir sinir sinyali, zarın bir anlığına sodyumu içeri, ardından potasyumu dışarı salmasıdır. Kanalların kapılarını izle, voltaj kıskacı deneyini yinele, sinyali kalamar aksonu boyunca ilerlet ve iki hücreyi bir sinapsla bağla."
tags: ["Bilim Lab", "Biyoloji", "Sinir hücresi", "Simülasyon"]
category: "Uygulama"
math: true
---

Bir sinir hücresinin zarı, içi dışına göre yaklaşık 65 mV eksi yüklü ince bir yağ tabakasıdır. Sinyal geldiğinde zardaki sodyum kanalları bir anlığına açılır, sodyum içeri dolar ve voltaj artıya fırlar; ardından potasyum kanalları açılır ve zar eski haline döner. Hodgkin ve Huxley 1952'de bunu dört diferansiyel denklemle yazdılar, kalamar aksonunda sinyalin biçimini, eşiğini ve yayılma hızını hesapladılar ve bu çalışmayla 1963 Nobel ödülünü aldılar. Bu simülasyonda o denklemleri çalıştırabilir, kanalların kapılarını izleyebilir, voltaj kıskacı deneyini yineleyebilir, sinyali bir akson boyunca ilerletebilir ve iki hücreyi bir sinapsla bağlayabilirsin.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/30/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/30.jpg" alt="Sabit akımla sürekli ateşleme: solda zar potansiyelinin zamanla değişimi, art arda aksiyon potansiyelleri ve altta 10 µA/cm² uyarı akımı; sağda zarın çizimi: lipit çift tabaka, kapıları ve açıklık yüzdeleriyle bir sodyum ve bir potasyum kanalı, içeri giren sodyum ve dışarı çıkan potasyum iyonları; sağ sütunda kapı değişkenleri, akımlar ve 68,3 Hz ateşleme frekansı" loading="lazy"><figcaption>10 µA/cm² sabit akımla sürekli ateşleme (68,3 Hz). Sağdaki çizim imlecin gösterdiği anı canlandırır: sodyum kanalının m kapıları açılmış, h kapısı kapanmak üzere; sodyum içeri, potasyum dışarı akıyor</figcaption></figure>
</div>

### Neler var

- **Dört deney:** zara akım vermek, voltaj kıskacı, akson boyunca yayılma ve iki hücre arasındaki sinaps.
- **Zar ve kanallar:** zar potansiyelinin ve uyarı akımının zaman grafiği; yanında sodyum ve potasyum kanallarının çizimi, kapılarının (m, h, n) o anki durumu ve kanallardan geçen iyonlar. Grafikte sürükleyerek herhangi bir ana gidilebiliyor.
- **Uyarı türleri:** tek atım, çift atım, sabit akım, rampa ve "rampa + itme". Genlik, süre, sıcaklık ve sodyum ya da potasyum kanallarının oranı (TTX ve TEA etkisi) ayarlanabiliyor.
- **Voltaj kıskacı:** Hodgkin ve Huxley'nin 1949–52 deneyi. Basamak voltajında sodyum ve potasyum akımları, iletkenlikler, zaman sabitleri; tersinme voltajında sodyum akımının kaybolması.
- **Akson:** sinyalin akson boyunca ilerleyişi, iki elektrotla ölçülen iletim hızı ve aksonun zaman içindeki görüntüsü (eğik çizginin eğimi hızdır). İki uçtan başlayan sinyallerin çarpışıp sönmesi, TTX bölgesinde durması, sıcakta iletimin kesilmesi.
- **Sinaps:** AMPA (uyarıcı) ya da GABA<sub>A</sub> (ketleyici) sinaps; EPSP, IPSP, sinaps gücü ve doğru anda gelen tek bir ketleyici sinyalin süregiden ateşlemeyi durdurması.
- **Üç grafik:** kapı değişkenleri ya da iletkenlikler; sabit akımda ateşleme frekansı (dinlenmeden başlayınca ve ateşlerken akım azaltılınca, iki kararlı durumun yan yana olduğu bölgeyle); güç–süre eğrisi, refrakter dönem ya da hız–yarıçap ilişkisi.
- Hazır senaryolar, CSV ve görüntü indirme.

### Model

$$C\frac{dV}{dt} = I - \bar g_{\mathrm{Na}} m^3 h\,(V - E_{\mathrm{Na}}) - \bar g_{\mathrm K} n^4 (V - E_{\mathrm K}) - g_L (V - E_L)$$

$$\frac{dx}{dt} = \phi(T)\left[\alpha_x(V)(1-x) - \beta_x(V)\,x\right],\qquad x = m, h, n,\qquad \phi = 3^{(T-6{,}3)/10}$$

Parametreler HH 1952'nin modern işaret kuralıyla yazılmış değerleri (g<sub>Na</sub> = 120, g<sub>K</sub> = 36, g<sub>L</sub> = 0,3 mS/cm²; E<sub>Na</sub> = 50, E<sub>K</sub> = −77 mV). Zar ve sinaps Runge–Kutta 4 ile 0,01 ms adımla çözülüyor. Akson için kablo denklemi 400 parçada, kapılar üstel, voltaj örtük Euler ile çözülüyor:

$$\frac{a}{2R_i}\frac{\partial^2 V}{\partial x^2} = C\frac{\partial V}{\partial t} + I_{\text{iyon}}$$

Sinaps, Destexhe, Mainen ve Sejnowski'nin (1994) kinetik modeli: salınan aktarıcı ön hücrenin voltajına bağlı, açık kanal kesri birinci mertebe bir tepkimeyle değişiyor.

### Doğrulama

- **Dinlenme:** V = −65,0 mV; m∞, h∞, n∞ = 0,053, 0,596, 0,318.
- **Yöntemin mertebesi:** adım yarıya inince hata 2^4,2 kat küçülüyor (RK4 için beklenen 2^4).
- **Kararlılık sınırları:** dinlenme durumu 9,78 µA/cm²'de kararlılığını yitiriyor (alt kritik Hopf), 154,5 µA/cm²'de geri kazanıyor. Ateşleyen durumdan akım azaltılınca ateşleme 6,26 µA/cm²'ye kadar sürüyor; literatür değerleri 9,78 ve 6,26–6,27. I = 8 µA/cm²'de dinlenmeden başlayınca sessiz, ateşlerken 62,5 Hz: iki durum yan yana.
- **Yayılma hızı:** a = 238 µm, R<sub>i</sub> = 35,4 Ω·cm, 18,5 °C'de 18,66 m/s. Hodgkin ve Huxley'nin aynı koşuldaki hesabı 18,8 m/s, ölçümleri 21,2 m/s. Dört kat ince aksonda hız 2,001 kat düşüyor (kablo kuramında √4 = 2).
- **Sıcak blok:** 6,3, 18,5 ve 25 °C'de hız 12,3, 18,7 ve 21,9 m/s; 28,9 °C'nin üstünde sinyal yayılmıyor (literatürde HH modelinin sınırı ≈ 28 °C).
- **Güç–süre:** 0,05 ve 0,1 ms'lik atımlarda eşik yükü 6,5 ve 6,4 nC/cm² ile neredeyse sabit; reobaz 2,24 µA/cm², kronaksi 1,9 ms.
- **Voltaj kıskacı:** 0 mV basamağında 10 ms sonra g<sub>K</sub> = 24,4 mS/cm², kararlı değer 24,5.
- **Sinaps:** AMPA açık kesrinin sönüm zamanı 5,40 ms; modelin 1/β değeri 5,26 ms.
- **Enerji:** bir sinyalde giren sodyum yükü, zarı yüklemek için gereken en az yükün 18,5 °C'de 4,4 katı; Hodgkin'in kalamar ölçümüyle bulduğu oran yaklaşık 4. 6,3 °C'de kanallar yavaş kapandığı için oran 13,5'e çıkıyor.

### Basitleştirmeler

Model kalamar dev aksonu içindir; memeli nöronlarında kanal türleri, sıcaklık ve sinyalin biçimi farklıdır. Kanallar ortalama olarak açılıp kapanır (kanal gürültüsü yok), iyon derişimleri sabittir, pompalar yoktur. Akson miyelinsiz ve tek boyutludur; dendritler ve miyelinli liflerdeki atlamalı iletim yoktur. Sinapsta iki tek bölmeli HH hücresi kullanılır; arka hücre yavaş depolarizasyona uyum sağladığı için ardışık EPSP'ler pek toplanmaz.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
