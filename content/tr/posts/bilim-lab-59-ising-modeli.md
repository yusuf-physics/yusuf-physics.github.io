---
title: "Bilim Lab 59 · Ising Modeli: Bir Mıknatısın Faz Geçişi, Kritik Nokta ve Onsager’ın Kesin Çözümü"
date: 2026-12-31T01:10:00+03:00
summary: "256 × 256 spinlik bir mıknatısı ısıt, soğut, alanla zorla. Soğukta örgü tek yöne kilitlenir, sıcakta dağılır, tam Tc = 2,269’da her boyutta adalar iç içe geçer. Metropolis, ısı banyosu, Wolff kümesi ve Kawasaki algoritmaları; ölçtüğün mıknatıslanma, enerji ve ısı sığası Onsager’ın kesin çözümünün üstüne düşer. Kaba taneleşme, çekirdeklenme, faz ayrışması, antiferromanyet. Sıcaklık taraması ve Binder kesişimi, ortalama alan ile kesin çözüm, histerezis, kritik yavaşlama, spinlerle hafıza (Hopfield ağı) ve 4 × 4 örgünün 65 536 durumunun tam sayımı. 17 testle sınandı."
tags: ["Bilim Lab", "Fizik", "Simülasyon"]
category: "Uygulama"
math: true
---

Bir demir parçasını 770 °C’nin üstüne ısıtırsan mıknatıslığını kaybeder, soğuttuğunda geri kazanır. Bu Curie sıcaklığında madde bir fazdan ötekine geçer, tıpkı suyun buza dönüşmesi gibi. Wilhelm Lenz 1920’de bu geçişi anlamak için akla gelebilecek en basit modeli önerdi. Her örgü noktasında yalnızca yukarı ya da aşağı bakabilen bir spin var, komşu spinler aynı yöne bakmak istiyor, sıcaklık ise onları karıştırıyor. Öğrencisi Ernst Ising tek boyutta modelin hiç geçiş vermediğini buldu ve hayal kırıklığına uğradı. Yirmi yıl sonra Lars Onsager iki boyutlu modeli kesin olarak çözdü: geçiş var ve tam olarak $T_c = 2/\ln(1+\sqrt2)$’de oluyor. Bu laboratuvarda o örgü önünde. Isıtıyor, soğutuyor, alanla zorluyor ve ölçtüğün her sayıyı Onsager’ın formülleriyle karşılaştırıyorsun.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/59/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · kurulum gerekmez</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/59.jpg" alt="256 × 256 spinlik kare örgü kritik sıcaklıkta: lacivert (aşağı) bir denizde her boyutta kehribar renkli (yukarı) adalar, büyük adaların içinde küçük göller. Sağda sıcaklık, alan, etkileşim ve algoritma ayarları" loading="lazy"><figcaption>Kritik noktada örgü: büyük adaların içinde küçük adalar, onların içinde daha küçükleri</figcaption></figure>
</div>

### Neler var

