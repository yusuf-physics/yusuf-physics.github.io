---
title: "Bilim Lab 10 · Fraktallar: Sonsuz Ayrıntının Geometrisi"
date: 2026-12-16T00:45:00+03:00
summary: "Mandelbrot ve Julia kümelerinde bir milyar kata kadar yakınlaş, bir noktanın yörüngesini izle, L-sistemleriyle Koch eğrisi, Sierpinski üçgeni ve fraktal bitki çiz; kesirli boyutu kutu sayma ve cetvel yöntemiyle kendin ölç."
tags: ["Bilim Lab", "Matematik", "Fraktal", "Kaos", "Simülasyon"]
category: "Uygulama"
math: true
---

Bir kıyı şeridini ne kadar kısa bir cetvelle ölçersen o kadar uzun çıkar. Bir eğrelti yaprağının her yaprakçığı, yaprağın küçük bir kopyasıdır. Fraktallar, yakınlaştıkça ayrıntısı bitmeyen ve boyutu tam sayı olmayan şekillerdir. Bu simülasyonda tek satırlık bir kuraldan ($z \to z^2 + c$) doğan Mandelbrot kümesinde gezebilir, basit yeniden yazma kurallarıyla eğriler ve bitkiler büyütebilir, her birinin kesirli boyutunu ölçebilirsin.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/10/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/10.jpg" alt="Mavi ve turuncu tonlarda Mandelbrot kümesi; sağ üstte seçili c değeri için küçük bir Julia kümesi" loading="lazy"><figcaption>Mandelbrot kümesi ve seçili nokta için Julia kümesi</figcaption></figure>
</div>

### Neler var

- **Mandelbrot kümesi:** tekerlek, çift tıklama, sürükleme ya da iki parmakla yakınlaştır. Deniz atı vadisi, fil vadisi, mini Mandelbrot ve bir milyar kat derinlikte bir spiral hazır görünüm olarak var. “Yolculuk” düğmesi kendiliğinden yakınlaşır.
- **Yörünge ve Julia kesiti:** bir noktaya tıklayınca $z$'nin izlediği yol, noktanın kaderi (kaçıyor mu, kaç adımlık bir döngüye mi oturuyor) ve o $c$ için Julia kümesi görünür.
- **Julia kümeleri:** basilika, Douady tavşanı, dendrit, Siegel diski ve Cantor tozu; $c$'yi kaydırıcıyla değiştir, sınırın boyutu canlı ölçülür.
- **Yedi L-sistemi:** Koch eğrisi, Koch kar tanesi, Sierpinski üçgeni, ejderha eğrisi, Hilbert eğrisi, Lévy C eğrisi ve fraktal bitki. Nesli ve dönüş açısını değiştir, çizimi adım adım izle.
- **Grafikler:** nesle göre parça sayısı, kutu sayma ya da cetvel yönteminin log–log doğrusu ve gerçek eksende Feigenbaum çatallanma diyagramı.
- CSV ve PNG indirme, teori bölümü ve beş “Kendin dene” sorusu.

### Yöntem ve doğrulama

Kaçış sayısı yumuşatılmış olarak hesaplanıyor ($|z|^2 > 256$ eşiği). Eğrilerin boyutu Richardson'ın cetvel yöntemiyle ($L(r) \propto r^{1-D}$), Julia sınırı ve bitkinin boyutu kutu sayma ile ($N(\varepsilon) \propto \varepsilon^{-D}$) ölçülüyor.

- **Koch eğrisi:** ölçülen $D = 1{,}263$, tam değer $\log 4/\log 3 = 1{,}262$. Açı 80°'ye çıkınca ölçülen 1,644, formül $\log 4/\log(2+2\cos\theta)$ 1,625 veriyor.
- **Sierpinski üçgeni:** 1,564 (tam 1,585). **Basilika Julia kümesi:** 1,255 (yayımlanan değer 1,2684). Kontrol olarak bir çember 1,019 veriyor.
- **Mandelbrot kümesinin alanı:** ızgara sayımıyla 1,5080; yayımlanan en iyi tahmin 1,50659.
- **Feigenbaum sabiti:** süperkararlı noktalar Newton yöntemiyle bulunuyor; ardışık oranlar 4,6691'e yakınsıyor (tam 4,6692). Kaosun başladığı nokta −1,401155.

### Basitleştirmeler

Hesaplar 64 bit kayan noktalı sayılarla yapıldığı için yaklaşık $10^{13}$ kattan sonra görüntü bozulur. Ölçülen boyutlar sonlu nesil ve sonlu çözünürlükten dolayı tam değerden yüzde birkaç sapabilir. Bitkideki dallanma kuralı doğadaki bir bitkinin modeli değil, kendine benzerliğin bir örneğidir.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
