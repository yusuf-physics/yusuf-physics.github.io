---
title: "Bilim Lab 06 · Atmosfer Dolaşımı: Rüzgârlar Neden Kuşak Kuşak Eser?"
date: 2026-12-14T01:05:00+03:00
summary: "Dönen bir kürede alize, batı rüzgârları ve kutup doğuluları; enlem–yükseklik kesitinde Hadley, Ferrel ve kutup hücreleri. Gezegenin dönüş süresi, ekvator–kutup sıcaklık farkı, troposfer kalınlığı ve mevsimle hücrelerin nasıl daraldığı, genişlediği ve çoğaldığı Held–Hou ve Lindzen–Hou kuramıyla hesaplanıyor. Coriolis etkisi döner tabla ve eylemsizlik salınımıyla."
tags: ["Bilim Lab", "İklim", "Meteoroloji", "Coriolis", "Simülasyon"]
category: "Uygulama"
math: true
---

Ekvatorda ısınan hava yükselir ve kutuplara doğru akar. Dünya dönmeseydi her yarıkürede ekvatordan kutba tek bir hücre olurdu. Oysa kutba giden hava açısal momentumunu korur ve hızla batı rüzgârına dönüşür; bu yüzden Hadley hücresi 25–30. enlemde biter. Bu simülasyon, hücrenin nerede bittiğini kuramdan hesaplıyor ve gezegenin dönüşü, sıcaklık farkı ya da mevsim değişince rüzgâr kuşaklarının nasıl yeniden düzenlendiğini gösteriyor.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/06/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/06.jpg" alt="Rüzgâr kuşaklı dönen küre ve Hadley, Ferrel, kutup hücrelerinin enlem–yükseklik kesiti" loading="lazy"><figcaption>Dünya: Hadley sınırı 25,8°, yarıkürede üç hücre</figcaption></figure>
</div>

### Neler var

- **Dönen küre:** alizeler ve kutup doğuluları turuncu, batı rüzgârları mavi; jet akımları kırmızı kesikli çizgiyle. Rüzgâr parçacıkları kuşaklar boyunca akar.
- **Kesit:** Hadley, Ferrel ve kutup hücreleri, yükselme kolu (ITCZ) ve jetlerin yeri. Hücrelerin dönüş hızı kuramdan hesaplanan şiddetleriyle orantılı.
- **Ayarlar:** gün uzunluğu (6 saatten 250 güne), ekvator–kutup sıcaklık farkı, dolaşım katmanının kalınlığı ve ısınmanın en güçlü olduğu enlem (mevsim).
- **Senaryolar:** Dünya, kuzey yazı, kuzey kışı, Venüs gibi yavaş dönen, 6 saatlik günle hızlı dönen ve ısınan iklim.
- **Grafikler:** ışınım dengesi ve dolaşım sıcaklıkları (eşit alanlarıyla), hücrenin üstündeki açısal momentumlu rüzgâr ve Hadley sınırının gün uzunluğuyla değişimi (Jüpiter, Dünya, Mars, Titan, Venüs işaretli).
- **Coriolis:** sürtünmesiz döner tablada bir pulun uzaydan ve tablanın üstünden görünüşü; küre üzerinde bir su kütlesinin eylemsizlik çemberi, ölçülen periyot ve yarıçap.

### Yöntem ve doğrulama

Hadley hücresi Lindzen–Hou (1988) modelinin küçük açı sürümüyle çözülüyor. Hücrenin üstünde açısal momentum korunuyor: $u = \Omega a(y^2-y_1^2)$. Gradyan rüzgârı dengesi sıcaklık dağılımını $\theta_M$ veriyor. Hücre kenarları, sınırda $\theta_M=\theta_E$ sürekliliği ve her hücrede $\int(\theta_E-\theta_M)\,dy=0$ koşuluyla, iç içe ikiye bölme yöntemleriyle bulunuyor. Ferrel ve kutup kuşaklarının sayısı Rhines ölçeğinden tahmin ediliyor.

- Simetrik durumda sayısal çözüm 25,75°, Held–Hou formülü $\varphi_H=\sqrt{5gH\Delta\theta/(3\Omega^2a^2\theta_0)}$ de 25,75° veriyor; eşit alan koşulunun kalıntısı $10^{-14}$.
- Isınma maksimumu 6° K'ye kayınca yükselme kolu 21,1° K'ye kayıyor. Kış hücresi 62° genişliğinde ve yaz hücresinden yaklaşık 100 kat güçlü; Lindzen–Hou'nun bulduğu asimetri.
- Eylemsizlik salınımının periyodu 45°'de 16,927 saat, kuramdaki 2π/f = 16,924 saat. 57°'de 14,27 saat; 1933'te Baltık Denizi'nde ölçülen yaklaşık 14 saatlik akıntılarla uyumlu.
- 40 saatlik sürtünmesiz hareketin sonunda hız $10^{-11}$ m/s içinde korunuyor; döner tabla hesabı dönüştürülmüş düz çizgiyle $10^{-14}$ içinde örtüşüyor.
- Gözlemle karşılaştırma: kuramın Hadley sınırı 26°, gözlenen yaklaşık 30°. Kuramın jet hızı 97 m/s, gözlenen subtropikal jet 30–50 m/s. Fark, momentumu dağıtan girdapların modelde olmamasından.

### Basitleştirmeler

Model eksen-simetrik ve kuru: nem, bulutlar, kara–deniz farkı ve dağlar yok. Küçük açı yaklaşımı ısınma kayması ±15°'yi aşınca ve çok yavaş dönüşte bozuluyor; o zaman simetrik çözüm gösteriliyor. Ferrel ve kutup hücreleri kuramdan değil Rhines ölçeğinden şematik olarak çiziliyor. Küredeki rüzgârlar ölçülmüş değil, kuramdan çizilmiş bir gösterim.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