- **Örgü:** 16 × 16’dan 256 × 256’ya kadar periyodik kare örgü, her pikselde bir spin. Fareyle spinleri yukarı ya da aşağı boyayabilir, bir bölgeyi karıştırabilirsin. Dört görünüm: spinler, alan duvarları, Wolff’un son çevirdiği küme ve antiferromanyet için “katlı” görünüm.
- **Ayarlar:** sıcaklık, dış alan, ferro ya da antiferro etkileşim; dört algoritma: **Metropolis**, **ısı banyosu** (Glauber), **Wolff kümesi** ve mıknatıslanmayı koruyan **Kawasaki**; sekiz başlangıç durumu (rastgele, hepsi yukarı, yarı yarıya, damla, satranç, 50:50 ve 70:30 karışım).
- **Ölçümler:** her taramada mıknatıslanma ve enerji; dengeye gelince ortalama $|m|$, enerji, ısı sığası $C$, alınganlık $\chi$, Binder kümülantı $U_4$, alan boyu ve kabul oranı ya da ortalama küme boyu. Onsager’ın kesin değerleri yanlarında.
- **Grafikler:** mıknatıslanma ve enerjinin zaman serisi (kesin değerler kesikli), $m$’nin histogramı (sıcakta tek tepe, soğukta iki), ilinti fonksiyonu $G(r)$ (kesin ilinti uzunluğuyla ya da kritik noktada $r^{-1/4}$ ile), ve “Ölçümü grafiğe ekle” ile topladığın noktaların Onsager eğrisi üzerindeki yeri.
- **On iki hazır düzen:** sıcak, kritik nokta, soğuk mıknatıs, ani soğutma, yavaş soğutma, küçülen damla, çekirdeklenme, iki alan duvarı, antiferromanyet, 50:50 faz ayrışması, 70:30 damlacıklar, küçük örgü.
- **Altı araç:** **sıcaklık taraması** (8, 16 ve 32’lik örgülerde $|m|$, $e$, $C$, $\chi$ ve $U_4$; tepelerin büyümesi ve Binder kesişiminden $T_c$); **ortalama alan** (zincir, bal peteği, kare ve üçgen örgüde $m=\tanh((zJm+h)/T)$’nin çizgesel çözümü, ortalama alan, Bethe ve kesin $T_c$); **histerezis** (alan süpürülürken mıknatıslanma döngüsü, kalıcı mıknatıslanma ve zorlayıcı alan, yanında küçük örgü); **kritik yavaşlama** (Metropolis ile Wolff’un özilinti süreleri, farklı boylardan dinamik üs); **Hopfield hafızası** (400 spinlik ağa desen sakla, bozuk ipucundan hatırlat, kapasite eğrisi); **tam sayım** (4 × 4 örgünün enerji düzeyleri, 3 × 3 ve 4 × 4’ün kesin ısı sığası, alınganlığı ve Binder kümülantı).
- **Başvuru:** demirden suyun kritik noktasına on bir malzemenin geçiş sıcaklığı, ortalama alan, 2B ve 3B Ising ile deneylerin kritik üsleri, sözlük, 1895’ten 2024’e tarihçe, altı yaygın yanlış.
- **Bir model, birçok sistem:** örgü gazı, alaşımlar, sinir ağları, görüş dinamiği, görüntü temizleme ve eniyileme.
- **On bölümlük teori**, sekiz “kendin dene” sorusu, paylaşım kodu, geri alma, CSV ve görüntü indirme.

### Model

**Enerji.** Kare örgünün her noktasında $s_i=\pm1$. Yalnızca en yakın komşu çiftleri ve dış alan sayılır:

$$E = -J\sum_{\langle ij\rangle} s_i s_j - h\sum_i s_i .$$

$T$ sıcaklığında her durumun olasılığı $e^{-E/T}$ ile orantılıdır ($k_B=1$, $J=1$ birimleri).

**Kesin sonuçlar.** Onsager’ın çözümü kritik sıcaklığı $\sinh(2J/T_c)=1$’den, kendiliğinden mıknatıslanmayı ise

$$m = \left[1-\sinh^{-4}(2J/T)\right]^{1/8}\qquad (T<T_c)$$

ile verir. İç enerji birinci tür tam eliptik integral içerir ve aritmetik–geometrik ortalamayla hesaplanır. İlinti uzunluğu $T>T_c$’de $1/\xi = 2(K^*-K)$, $K=J/T$, $K^* = -\tfrac12\ln\tanh K$.

**Algoritmalar.** Metropolis bir spini çevirmeyi önerir ve $\min(1,e^{-\Delta E/T})$ olasılıkla kabul eder. Isı banyosu spini komşularının alanında dengedeki olasılığıyla yeniden seçer. Wolff algoritması aynı yöndeki komşuları $1-e^{-2J/T}$ olasılığıyla bir kümeye ekler ve kümeyi topluca çevirir; alan varsa çevirme ayrıca $e^{-\Delta E_h/T}$ ile kabul edilir. Kawasaki dinamiği komşu iki zıt spinin yerini değiştirir.

**Ölçümler.** Isı sığası ve alınganlık dalgalanmalardan hesaplanır: $C = N(\langle e^2\rangle-\langle e\rangle^2)/T^2$, $\chi = N(\langle m^2\rangle-\langle|m|\rangle^2)/T$. Binder kümülantı $U_4 = 1-\langle m^4\rangle/3\langle m^2\rangle^2$, $T_c$’de örgü boyundan bağımsızdır.

### Doğrulama

