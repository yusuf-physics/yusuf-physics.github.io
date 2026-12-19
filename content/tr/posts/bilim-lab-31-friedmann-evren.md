---
title: "Bilim Lab 31 · Friedmann Evren Simülatörü: Evrenin Geçmişi ve Kaderi"
date: 2026-12-20T01:40:00+03:00
summary: "Madde, ışınım, karanlık enerji ve eğrilik: evrenin geçmişini ve kaderini dört sayı belirler. Oranları değiştir; evrenin yaşını, Büyük Çöküşü, Büyük Yırtılmayı ve Büyük Patlamasız evrenleri gör, sonra 580 gerçek süpernovayla hangi evrende yaşadığımızı sına."
tags: ["Bilim Lab", "Fizik", "Kozmoloji", "Simülasyon"]
category: "Uygulama"
math: true
---

Evrenin nasıl genişlediğini tek bir denklem söyler: Alexander Friedmann'ın 1922'de Einstein'ın genel görelilik denklemlerinden çıkardığı denklem. İçine evrende ne kadar madde, ışınım ve karanlık enerji olduğunu ve uzayın ne kadar eğri olduğunu koyarsan, evrenin geçmişini ve geleceğini verir: kaç yaşında olduğunu, sonsuza dek mi genişleyeceğini, bir gün geri mi çökeceğini, yoksa parçalanıp mı gideceğini. Bu simülasyonda bu oranları değiştirip farklı evrenler kurabilir, sonra 580 Ia tipi süpernovanın gerçek ölçümleriyle hangisinin bizim evrenimiz olduğunu sınayabilirsin.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/31/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/31.jpg" alt="Planck 2018 evreni: solda ölçek çarpanının zamanla değişimi, bugün 13,8 milyar yılda a = 1 ve yaklaşık 7,7 milyar yılda başlayan hızlanma işaretli; ortada galaksilerin dağılımı, 46,1 milyar ışık yılı yarıçaplı parçacık ufku ve 14,5 milyar ışık yılı yarıçaplı Hubble küresi; sağda evrenin yaşı 13,80 milyar yıl, kader 'sonsuz, hızlanan genişleme' ve ayar sürgüleri" loading="lazy"><figcaption>Planck 2018 evreni: yaş 13,80 milyar yıl, genişleme 6,1 milyar yıl önce hızlanmaya başladı. Sağdaki çerçevede bugün gözlenebilen evrenin sınırı (parçacık ufku, 46 milyar ışık yılı) ve Hubble küresi</figcaption></figure>
</div>

### Neler var

- **Ölçek çarpanı a(t):** evrenin "boyutunun" Büyük Patlamadan bu yana değişimi. Grafikte sürükleyerek herhangi bir ana gidilebiliyor; Planck 2018 evreni kesikli gri eğriyle karşılaştırma için hep görünüyor.
- **Galaksi alanı:** seçilen andaki galaksiler, parçacık ufku (bugüne kadar ışığı bize ulaşabilmiş en uzak nokta) ve Hubble küresi (ışıktan hızlı uzaklaşmanın başladığı uzaklık). z > 1090'da evren saydam değildir; o zaman yalnızca sıcak plazma görünür.
- **Hazır evrenler:** bizim evren, Einstein–de Sitter (yalnız madde), boş (Milne) evren, Büyük Çöküş, eksi Λ ile çöküş, Büyük Yırtılma (w = −1,5), Büyük Patlaması olmayan sıçrayan evren ve 1990'ların "Λ yok" tahmini.
- **Ayarlar:** H₀, Ωm, ΩΛ, karanlık enerjinin durum denklemi w, düz evren ve ışınım seçenekleri.
- **Üç grafik:** Ωm–ΩΛ düzlemi (tıklayarak evren seçilir; Büyük Patlamasız ve çöken bölgeler, düz evren ve hızlanma çizgileri, süpernovaların izin verdiği alan); kırmızıya kaymaya göre ışığın yolculuk süresi, kaynağın bugünkü uzaklığı ve ışığın çıktığı andaki uzaklık; madde, ışınım, karanlık enerji ve eğriliğin paylarının zamanla değişimi.
- **Gerçek veri:** Union2.1 derlemesindeki 580 Ia tipi süpernovanın Hubble diyagramı, boş evrene göre fark grafiği, χ², düz evren için Ωm uydurması ve Ωm–ΩΛ düzleminde en iyi nokta.
- Okumalar: yaş, kader, H, kozmik arka plan sıcaklığı, eğrilik, yavaşlama parametresi, ivmenin başladığı an, gözlenebilir evrenin yarıçapı. CSV ve görüntü indirme.

