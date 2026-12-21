---
title: "Bilim Lab 40 · Doğrusal Cebir: Matrisleri Görerek Anlamak"
date: 2026-12-22T00:45:00+03:00
summary: "Bir matrisin düzlemi nasıl büktüğünü, döndürdüğünü ve ezdiğini adım adım izleyen laboratuvar: taban vektörlerini sürükle, determinantı alan olarak, özvektörleri yerinde kalan doğrular olarak gör; yanında hesap makinesi, denklem çözücü, 3B dönüşüm, en küçük kareler ve Markov–Fibonacci yinelemeleri."
tags: ["Bilim Lab", "Matematik", "Doğrusal cebir", "Simülasyon"]
category: "Uygulama"
math: true
---

Bir matris, bir sayı tablosundan çok bir harekettir: düzlemdeki her noktayı başka bir noktaya götürür. Hangi hareketi yaptığını anlamak için iki şeye bakmak yeter: x ekseninin birim vektörü î'nin ve y ekseninin birim vektörü ĵ'nin nereye gittiğine. Matrisin sütunları tam olarak bu iki görüntüdür. Bu laboratuvarda î ve ĵ'yi fareyle sürükleyerek matrisi kendin kuruyorsun; ızgara, şekiller ve vektörler anında bükülüyor, determinant, özdeğerler ve tekil değerler de aynı anda güncelleniyor.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/40/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/40.jpg" alt="Eğik çizgilerle bükülmüş bir ızgara üzerinde yeşil bir yıldızın gerilmiş görüntüsü, turuncu ve mavi taban vektörleri, iki kesikli özvektör doğrusu; yanda A = [2 1; 1 3] matrisi, determinant 5, özdeğerler 3,62 ve 1,38" loading="lazy"><figcaption>Simetrik A = [2 1; 1 3]: birim kare 5 kat büyük bir paralelkenara dönüşüyor, iki özvektör doğrusu birbirine dik ve yalnızca boyları değişiyor</figcaption></figure>
</div>

### Neler var