- **Defter tutma:** dört algoritma karışık çalıştırıldıktan sonra artımlı tutulan enerji ve mıknatıslanma, baştan sayılanlarla bire bir aynı.
- **Tam sayım:** 4 × 4 örgünün 65 536 durumu sayılıyor: temel durum 2, tek spini çevrik düzey 32 kat dejenere, yüksek sıcaklıkta $\ln Z = 16\ln 2$.
- **Dört algoritma tam sayıma karşı:** Metropolis $T=2{,}5$’te $\langle e\rangle = -1{,}381$ (kesin $-1{,}379$) ve $C=0{,}806$ (kesin $0{,}813$); ısı banyosu alanlı durumda; Wolff kritik noktada $\langle|m|\rangle = 0{,}845$ (kesin $0{,}844$); Kawasaki sabit mıknatıslanmalı kesimde. Bu karşılaştırma, Wolff taramasının ilk sürümündeki ince bir örnekleme hatasını yakaladı.
- **Onsager:** 64 × 64 örgüde $T=2{,}0$’da enerji $-1{,}7450$ (kesin $-1{,}7456$), $T=3{,}0$’da $-0{,}8176$ (kesin $-0{,}8173$); mıknatıslanma $0{,}9109$ (kesin $0{,}9113$).
- **Kritik nokta:** 8 ve 16’lık örgülerin Binder eğrileri $T=2{,}255$’te kesişiyor (kesin 2,269). $T_c$’de 32 ile 8’lik örgünün $|m|$ oranı 0,84 ve alınganlık oranı 11,6; kuram $4^{-1/8}=0{,}841$ ve $4^{7/4}=11{,}3$ öngörür.
- **Antiferromanyet:** satranç tahtası dönüşümüyle ferromanyete birebir eşleniyor; aynı rastgele sayılarla iki benzetim adım adım aynı durumdan geçiyor.
- **Ortalama alan ve tek boyut:** ortalama alanın $T_c = 4$; 4000 spinlik zincirin mıknatıslanması aktarma matrisi çözümüyle aynı (0,83).
- **Kritik yavaşlama:** 16 × 16’lık örgüde $T_c$’de özilinti süresi Metropolis için 29 tarama, Wolff için 1,2.
- **Kaba taneleşme:** ani soğutulan 128 × 128’lik örgüde alan boyu $t^{0{,}53}$ ile büyüyor; kuram $t^{1/2}$.
- **Histerezis:** $T=1{,}5$’te kalıcı mıknatıslanma 0,988 (Onsager 0,986), zorlayıcı alan yaklaşık ±0,5.
- **Hopfield:** 400 nöronlu ağ yük $\alpha=0{,}05$’te deseni kusursuz hatırlıyor, $\alpha=0{,}25$’te (kapasite 0,138’in üstü) hatırlayamıyor.

17 testin tamamı sayfanın içinden de çalıştırılabilir.

Kaynaklar: E. Ising, *Z. Phys.* 31, 253 (1925); R. Peierls, *Proc. Camb. Phil. Soc.* 32, 477 (1936); H. A. Kramers, G. H. Wannier, *Phys. Rev.* 60, 252 (1941); L. Onsager, *Phys. Rev.* 65, 117 (1944); C. N. Yang, *Phys. Rev.* 85, 808 (1952); N. Metropolis ve ark., *J. Chem. Phys.* 21, 1087 (1953); R. J. Glauber, *J. Math. Phys.* 4, 294 (1963); K. Kawasaki, *Phys. Rev.* 145, 224 (1966); H. Ikeda, K. Hirakawa, *Solid State Commun.* 14, 529 (1974); K. Binder, *Z. Phys. B* 43, 119 (1981); J. J. Hopfield, *PNAS* 79, 2554 (1982); D. J. Amit, H. Gutfreund, H. Sompolinsky, *Phys. Rev. Lett.* 55, 1530 (1985); R. H. Swendsen, J.-S. Wang, *Phys. Rev. Lett.* 58, 86 (1987); U. Wolff, *Phys. Rev. Lett.* 62, 361 (1989); S. Istrail, *Proc. STOC* (2000); S. El-Showk ve ark., *Phys. Rev. D* 86, 025022 (2012); M. E. J. Newman, G. T. Barkema, *Monte Carlo Methods in Statistical Physics* (1999).

### Basitleştirmeler

Spinler yalnızca iki değer alır; gerçek manyetik atomlarda spin her yöne dönebilir ve kuantum mekaniğine uyar. Etkileşim yalnızca en yakın komşular arasındadır; uzun erimli dipol etkileşimleri yoktur. Örgü periyodiktir ve en fazla 256 × 256 spin içerir. Algoritmaların adımları gerçek zamana karşılık gelmez: Metropolis ve Glauber dinamiği kaba taneleşme gibi olayları nitel olarak yakalar, Wolff kümesi ise hiçbir fiziksel dinamiğe karşılık gelmez. Hopfield ağı tam bağlantılıdır ve ilk desen dışındakiler rastgeledir.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
