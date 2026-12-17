---
title: "Bilim Lab 20 · Sera Etkisi ve Dünya'nın Enerji Dengesi: Okyanus Neden Isınmayı Geciktirir?"
date: 2026-12-18T00:54:00+03:00
summary: "Güneş ışığı girer, kızılötesi çıkar; CO₂ çıkışı zorlaştırınca Dünya dengeyi yeniden bulana kadar ısınır. Fotonlu atmosfer sahnesi, iki kutulu okyanus modeliyle SSP senaryoları, gri katman modeli, Venüs–Dünya–Mars ve kartopu Dünya histerezisi."
tags: ["Bilim Lab", "İklim", "Sera etkisi", "Simülasyon"]
category: "Uygulama"
math: true
---

Dünya, Güneş'ten aldığı enerjiyi kızılötesi ışınım olarak uzaya geri verir. Atmosferdeki CO₂ ve su buharı bu ışınımın bir kısmını tutup yeniden yaydığı için yüzey, atmosfersiz bir gezegene göre yaklaşık 33 °C daha sıcaktır. CO₂ arttıkça uzaya giden ışınım azalır ve gezegen, gelen ile giden enerji yeniden eşitlenene kadar ısınır. Bu ısınma hemen olmaz: fazla enerjinin büyük kısmı okyanusa gider ve derin okyanus yüzyıllar içinde ısınır. Bu simülasyonda CO₂ senaryolarını 1850'den 2300'e kadar oynatabilir, atmosferi katman katman kurabilir ve buzun albedo etkisinin Dünya'yı nasıl tamamen dondurabileceğini görebilirsin.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/20/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/20.jpg" alt="Koyu uzay arka planında, eğri gezegen yüzeyinin üstünde kesikli çizgilerle ayrılmış üç atmosfer katmanı; yukarıdan inen sarı güneş ışığı fotonları, birkaç beyaz yansıyan foton ve katmanlar arasında gidip gelen kırmızı dalgalı kızılötesi fotonlar; sağda sıcaklık çubuğu, yan panelde yıl, ısınma, CO₂, zorlama ve enerji dengesizliği değerleri ile ayar kaydırıcıları" loading="lazy"><figcaption>SSP2-4.5 senaryosu, 2086: CO₂ 588 ppm, ısınma +2,23 °C, enerji dengesizliği +1,09 W/m². Yüzeydeki ısınma, bu zorlamanın denge değerinin (3,11 °C) 0,72 katı</figcaption></figure>
</div>

### Neler var

- **Foton sahnesi:** sarı güneş ışığı fotonları gelir, bir kısmı bulutlardan ve yüzeyden yansır. Yüzeyden çıkan kırmızı kızılötesi fotonlar atmosfer katmanlarında soğurulup rastgele yukarı ya da aşağı yeniden yayılır. CO₂ arttıkça soğurma olasılığı artar (görsel, nicel değil).
- **Senaryolar:** SSP1-1.9, SSP1-2.6, SSP2-4.5, SSP3-7.0, SSP5-8.5, ani 2 × CO₂, yılda %1 artış ve 2025'te sabit derişim. 1850–2025 arası ölçülmüş CO₂ (Law Dome buz çekirdeği ve Mauna Loa).
- **Ayarlar:** iklim duyarlılığı (ECS), okyanus karışık katmanının derinliği, 2026'dan sonra albedo değişimi ve CO₂ dışı etkenler için kaba bir çarpan.
- **Grafikler:** CO₂ derişimi, yüzey ve derin okyanus ısınması (NASA GISTEMP gözlemleri ve IPCC AR6 aralıklarıyla), zorlama ve enerji dengesizliği.
- **Gri atmosfer:** 0–8 katman, katman başına soğurma, albedo ve güneş ışınımı; Venüs, Dünya ve Mars hazır ayarları, katman sıcaklıkları ve akı okları.
- **Kartopu Dünya:** Budyko–Sellers tipi enlem modelinde güneşi kısıp açarak buz çizgisinin histerezisini izleme.
- **Gerçek sayılar tablosu** (NOAA, IPCC AR6, WMO, MGM) ve CSV ve görüntü indirme.

### Model

Etkin ışınım sıcaklığı, soğurulan güneş ışığının kara cisim ışınımına eşit olduğu sıcaklıktır:

