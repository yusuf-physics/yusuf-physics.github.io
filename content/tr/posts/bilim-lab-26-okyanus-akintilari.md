---
title: "Bilim Lab 26 · Okyanus Akıntıları ve Gelgitler: Gulf Stream Neden Batıda?"
date: 2026-12-19T14:40:00+03:00
summary: "Ay'ın çekimi, rüzgâr, ısı ve tuz okyanusu nasıl hareket ettirir? Gerçek limanlar için gelgit tahmini ve Fundy rezonansı, Stommel'in rüzgârlı havzası ve batı sınır akıntısı, iki kutulu termohalin modelinde devrilme eşiği, Jin'in El Niño salınıcısı ve gerçek ONI verisi."
tags: ["Bilim Lab", "Oşinografi", "Okyanus akıntıları", "Simülasyon"]
category: "Uygulama"
math: true
---

Okyanus hiç durmaz. Ay ve Güneş'in çekimi suyu günde iki kez kabartır; Fundy Körfezi'nde gelgit aralığı 16 metreyi bulurken Antalya'da birkaç karıştır. Rüzgârlar okyanus havzalarında dev döngüler kurar ve Dünya'nın dönmesi bu döngülerin dönüş akıntısını batı kıyısına sıkıştırır: Gulf Stream böyle doğar. Daha derinde, ısı ve tuzun yoğunluğa etkisi kuzeyde batan, yüzyıllar süren bir dolaşımı sürdürür. Pasifik'te ise rüzgâr ile deniz sıcaklığı arasındaki geri besleme birkaç yılda bir El Niño'yu doğurur. Bu simülasyon bu dört motoru dört bölümde, gerçek ölçümlerle karşılaştırarak çalıştırıyor.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/26/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/26.jpg" alt="15°K ile 45°K arasında dikdörtgen bir okyanus havzası: turuncu renkli saat yönünde döngü, beyaz akım çizgileri batı kıyısında sıkışıyor, parçacıklar döngüyü izliyor, sağda rüzgâr okları; sağ panelde 24,1 Sv taşınım, 0,79 m/s batı akıntısı ve β, sürtünme, rüzgâr ayarları" loading="lazy"><figcaption>Stommel havzası, Kuzey Atlantik ayarları: döngü 24,1 Sv taşıyor, dönüş akıntısı batıda 40 km'lik bir şeride sıkışıyor ve batıdaki en büyük hız doğudakinin 86 katı</figcaption></figure>
</div>

### Neler var

- **Gelgitler:** kuzey kutbunun üstünden Dünya, Ay, Güneş yönü, gelgit kuvveti okları ve abartılı şişkinlik. Tarih kaydırıcısıyla 60 gün ileri git, kuvvetli ve ölü gelgiti izle.
- **Gerçek limanlar:** Burntcoat Head, Eastport, Anchorage, Boston, Seattle, Honolulu, Pensacola, Venedik, Antalya, İskenderiye ve Varna için harmonik sabitlerle 30 günlük tahmin; bileşen genlikleri, biçim sayısı ve gelgit türü. Ay'ı ya da Güneş'i kapatarak katkılarını ayır.
- **Rezonans:** çeyrek dalga körfez modeli; uzunluk, derinlik ve sürtünmeyle uçtaki büyütmeyi gör. Fundy + Maine, yalnız Fundy, Adriyatik benzeri ve kısa sığ körfez hazır ayarları.
- **Rüzgârlı havza:** Stommel (1948) modeli; akım fonksiyonu, akım çizgileri, 700 parçacık, β, dip sürtünmesi ve rüzgâr ayarları. β = 0 ile batı akıntısının nasıl kaybolduğunu gör. Hız profili, Sverdrup karşılaştırması ve Ekman pompalaması grafikleri.
- **Termohalin dolaşım:** Stommel (1961) iki kutulu model; tatlı su akısını değiştir, denge diyagramında devrilme eşiğini, yavaş taramayla histerezisi, erime atımıyla dolaşımın çöküşünü izle. RAPID ölçümüyle karşılaştırma.
- **El Niño:** Jin (1997) yeniden dolma salınıcısı, gürültülü rüzgâr patlamalarıyla; ekvatoral Pasifik kesiti, faz düzlemi, 1950–2026 gerçek ONI verisi ve iki güç spektrumu.
- **İstanbul Boğazı:** iki katlı akışın şematik çizimi; gerçek sayılar tablosu, kaynaklar ve tarayıcıda çalıştırılabilen 23 doğrulama testi. CSV kopyalama.

### Model

Gelgit tahmini, gökcisimlerinin konumundan hesaplanan açılarla harmonik bileşenlerin toplamı:

