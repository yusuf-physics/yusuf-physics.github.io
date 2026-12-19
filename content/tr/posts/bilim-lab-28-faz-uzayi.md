---
title: "Bilim Lab 28 · Diferansiyel Denklemler ve Faz Uzayı: Geleceği Oklarla Çizmek"
date: 2026-12-20T00:50:00+03:00
summary: "Düzlemin her noktasına bir ok çiz, bir noktadan başlat ve geleceği izle. Tavşan–vaşak döngüleri, zenginleşme paradoksu, sarkacın ayırıcı eğrisi, Van der Pol limit çevrimi; denge noktaları, özdeğerler, Euler ile Runge–Kutta farkı ve gerçek kürk kayıtlarına model uydurma."
tags: ["Bilim Lab", "Matematik", "Diferansiyel denklemler", "Simülasyon"]
category: "Uygulama"
math: true
---

Bir diferansiyel denklem bir büyüklüğün kendisini değil, nasıl değiştiğini söyler. İki büyüklük birbirini etkiliyorsa (av ile avcı, sarkacın açısı ile hızı) her olası durum bir düzlemde bir noktadır ve denklem o noktaya bir ok koyar. Okları izleyen eğriler sistemin bütün olası geleceklerini gösterir: dengeler, sönen sarmallar, bitmeyen döngüler. Bu simülasyonda altı sistemi bu düzlemde inceleyebilir, sayısal yöntemleri karşılaştırabilir ve 1845–1935 tavşan ve vaşak kürk kayıtlarına model uydurabilirsin.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/28/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/28.jpg" alt="Sarkacın faz düzlemi: yatay eksende −3π ile 3π arası açı, düşey eksende açısal hız; gri yön alanı okları, yeşil dikey sıfır eğrileri, turuncu yatay sıfır eğrisi; 2π aralıklarla merkezler ve aralarında eyer noktaları; ortada iç içe iki kapalı salınım yörüngesi, üstte ve altta tepeyi aşıp dönen iki dalgalı yörünge; sağda seçili dengenin türü (merkez), özdeğerler ±1,00i, periyot 6,743 s ve enerji sapması 4·10⁻¹⁰" loading="lazy"><figcaption>Sönümsüz sarkacın faz düzlemi: ortadaki kapalı eğriler ileri geri salınım, üstteki ve alttaki dalgalı eğriler sarkacın tepeyi aşıp dönmesi. Seçili yörüngenin periyodu 6,743 s; RK4 ile 22 s sonra enerji 4·10⁻¹⁰ oranında değişmiş</figcaption></figure>
</div>

### Neler var