$$T_e = \left(\frac{S(1-\alpha)}{4\sigma}\right)^{1/4} \approx 255\ \mathrm{K},\qquad T_s = T_e\,(N+1)^{1/4}$$

ikincisi tam soğuran N katmanlı gri atmosferdeki yüzey sıcaklığıdır. CO₂ zorlaması Myhre vd. (1998) ifadesiyle hesaplanıyor; senaryolar iki kutulu enerji dengesi modeliyle (karışık katman ve derin okyanus) çalışıyor:

$$\Delta F = 5{,}35\,\ln\frac{C}{C_0},\qquad C\frac{dT}{dt} = F - \lambda T - \gamma (T - T_D),\qquad C_D\frac{dT_D}{dt} = \gamma (T - T_D)$$

Burada λ = ΔF₂ₓ / ECS, C ≈ 7,6 W yıl m⁻² K⁻¹ (80 m), C<sub>D</sub> = 106 W yıl m⁻² K⁻¹, γ = 0,7 W m⁻² K⁻¹ (Geoffroy vd. 2013 model ortalamalarına yakın). Senaryo derişimleri Meinshausen vd. (2020) tablolarından. Enlem modeli North vd. (1981) katsayılarını kullanıyor: uzun dalga A + BT, yayılmalı ısı taşınımı, −10 °C'nin altında buz.

### Doğrulama

- **Etkin sıcaklık:** S = 1361 W/m², albedo 0,3 için 254,6 K; Venüs ve Mars için NASA değerleriyle aynı (226,6 ve 209,8 K).
- **Gri atmosfer:** sayısal çözüm tek katmanda T<sub>s</sub>/T<sub>e</sub> = 1,18921 = 2<sup>1/4</sup>, dört katmanda 1,49535 = 5<sup>1/4</sup>; uzaya giden ışınım soğurulan güneş ışığına eşit. T<sub>s</sub> = 288 K için tek katmanın soğurması ε = 0,779.
- **Zorlama:** 2 × CO₂ için 3,708 W/m² (IPCC TAR: 3,7; AR6 etkin zorlama 3,93). 2019 için 2,07 W/m² (AR6: 2,16).
- **İki kutulu model:** 5000 yılda ΔT = ΔF/λ = 3,0000 °C; enerji korunumu hatası 10⁻⁶ W yıl/m²'nin altında; analitik çözümle en büyük fark 10⁻⁷ °C. Yılda %1 artışla geçici tepki (TCR) 1,93 °C (AR6: 1,8 [1,4–2,2]).
- **Gözlemle karşılaştırma:** yalnız CO₂ ile 2011–2020 ortalaması 0,95 °C, CO₂ dışı çarpanla 1,20 °C (AR6 gözlem: 1,09 [0,95–1,20]). 2006–2018 enerji dengesizliği 0,61 W/m² (gözlem 0,79 [0,52–1,06]).
- **Enlem modeli:** sabit albedoyla T₀ = 14,97 °C ve T₂ = −27,95 °C, analitik çözümle aynı (makale: 14,97 ve −28,0). Bugünkü güneşte buz çizgisi 72,9° (makale: sin φ = 0,95, yaklaşık 72°). Aynı güneş altında ikinci kararlı durum: −36,4 °C'lik kartopu. Güneş 0,876'ya inince donuyor, erimek için 1,324 gerekiyor (analitik: 1,323).

### Basitleştirmeler

Zorlama yalnızca CO₂'den geliyor; metan, azot oksit ve aerosoller ayrı ayrı modellenmiyor. “CO₂ dışı etkenler” kutusu zorlamayı sadece AR6'nın 2019 oranıyla (2,72 / 2,16) ölçekliyor. Karbon döngüsü yok, derişim senaryodan alınıyor. Geri besleme parametresi sabit; volkanlar, Güneş döngüsü ve El Niño olmadığı için model yıllık dalgalanmaları göstermiyor. Fotonların sayısı ve hareketi yalnızca görsel. Enlem modelinde mevsim, kara–okyanus ayrımı ve bulut değişimi yok; kartopu eşikleri parametrelere çok duyarlı. Sonuçlar mekanizmaları göstermek içindir, iklim tahmini değildir.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
