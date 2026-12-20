---
title: "Bilim Lab 37 · Spin ve Bloch Küresi: Bir Kübiti Döndürmek, Ölçmek ve Yankısını Dinlemek"
date: 2026-12-21T01:50:00+03:00
summary: "Bir spinin durumunu kürenin üzerindeki bir ok olarak gör, kuantum kapılarıyla döndür ve ölçünce ne olduğunu izle. Sonra binlerce spini radyo dalgalarıyla çevirip MR cihazlarının dinlediği sinyali ve spin yankısını oluştur."
tags: ["Bilim Lab", "Fizik", "Kuantum", "Simülasyon"]
category: "Uygulama"
math: true
---

Elektronun ve protonun spini ölçüldüğünde hep iki sonuçtan biri çıkar: yukarı ya da aşağı. Ölçülmediği sürece ise spin bu ikisinin herhangi bir karışımında bulunabilir. Bu durumların hepsi bir kürenin üzerindeki noktalarla gösterilebilir: Bloch küresi. Kuantum bilgisayarlarının kapıları bu kürede dönmelerdir, MR cihazları da aynı dönmeleri milyarlarca proton için radyo dalgalarıyla yapar. Simülasyonda iki görünüm var: tek bir kübitle kapılar ve ölçüm, bir de manyetik rezonans.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/37/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/37.jpg" alt="Üç boyutlu Bloch küresi: kuzey kutbunda |0⟩, güney kutbunda |1⟩, ekvatorda |+⟩, |−⟩, |+i⟩ ve |−i⟩; durum oku ekvator boyunca dönüyor, sarı ok z dönme eksenini gösteriyor, mavi iz önceki Hadamard dönmesinin yayını çiziyor; sağda kapı düğmeleri ve ölçüm ayarları" loading="lazy"><figcaption>H Z H dizisinin ortası: Hadamard kapısı oku kuzey kutbundan ekvatora getirdi, Z kapısı onu şimdi ekvator boyunca z ekseni etrafında çeviriyor. Son H oku güney kutbuna, |1⟩'e götürecek: H Z H = X</figcaption></figure>
</div>

### Neler var

- **Bloch küresi:** üç boyutlu, fareyle ya da ok tuşlarıyla çevrilebilir; durum oku, izi ve uygulanan dönmenin ekseni.
- **Kuantum kapıları:** X, Y, Z, Hadamard, S, S†, T ve istenen açıyla Rx, Ry, Rz; altı hazır başlangıç durumu ve uygulanan kapıların listesi.
- **Ölçüm:** z, x ya da y ekseninde tek ölçüm (durum çöker) ya da aynı durumu 1000 kez hazırlayıp ölçme; sonuç sayıları, sıklığın olasılığa yaklaşması ve cos²(α/2) eğrisi.
- **Manyetik rezonans:** dönen çerçevede 96 spin ve ortalama mıknatıslanma; darbe gücü, frekans kayması, T1, T2, T2* ve mıknatıs alanı ayarları; isteğe bağlı laboratuvar çerçevesi.
- **On bir hazır:** süperpozisyon, H Z H = X, sekiz kez T, Stern–Gerlach; Rabi salınımı, rezonans dışı sürme, Larmor dönüşü, serbest indüksiyon sönümü, spin yankısı, ters çevirme ile T1, Ramsey girişimi.
- **Grafikler:** Mx, My, Mz zamanla; rezonans eğrisi Ω²/(Ω² + Δ²); alıcı bobindeki sinyal ve darbe anları.
- Tarayıcıda çalışan testler, CSV ve görüntü indirme.

### Model

Spin durumu iki karmaşık sayıyla yazılır ve Bloch küresindeki θ, φ açılarına karşılık gelir:

$$|\psi\rangle = \cos\frac{\theta}{2}\,|0\rangle + e^{i\varphi}\sin\frac{\theta}{2}\,|1\rangle$$

Her kapı bir n ekseni etrafında θ kadar dönmedir ve n yönünde ölçümde "+" sonucunun olasılığı, ok ile eksen arasındaki α açısına bağlıdır:

$$U = \cos\frac{\theta}{2}\,I - i\sin\frac{\theta}{2}\,\mathbf{n}\cdot\boldsymbol{\sigma},\qquad P_+ = \cos^2\frac{\alpha}{2}$$

Manyetik rezonans görünümünde mıknatıslanma, Larmor dönüşünün çıkarıldığı çerçevede Bloch denklemlerine uyar:

$$\frac{d\mathbf{M}}{dt} = \boldsymbol{\Omega}\times\mathbf{M} - \frac{M_x\hat{x} + M_y\hat{y}}{T_2} - \frac{M_z - 1}{T_1}\hat{z},\qquad \boldsymbol{\Omega} = (\Omega\cos\phi,\ \Omega\sin\phi,\ \Delta)$$

Alanın düzensizliği, frekansları Lorentz dağılımından seçilmiş 96 spinle temsil edilir. Darbe sırasında her spin kendi etkin ekseni etrafında tam olarak döndürülür; darbe dışında dönme ve gevşeme kapalı biçimde hesaplanır. Larmor frekansı f₀ = (γ/2π)B₀ ile verilir; proton için γ/2π = 42,577 MHz/T (CODATA 2018).

### Doğrulama

- **Larmor:** 1,5 T'da proton 63,866 MHz, 0,35 T'da elektron 9,809 GHz; sayısal dönüş 20 periyotta tam 20 tur sayıyor.
- **Rabi:** Schrödinger denklemi ayrıca dördüncü mertebe Runge–Kutta ile çözüldüğünde Rabi formülünden en büyük sapma 6 × 10⁻¹⁵; Δ = Ω iken en büyük olasılık 0,500.
- **Kapılar:** HXH = Z, HZH = X, S² = Z, T² = S, H² = I, XYZ = iI gibi sekiz özdeşlik 2 × 10⁻¹⁶ hassasiyetle sağlanıyor.
- **Born kuralı:** 20 000 ölçümde sıklıklar 0,497, 0,750 ve 0,933; beklenen 0,500, 0,750 ve 0,933.
- **Gevşeme:** t = T2'de |Mxy| = 0,36751 (beklenen e⁻¹ = 0,36788); ters çevirmeden sonra Mz 34,658 ms'de sıfırdan geçiyor (T1 ln 2 = 34,657).
- **Spin yankısı:** 50 000 spinle yankının boyu 0,7788, formülle aynı; yankısız sinyal aynı anda 0,0050 (beklenen 0,0052).
- **Ramsey:** formülden en büyük fark 2 × 10⁻¹⁶. **Ardışık Stern–Gerlach:** x ölçümünden sonra z'de yukarı oranı 0,499.

### Basitleştirmeler

Spin, çevresiyle hiçbir bağı olmayan tek bir parçacık gibi ele alınır; Stern–Gerlach deneyindeki atomun hareketi gösterilmez, yalnızca ölçümün sonucu vardır. Kapı görünümünde gevşeme ve kapı hatası yoktur. Manyetik rezonans görünümünde darbeler dikdörtgen biçimlidir ve dönen dalga yaklaşımı kullanılır. 96 spin sonlu bir sayıdır: uzun sürelerde küçük yalancı sinyaller görülebilir. Laboratuvar çerçevesindeki Larmor dönüşü milyonlarca kat yavaşlatılmıştır.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
