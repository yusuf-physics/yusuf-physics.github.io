---
title: "Bilim Lab 05 · Volkanlar: Aynı Magma Neden Bir Yerde Akar, Başka Yerde Patlar?"
date: 2026-12-14T00:55:00+03:00
summary: "Magma odasından çıkışa kadar her derinlikte basıncı, gaz kabarcıklarını ve viskoziteyi hesaplayan bir volkan modeli. Silika, su, sıcaklık, kristal ve yükselme hızıyla lav akıntısı, Stromboli patlamaları, lav fıskiyesi, lav kubbesi ya da Plinyen kül sütunu; dünya ve Türkiye volkan haritası ve VEI karşılaştırması."
tags: ["Bilim Lab", "Jeoloji", "Volkanoloji", "Türkiye", "Simülasyon"]
category: "Uygulama"
math: true
---

Bir volkanın sakin bir lav akıntısı mı, yoksa 30 km yükselen bir kül sütunu mu üreteceğini büyük ölçüde magmanın silika içeriği, içindeki su ve yükselme hızı belirler. Bu simülasyon, magmayı odadan çıkışa kadar adım adım yükseltiyor ve her derinlikte kaç kabarcık oluştuğunu, gazın kaçıp kaçamadığını ve magmanın ne kadar koyu olduğunu hesaplıyor.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/05/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/05.jpg" alt="Volkan kesiti: magma odası, kabarcıklı kanal, parçalanma düzeyi ve Plinyen kül sütunu" loading="lazy"><figcaption>Pinatubo 1991 senaryosu: 720 m derinde parçalanma, yaklaşık 30 km kül sütunu</figcaption></figure>
</div>

### Neler var

- **Volkan kesiti:** gökyüzü, volkan yapısı, kanal ve magma odası. Kabarcıklar yükseldikçe büyür, parçalanma düzeyinin üstünde magma küle döner. Ağızda püskürme türüne göre lav akıntısı, fırlayan lav parçaları, fıskiye, büyüyen kubbe ya da şemsiye bulutlu kül sütunu görünür.
- **Ayarlar:** silika (bazalttan riyolite), çözünmüş su, sıcaklık, kristal oranı, yükselme hızı, magma odasının derinliği ve kanal yarıçapı.
- **Senaryolar:** Kilauea 2018, Stromboli, Etna lav fıskiyesi, St. Helens 1980, Pinatubo 1991, Unzen kubbesi ve temsilî bir Nemrut riyoliti.
- **Grafikler:** derinliğe göre gaz hacim payı (gaz kaçmasaydı ne olurdu çizgisiyle), derinliğe göre viskozite ve dört kayacın viskozite–sıcaklık eğrileri.
- **Harita:** levha sınırlarıyla dünyadan 37 volkan; yitim, rift, sıcak nokta ve kıta içi ortamlar renklerle. Türkiye görünümünde Ağrı, Tendürek, Nemrut, Süphan, Erciyes, Hasan, Göllüdağ, Kula ve Karacadağ. Her volkandan benzer magmayı modele yüklemek mümkün.
- **VEI:** Yellowstone ve Toba'dan Eyjafjallajökull'e on büyük püskürmenin hacimleri logaritmik çubuklarla.

### Yöntem ve doğrulama

Eriyiğin viskozitesi Giordano, Russell ve Dingwell (2008) modeliyle oksit bileşiminden, kristal etkisi Einstein–Roscoe bağıntısıyla hesaplanıyor. Su çözünürlüğü için Liu ve ark. (2005) kullanılıyor. Açığa çıkan su ideal gaz olarak genleşiyor: $\rho_g = PM/RT$. Kabarcıklar Stokes hızıyla yükseliyor, köpük geçirgenleşince gaz Darcy akışıyla kanal duvarına kaçıyor. Gaz hacim payı %75'e ulaşırsa magma parçalanıyor (Sparks 1978). Kül sütunu yüksekliği Mastin ve ark. (2009) bağıntısından.

- Riyolit viskozitesi, bağımsız Hess–Dingwell (1996) modeliyle beş koşulda 0,1–0,5 log birimi içinde uyuştu.
- Kuru bazalt 1200 °C'de $10^{1{,}9}$ Pa·s, neredeyse kuru riyolit 800 °C'de $10^{10{,}1}$ Pa·s.
- Su çözünürlüğü 100 ve 200 MPa'da %3,9 ve %5,9; deneylerle bulunan değerler yaklaşık %4 ve %6.
- Parçalanma derinliği adımlı hesapta 600 m, ikiye bölme yöntemiyle 615 m (adım 15 m).
- Altı denetim senaryosunun altısı da beklenen püskürme türünü verdi: lav akıntısı, Stromboli, fıskiye, iki Plinyen ve kubbe.
- Pinatubo 1991'in tahmin edilen debi aralığı için sütun 36–51 km; gözlenen 35–40 km.

### Basitleştirmeler

Model yarı niceldir. Yükselme hızı ve kanal yarıçapı sabit, basınç litostatik alınıyor; gerçek kanaldaki sürtünme ve basınç düşümü yok. CO₂ ve kükürt hesaba katılmıyor, su çözünürlüğü tüm bileşimler için riyolit bağıntısıyla hesaplanıyor. Parçalanma (%75) ve akışkanlık (10⁴·⁵ Pa·s) eşikleri gerçekte bileşime ve gerinme hızına bağlıdır. Harita konumları ve VEI hacimleri yaklaşıktır.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