### Model

$$H^2(a) = H_0^2\left[\Omega_r a^{-4} + \Omega_m a^{-3} + \Omega_k a^{-2} + \Omega_\Lambda a^{-3(1+w)}\right],\qquad \Omega_k = 1 - \Omega_m - \Omega_r - \Omega_\Lambda$$

$$\frac{\ddot a}{a} = -\frac{H_0^2}{2}\sum_i (1+3w_i)\,\Omega_i\,a^{-3(1+w_i)}$$

Yaş ve uzaklıklar integrallerle (Simpson), a(t) eğrisi ikinci denklemin Runge–Kutta 4 ile çözümüyle bulunuyor; Büyük Patlamasız evrenlerde geçmişe doğru çözüm, a'nın en küçük olduğu sıçrama noktasından geçiyor. Süpernova χ²'sinde parlaklığın sıfır noktası (H₀ ve mutlak parlaklıkla birlikte) analitik olarak serbest bırakılıyor, yani veri yalnızca eğrinin biçimini sınıyor.

### Doğrulama

- **Tam çözümler:** yalnız madde evreninde yaş 2/(3H₀) = 9,3123, boş evrende 1/H₀ = 13,9685 milyar yıl (H₀ = 70). Düz ΛCDM'de sayısal yaş kapalı formülle 10⁻¹⁵ düzeyinde, diferansiyel denklem çözümüyle 10⁻⁵ düzeyinde aynı.
- **Büyük Çöküş:** Ωm = 2'de Patlamadan Çöküşe süre 6,28315/H₀; sikloid çözümünün değeri 2π = 6,28319.
- **Uzaklıklar:** ışıklılık uzaklığı Mattig'in (1958) formülüyle 10⁻¹² düzeyinde aynı.
- **Planck 2018:** yaş 13,795 milyar yıl (Planck: 13,797 ± 0,023); hızlanma z = 0,631'de başlıyor; madde ile ışınım z = 3422'de eşit.
- **Büyük Yırtılma:** w = −1,5'te yırtılmaya 21,7 milyar yıl; Caldwell, Kamionkowski ve Weinberg (2003) yaklaşık 22 milyar yıl veriyor.
- **Sınırlar:** Büyük Patlamasız ve çöken evrenlerin Ωm–ΩΛ düzlemindeki sınırları sayısal çözümle 18 noktanın 18'inde uyuşuyor; Ωm = 0,3 için Patlamasız sınır ΩΛ = 1,713.
- **Süpernovalar:** düz evren uydurması Ωm = 0,278 (0,258–0,297), χ² = 562 / 578 serbestlik derecesi. Tam hata kovaryansıyla yapılan analizler 0,296 civarı buluyor. Aynı veride χ²: Einstein–de Sitter 1171, açık madde evreni 711, ΛCDM 562.
- **Gözlenebilir evren:** parçacık ufku 46,1 milyar ışık yılı; kozmik mikrodalga arka planın kaynağına bugünkü uzaklık 45,2 milyar ışık yılı.

### Basitleştirmeler

Evren tamamen homojen ve izotrop kabul ediliyor; galaksiler, kümeler ve yapı oluşumu yok (galaksi alanı yalnızca genişlemeyi göstermek için rastgele dağılmış noktalardır). Nötrinolar ışınımın içinde kütlesiz sayılıyor. Karanlık enerjinin w'si sabit. Süpernova hataları yalnızca köşegen; sistematik hata kovaryansı kullanılmadığı için Ωm biraz düşük çıkıyor. Şişme (enflasyon) ve Planck zamanına yakın fizik modelde yok.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
