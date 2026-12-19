---
title: "Bilim Lab 23 · Dağ Oluşumu: Her Kilometrelik Dağın Altında Beş Kilometrelik Kök"
date: 2026-12-19T14:10:00+03:00
summary: "İki kıta çarpışınca aradaki kabuk kalınlaşır, tabakalar kıvrılır, bindirme fayları ilerler ve dağın altında derin bir kök büyür. Himalaya, Alpler, Doğu Anadolu ve And Dağları; Airy ve Pratt izostazisi, esnek levha, aşınma ve geri sıçrama, Bouguer anomalisi."
tags: ["Bilim Lab", "Jeoloji", "Dağ oluşumu", "Simülasyon"]
category: "Uygulama"
math: true
---

Hindistan yaklaşık 50 milyon yıldır Asya'ya doğru ilerliyor. Aradaki kabuk sıkışıp kalınlaşıyor, tortul tabakalar kıvrılıyor, kayaç dilimleri bindirme faylarıyla birbirinin üstüne çıkıyor. Kalınlaşan kabuğun yalnızca altıda biri yükselti olur; geri kalanı dağın altında mantoya doğru bir kök oluşturur. Aşınma tepeleri alırken kök kayacı yeniden yukarı iter. Bu simülasyonda bir dağ kuşağını kesitten izleyebilir, levha hızını, yoğunlukları ve aşınmayı değiştirerek Himalaya'yı, Alpleri ya da Doğu Anadolu'yu yeniden kurabilirsin.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/23/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/23.jpg" alt="Hindistan ve Asya levhalarının kesiti: kıvrımlı tortul tabakalar, 5,5 km yüksekliğinde karla kaplı bir plato, ön cephede yüzeye çıkmış derin kayaçlar ve platonun altında Moho'nun 29 km aşağı çöktüğü kabuk kökü; sağ altta kıvrımları ve kırmızı bindirme faylarını gösteren yakın görünüm, sağda ölçümler ve ayarlar" loading="lazy"><figcaption>Himalaya–Tibet senaryosu, 50 milyon yıl: plato 5,52 km, kabuk 69,5 km, kök/yükselti oranı 5,60, ön cephede aşınma 2,74 mm/yıl</figcaption></figure>
</div>

### Neler var

- **Kesit:** 2200 km uzunluğunda gerçek ölçekli kabuk ve manto kesiti. Tortul tabakalar, granitik üst kabuk, alt kabuk, Moho ve kök. Aşınmayla derindeki kayaçların yüzeye çıkışı görülüyor.
- **Yakın görünüm:** aktif cephedeki kıvrım–bindirme kuşağı; antiklinal, senklinal ve bindirme fayları. Kesite tıklayıp pencereyi taşıyabilirsin.
- **Ayarlar:** yakınlaşma hızı, kabuğu kalınlaştıran pay, levhaların en büyük itme kuvveti, litosferin dayanımı, kabuk kalınlığı, kabuk ve manto yoğunluğu, esnek levha kalınlığı (0 = Airy), aşınma katsayısı ve eğimin etkisi. İstediğin anda “yakınlaşmayı durdur”.
- **Yedi senaryo:** Himalaya–Tibet, Alpler, Doğu Anadolu (Bitlis–Zagros), And Dağları, esnek levhalı Himalaya (önülke havzası), aşınma yok, 40 milyon yılda duran yakınlaşma.
- **Grafikler:** yükselti, kabuk kalınlığı ve Moho derinliği, kayaç yükselmesi / yüzey yükselmesi / aşınma hızları; kesit boyunca Bouguer gravite anomalisi.
- **İzostazi laboratuvarı:** Airy ve Pratt modelleri, “tepeden 1 km aşındır” düğmesi.
- Gerçek dağ kuşakları tablosu (Toroslar, Pontidler, Ağrı dahil), CSV ve görüntü indirme.

### Model

Kesit 8 km'lik hücrelere bölünür; kabuk kalınlığı $S$ korunum denklemiyle değişir:

$$\frac{\partial S}{\partial t} + \frac{\partial (uS)}{\partial x} = -E$$

Yatay hız $u$, bir boyutlu ince viskoz levha dengesinden bulunur (England ve McKenzie 1982): kalın kabuğun yerçekimi potansiyel enerjisi, levhaların aktardığı kuvvete karşı koyar.

$$4\eta L\,\dot\varepsilon = \tfrac12\, g\rho_c\left(1-\frac{\rho_c}{\rho_m}\right)(S^2-S_0^2) - F$$

Gereken kuvvet sınırı aşınca yakınlaşma yavaşlar ve plato yukarı değil yana büyür. Yükselti Airy izostazisinden ya da esnek levha bükülmesinden gelir:

$$\Delta h = \Delta S\left(1-\frac{\rho_c}{\rho_m}\right),\qquad r = \Delta S\,\frac{\rho_c}{\rho_m},\qquad \frac{r}{\Delta h} = \frac{\rho_c}{\rho_m-\rho_c}$$

Aşınma yükseltiyle ve eğimle artar: $E = k\,h\,[(1-w) + w\,\min(4,\ \text{eğim}/0{,}02)]$.

### Doğrulama

- **Airy kökü:** ρc = 2800, ρm = 3300 kg/m³ için kök/yükselti 5,600; 20 km kalınlaşma 3,030 km yükselti ve 16,970 km kök veriyor.
- **Geri sıçrama:** tepeden 1 km kayaç aşınınca yüzey 151,5 m alçalıyor, kayaçlar 848,5 m yükseliyor.
- **Kabuk korunumu:** 50 milyon yıl sonra kesit alanı, giren ve aşınan kabukla 10⁻¹⁵ duyarlılıkta tutarlı.
- **Aşınmayla alçalma:** model 2,644 km, analitik çözüm 2,645 km; tek sütunun kararlı yükseltisi Ṡ/k ile uyumlu.
- **Esnek levha:** α = 73,79 km (Te = 30 km); dar yükün altında kök model ve analitik çözümde 9,907 km; toplam dengeleme 1,0001.
- **Bouguer anomalisi:** geniş bir kök için model −517,5, tam çözüm −517,6 mGal. Himalaya senaryosunda en düşük değer −537 mGal (Tibet'te gözlenen yaklaşık −500 ile −550).
- **Plato tavanı:** aşınma yokken kabuk 69,49 km'de, yükselti 5,53 km'de duruyor; kuvvet dengesinden beklenen değerle aynı.
- **Gerçek değerlerle:** Himalaya senaryosunda kabuk 69,5 km (Tibet ≈ 70 km), ön cephe aşınması 2,74 mm/yıl (Yüksek Himalaya 2,7 ± 0,3); Doğu Anadolu'da 47,6 km kabuk ve 2,2 km yükselti (gözlenen ≈ 45–46 km ve ≈ 2 km).

### Basitleştirmeler

Model yaklaşık 100 km ölçeğinde ortalama yükselti verir; vadiler ve tek tek zirveler yok (Everest platonun birkaç km üstündedir). Viskozite profili ve en büyük kuvvet ayarlanmış parametrelerdir; hazır senaryolar gerçek değerlere yakın sonuç verecek biçimde seçildi. Magmatik eklenme, alt kabuk akışı, yana kaçış ve ısıl izostazi yok; bu yüzden And Dağları'nın kabuğu modelde gerçekteki 70 km yerine 60 km kalıyor. Kıvrımlar ve faylar kabuğun hesaplanan kısalmasından çizilen görsellerdir.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
