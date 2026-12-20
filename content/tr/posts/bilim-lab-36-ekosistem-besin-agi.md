---
title: "Bilim Lab 36 · Ekosistem ve Besin Ağı: Kurtlar Gidince Çalılara Ne Olur?"
date: 2026-12-21T01:35:00+03:00
summary: "Av ile avcının birbirini döngüler hâlinde kovaladığı faz düzlemini çiz, ortamı zenginleştirince dengenin neden bozulduğunu gör. Sonra yedi türlü bir besin ağından bir türü çıkar ve etkinin zincir boyunca bitkilere kadar inişini izle."
tags: ["Bilim Lab", "Biyoloji", "Ekoloji", "Simülasyon"]
category: "Uygulama"
math: true
---

Avcı çoğalınca av azalır, av azalınca avcı aç kalır. Bu iki nüfus birbirini döngüler hâlinde kovalar ve döngünün biçimini birkaç sayı belirler: avın ne kadar hızlı çoğaldığı, avcının avı ne kadar kolay yakaladığı, bir avı yemenin ne kadar sürdüğü. Daha çok tür birbirine bağlanınca etkiler ağ boyunca aşağı ve yukarı yayılır. Bu simülasyonda iki görünüm var: iki türlü av–avcı sisteminin faz düzlemi ve otlardan kurtlara yedi türlü bir besin ağı.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/36/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/36.jpg" alt="Yedi türlü besin ağı: altta otlar ve çalılar, ortada çekirgeler, tavşanlar ve karacalar, üstte tilkiler ve kesikli çizgiyle çıkarılmış kurtlar; karaca dairesi büyümüş, çalı dairesi küçülmüş; sağ panelde karacaların 1,91 katına çıktığı, çalıların 0,38 katına indiği yazıyor" loading="lazy"><figcaption>Kurtlar ağdan çıkarıldıktan 32 yıl sonra: karacalar neredeyse iki katına çıktı, çalılar üçte birin biraz üstüne indi. Etki bir yırtıcıdan iki basamak aşağı, bitkilere kadar iniyor</figcaption></figure>
</div>

### Neler var

- **Av ve avcı:** faz düzleminde yön alanı, iki türün sabit kaldığı eğriler, denge noktası ve yörünge; tıklayarak yeni başlangıç seçme.
- **Altı ayar:** taşıma kapasitesi (sınırsız da olabilir), avın büyüme hızı, avlanma başarısı, işleme süresi, dönüşüm verimi, avcının ölüm hızı.
- **Dört hazır:** Lotka–Volterra'nın kapalı döngüleri, kararlı denge, zenginleşme paradoksu, avcının tutunamadığı durum.
- **Besin ağı:** otlar, çalılar, çekirgeler, tavşanlar, karacalar, tilkiler ve kurtlar; düğüm büyüklüğü biyokütleyi, çizgi kalınlığı ve akan noktalar yenilen miktarı gösterir; her türün beslenme düzeyi.
- **Müdahaleler:** türleri çıkarma ve geri getirme, bitki verimliliği, karaca ve tilki avlanması; beş hazır senaryo.
- **Grafikler:** nüfuslar zamanla, K'ye göre avın en küçük ve en büyük değeri, avcının beslenme eğrisi; besin ağında dengeye oranla biyokütle, enerji piramidi ve May'in kararlılık sınırı.
- Tarayıcıda çalışan testler, CSV ve görüntü indirme.

### Model

Av ve avcı için Rosenzweig–MacArthur denklemleri kullanılır:

$$\frac{dx}{dt} = r x\Big(1-\frac{x}{K}\Big) - \frac{a x y}{1 + a h x},\qquad \frac{dy}{dt} = \frac{e\,a x y}{1 + a h x} - m y$$

h = 0 ve K sınırsızken bu Lotka–Volterra modelidir. Denge, K eşiği aşınca kararsızlaşır:

$$K_H = 2x^* + \frac{1}{ah},\qquad x^* = \frac{m}{a(e - mh)}$$

Besin ağında bitkiler lojistik büyür, otçullar ve etçiller birden çok avı olan aynı tip beslenme yanıtıyla beslenir. Ağın parametreleri gerçek bir ekosistemden ölçülmedi; yedi türün bir arada yaşadığı bir denge bulunana kadar sayısal olarak arandı.

### Doğrulama

- **Lotka–Volterra:** korunan büyüklük 400 zaman biriminde yalnızca 2 × 10⁻¹¹ oranında değişiyor; küçük döngülerin süresi 8,1116, formülle (2π/√(rm)) aynı.
- **Denge:** benzetim formüldeki dengeye (42,857; 51,020) basamağı basamağına iniyor.
- **Hopf eşiği:** Jacobi matrisinin izinin sıfırlandığı K sayısal olarak 185,7143; Rosenzweig'ın formülü de aynı değeri veriyor.
- **Zenginleşme paradoksu:** K eşiğin 0,9 katıyken av 42,9'da sabit; 1,5 katında 1,7–204 arasında, 3 katında 0,0006–531 arasında dalgalanıyor.
- **Rekabetçi dışlama:** aynı avı yiyen iki avcıdan R*'ı küçük olan (30,3) kazanıyor ve avı tam bu düzeye indiriyor; öteki yok oluyor.
- **Besin ağı:** yedi tür 600 yıl sonra bir arada; kurtlar çıkarılınca karacalar 1,43, tavşanlar 1,54 katına çıkıyor, çalılar 0,55 katına iniyor.
- **May sınırı:** 60 türlü rastgele topluluklarda σ√(SC) = 0,5'te hepsi, 0,9'da %95'i, 1,1'de %35'i, 1,5'te hiçbiri kararlı değil.

### Basitleştirmeler

Nüfuslar sürekli sayılarla gösterilir, rastlantı ve mekân yoktur: herkes herkesle karşılaşabilir. Besin ağındaki adlar yalnızca rolleri hatırlatmak içindir; ağın sayıları gerçek türlerden gelmez. Mevsimler, yaş yapısı, hastalıklar ve ayrıştırıcılar yoktur. Modeldeki enerji aktarım verimleri (otçullara yaklaşık %42, etçillere yaklaşık %3) doğadaki kaba %10 kuralına uymaz.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