- **Faz düzlemi:** yön alanı okları, sıfır eğrileri (x′ = 0 ve y′ = 0), sürüklenen bir parçacık bulutu. Düzleme tıklayınca o noktadan bir yörünge başlıyor; denge noktaları kararlı, kararsız ve eyer işaretleriyle çiziliyor.
- **Altı sistem:** Lotka–Volterra av–avcı, taşıma kapasitesi eklenmiş av–avcı, doymuş avcılı Rosenzweig–MacArthur modeli, sönümlü ya da sönümsüz sarkaç, Van der Pol salınıcısı ve parametreleri serbest doğrusal sistem.
- **Canlı ölçüm:** seçili dengenin türü ve özdeğerleri, iz ve determinant, seçili yörüngenin periyodu ve korunan büyüklüğün (Lotka–Volterra'da V, sarkaçta enerji) sayısal sapması.
- **Üç grafik:** seçili yörüngenin zaman serisi; bütün dengelerin iz–determinant düzlemindeki yeri (doğrusal sistemde bu düzleme tıklayarak matris seçilebiliyor); Euler, Heun ve Runge–Kutta 4 yöntemlerinin adım boyuna göre hatası (log–log).
- **Hazır senaryolar:** av–avcı döngüleri, Euler kayması, taşıma kapasitesi, zenginleşme paradoksu ve fakir çevre, sarkaçta salınım ve dönme, sönümlü sarkaç, Van der Pol ve gevşeme salınımı, doğrusal sarmal ve eyer.
- **Gerçek veri:** Hudson's Bay Company'nin 1845–1935 kar tavşanı ve Kanada vaşağı kürk kayıtları. 20 yıllık bir pencere seçip Lotka–Volterra modelini uydurmak, verinin faz düzlemindeki dönüş yönünü ve vaşağın gecikmesini görmek mümkün; uydurulan parametreler tek tıkla faz düzlemine aktarılabiliyor.
- CSV ve görüntü indirme.

### Model

Her sistem iki birinci mertebe denklemden oluşuyor. Örneğin Lotka–Volterra:

$$\dot x = \alpha x - \beta x y,\qquad \dot y = \delta x y - \gamma y,\qquad V = \delta x - \gamma\ln x + \beta y - \alpha \ln y = \text{sabit}$$

Denge noktalarında Jacobi matrisinin izi ve determinantı dengenin türünü belirliyor: determinant negatifse eyer, pozitifse iz negatifken kararlı, pozitifken kararsız; iz² < 4·det ise sarmal, değilse düğüm.

$$\lambda^2 - (\operatorname{iz} J)\,\lambda + \det J = 0$$

Rosenzweig–MacArthur modelinde ($\dot x = x(1-x/K) - xy/(1+x)$, $\dot y = bxy/(1+x) - my$) denge, $K = 1 + 2x^\ast$ eşiğini geçince kararlılığını yitiriyor ve bir limit çevrim doğuyor (Hopf çatallanması). Yörüngeler seçilen yöntemle (Euler, Heun ya da RK4) sabit adımla ilerliyor; veri uydurma, model ile verinin logaritmaları arasındaki farkların kareleri toplamını Nelder–Mead yöntemiyle en aza indiriyor.

### Doğrulama

- **Yöntemlerin mertebesi:** tam çözümü bilinen doğrusal bir sistemde adım yarıya inince hata Euler'de 2,07, Heun'da 4,03, RK4'te 16,1 kat azalıyor (log₂ oranı 1,05 / 2,01 / 4,01).
- **Korunan büyüklük:** Lotka–Volterra'da h = 0,1 yılla 50 yıl sonra V'nin göreli değişimi Euler'de 0,37, Heun'da 1,0·10⁻⁴, RK4'te 7,5·10⁻⁹. Sarkaçta RK4 ile t = 200'de enerji 3,7·10⁻¹⁰ oranında değişiyor; Euler enerjiyi iki katına çıkarıyor.
- **Periyotlar:** Lotka–Volterra'nın küçük salınım periyodu sayısal 9,2441 yıl, formül 2π/√(αγ) 9,2440 yıl. Sarkaçta 0,1–2,5 rad genlikler için sayısal periyot eliptik integralle bulunan tam değere 10⁻¹² içinde eşit (genlik 2,5 rad'da 10,36 s). Van der Pol limit çevriminin periyodu μ = 1'de 6,66329, literatürle aynı; μ = 0,1'de genlik 2,0001.
- **Hopf eşiği:** Rosenzweig–MacArthur'da (m = 0,2, b = 0,5) izin sıfırlandığı K sayısal olarak 2,333333, formül 1 + 2x* ile aynı.
- **Jacobi ve dengeler:** analitik Jacobi matrisleri sayısal türevle 10⁻¹⁰ düzeyinde uyuşuyor; formülle bulunan bütün denge noktalarında |f| < 2·10⁻¹⁵.
- **Gerçek veri:** 1900–1920 penceresinde uydurmanın log hatası 0,73, modelin küçük salınım periyodu 9,1 yıl. 1845–1935 boyunca vaşak kürkü tavşanınkini ortalama 1 yıl geriden izliyor; dokuz on yıllık pencerenin dokuzunda da faz düzlemindeki dönüş Lotka–Volterra'nın beklediği gibi saat yönünün tersine.

### Basitleştirmeler

Modeller iki boyutlu ve belirlenimci: rastgelelik, mevsimler, yaş yapısı ve mekân yok. Kürk kayıtları hayvan sayısı değil, ticareti yapılan kürk sayısıdır; avcı sayısı ve fiyatlar yıllar içinde değişti. Lotka–Volterra gerçek tavşan–vaşak döngüsünü tam açıklamıyor: uydurulan parametreler seçilen pencereye göre birkaç kat değişiyor, ama periyot her pencerede 9–10 yıl çıkıyor. Yani veri döngünün süresini iyi belirliyor, dört hızı tek tek belirleyemiyor. Uydurma her seferinde altı başlangıç noktasından bulunan en iyi yerel çözümdür.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