$$\eta(t) = \sum_i f_i H_i \cos\big(V_i(t) + u_i - G_i\big)$$

Uzunluğu L, derinliği h olan körfezin uçtaki büyütmesi ve doğal dönemi:

$$\frac{\eta_\mathrm{uç}}{\eta_\mathrm{ağız}} = \frac{1}{|\cos kL|},\qquad k^2 = \frac{\omega(\omega - i r)}{g h},\qquad T_0 = \frac{4L}{\sqrt{g h}}$$

Rüzgârlı havzada akım fonksiyonu ψ, rüzgârın dönmesi, dip sürtünmesi ve Coriolis parametresinin enlemle değişimi (β) arasında dengelenir:

$$r\,\nabla^2\psi + \beta\,\frac{\partial\psi}{\partial x} = \frac{\nabla\times\boldsymbol{\tau}}{\rho},\qquad \delta = \frac{r}{\beta}$$

İki kutulu modelde dolaşım yoğunluk farkıyla orantılı; tatlı su akısı F tuz farkını büyütür:

$$q = k(\alpha\Delta T - \beta\Delta S),\qquad V\frac{d\Delta S}{dt} = 2 S_0 F - 2|q|\,\Delta S$$

El Niño için doğu Pasifik sıcaklığı T ve batı termoklin derinliği h:

$$\frac{dT}{dt} = R\,T + \gamma h - e_n (h + bT)^3 + \xi(t),\qquad \frac{dh}{dt} = -r h - \alpha b T$$

### Doğrulama

- **Gelgit kuvveti:** Ay / Güneş oranı 2,177; Ay'ın denge gelgiti (tepe–çukur) 0,535 m, Güneş'inki 0,246 m. M2 dönemi 12,4206 saat, kuvvetli–ölü gelgit dönemi 14,765 gün.
- **Boston:** 8 bileşenli tahmin, NOAA'nın 1–7 Mart 2026 saatlik tahminlerinden 8,8 cm RMS sapıyor (genlik 137 cm).
- **Körfez:** 120 hücreli sayısal kanal 7,841, analitik formül 7,851 kat büyütme veriyor. Adriyatik benzeri K1 için 4,954 / 4,948.
- **Biçim sayısı:** Boston 0,16 (yarım günlük), Seattle 0,97 (karışık), Pensacola 11,2 (günlük).
- **Stommel:** sayısal çözüm analitik çözümden en çok %0,82 ayrılıyor; yinelemeli çözücü doğrudan çözücüyle %0,37 içinde. Sınır tabakası kalınlığı 100,4 km (beklenen 99,1). β = 0'da batı / doğu hız oranı 1,000.
- **Devrilme eşiği:** τT → 0 sınırında analitik ve sayısal 0,3531 Sv. Yavaş taramada çöküş 0,3280 Sv'de (denge eğrisi 0,3242); geri açılma ancak F ≈ −0,0005 Sv'de. F = 0,2 Sv'de dolaşım 16,47 Sv (RAPID 2004–2012 ortalaması 17,2 Sv).
- **El Niño:** kritik bağlaşımda dönem 3,420 yıl (analitik 3,420); μ = 0,6'da sönüm oranı −0,0625 (boyutsuz zaman biriminde; analitik (15/16)(μ − 2/3) ile aynı). Gürültülü modelde standart sapma 0,82 °C, gerçek ONI'de 0,80 °C; baskın dönem 3,4 ve 3,6 yıl.

### Basitleştirmeler

Denge gelgiti Love sayılarını ve okyanus dinamiğini içermez; liman tahminleri yalnızca sekiz bileşen kullanır. Körfez tek boyutlu, sabit derinlikli ve doğrusal sürtünmeli. Stommel havzası dikdörtgen, tek katmanlı ve doğrusal; Gulf Stream'in kıyıdan ayrılması, girdaplar ve kıyı biçimi yok. İki kutulu termohalin model kavramsal: gerçek AMOC'un eşiğe ne kadar uzak olduğunu söylemez; bu konudaki tahminler tartışmalı ve IPCC AR6 21. yüzyılda ani çöküşü olası görmüyor. El Niño modelinde mevsim döngüsü ve Batı Pasifik rüzgâr patlamalarının durum bağımlılığı yok. İstanbul Boğazı akışı yaklaşık değerlerle şematik çizildi. Kaynaktan kontrol edilmedi: Marsigli'nin 1681 deneyinin tarihi; Akdeniz için verilen "tipik 10–30 cm aralık" ölçümlerden kaba bir çıkarımdır.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