- **Dönüşüm laboratuvarı:** î ve ĵ'yi sürükleyerek ya da sayı girerek matrisi kur; ızgara, hayalet (dönüşmemiş) ızgara, determinant paralelkenarı, birim çemberin elips görüntüsü, özvektör doğruları, vektör alanı ve şekil katmanları.
- **13 hazır dönüşüm:** dönme, yansıma, kayma, ölçekleme, izdüşüm, tekil matris, simetrik matris, sarmal, Fibonacci, ters matris, Lorentz (hiperbolik) dönmesi ve Markov matrisi.
- **Şekiller ve vektörler:** F harfi, ev, yüz, yıldız, daire ya da kendi çizdiğin şekil; istediğin kadar vektör ekle, seç, özvektöre yapıştır. Seçili vektör için Av, boy oranı, açı ve A⁻¹v.
- **Bileşke dönüşüm:** dönüşümleri bir yığına ekle, sırayla oynat, sırayı ters çevir ve AB ≠ BA'yı gözünle gör.
- **Grafikler:** iz–determinant haritası (x' = Ax sisteminin denge türleri; tıklayarak matris seç), birim çember üzerinde |Av| ve tekil değerler, Aⁿv'nin büyümesi ve baskın özdeğerin eğimi.
- **Matris hesap makinesi:** 2×2'den 4×4'e kadar determinant, ters, devrik, çarpım, iz, rank, özdeğerler (karmaşık olanlar dahil), karakteristik polinom ve satır satır Gauss–Jordan adımları.
- **Denklem sistemi:** 2×2'de iki doğrunun kesişimi, tekil ve kötü koşullu sistemler; 3×3 sistem çözümü.
- **3B dönüşüm:** birim küpün görüntüsü, hacim çarpanı olarak determinant, eksen çevresinde dönme, izdüşüm, rank 1 matris.
- **En küçük kareler ve PCA:** noktaları tıklayarak ekle ya da sürükle; düşey artıklar ile dik uzaklıklar, normal denklemler AᵀA x = Aᵀy. Kepler'in 3. yasası gerçek gezegen verileriyle.
- **Yinelenen sistemler:** Fibonacci tavşanları, iki ve üç durumlu hava (Markov), kent–kır göçü, Leslie nüfus matrisi; baskın özdeğer ve durağan dağılım.
- **Başvuru:** dönüşüm kataloğu, formül kartı, sık yapılan yanlışlar, Cayley'den Google'ın PageRank'ine tarihçe ve uygulamalar. Teori bölümü, 8 "Kendin dene" sorusu, durum paylaşma kodu, geri alma, olay günlüğü, CSV ve görüntü indirme.

### Model

2×2 matris $A = \begin{pmatrix} a & b \\ c & d \end{pmatrix}$ bir $\mathbf v$ vektörünü $A\mathbf v$'ye götürür. Determinant alanın kaç katına çıktığını, iz ise özdeğerlerin toplamını verir:

$$\det A = ad - bc = \lambda_1\lambda_2,\qquad \operatorname{iz} A = a + d = \lambda_1 + \lambda_2,\qquad \lambda = \frac{\operatorname{iz}}{2} \pm \sqrt{\frac{\operatorname{iz}^2}{4} - \det A}$$

Kök içi negatifse özdeğerler karmaşıktır ve dönüşüm bir dönme içerir. Her matris $A = U\Sigma V^{\mathsf T}$ biçiminde bir dönme, eksenler boyunca germe ve yine bir dönmeye ayrılır (tekil değer ayrışımı); σ₁ ve σ₂ birim çemberin görüntüsü olan elipsin yarı eksenleridir. Büyük matrislerde karakteristik polinom Faddeev–LeVerrier yöntemiyle, kökleri Durand–Kerner yinelemesiyle bulunur; ters matris ve denklem çözümü kısmi pivotlamalı Gauss–Jordan eliminasyonuyla yapılır.

### Doğrulama

- **det(AB) = det A · det B:** rastgele 4×4 matrislerde göreli fark 1,8×10⁻¹⁶.
- **Ters matris:** kötü koşullu 4×4 Hilbert matrisinde ‖HH⁻¹ − I‖ = 3,4×10⁻¹³, köşe öğesi tam 2800.
- **Özdeğerler:** [2 1; 1 3] için 3,618034 ve 1,381966 = (5 ± √5)/2; 3×3 simetrik matriste polinom kökleri Jacobi dönmeleriyle aynı (6,66908, 3,47602, 1,85490).
- **Cayley–Hamilton:** matris kendi karakteristik polinomunda 1×10⁻¹⁷ artık veriyor.
- **Tekil değer ayrışımı:** ‖UΣVᵀ − A‖ = 2,2×10⁻¹⁶, σ₁σ₂ = |det A| = 1,67.
- **Fibonacci:** [1 1; 1 0]⁵⁰ matrisinden F₅₀ = 12.586.269.025 (Binet formülüyle aynı), oran φ.
- **Kuvvet yinelemesi:** baskın özdeğer 3,618033989, hata her adımda 0,3822 katına iniyor (kuram λ₂/λ₁ = 0,3820).
- **En küçük kareler, alan oranı, Markov ve Gauss = Cramer** testleri de kapalı formüllerle aynı sonucu veriyor.

### Basitleştirmeler

Laboratuvar 2×2 matrislerle, araçlar en çok 4×4 matrislerle çalışır. Hesaplar kayan noktalı sayılarla yapılır; çok kötü koşullu matrislerde yuvarlama hataları büyüyebilir, sayfa da bunu koşul sayısıyla gösterir. Katlı özdeğerler kümelenip cilalanır, yine de yakın ama farklı iki özdeğer görüntüde tek değer gibi görünebilir. "Dönüşümü oynat" ara karelerde (1 − t)I + tA matrisini çizer: bu doğrusal bir geçiştir, dönme oynatılırken şekil arada biraz küçülür gibi görünür. Markov, göç ve Leslie örneklerindeki oranlar öğretici amaçlıdır; Kepler örneğindeki gezegen verileri NASA'dan alınmıştır.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
