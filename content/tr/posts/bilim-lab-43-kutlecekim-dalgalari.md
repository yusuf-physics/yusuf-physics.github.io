---
title: "Bilim Lab 43 · Kütleçekim Dalgaları: Kara Deliklerin Cıvıltısı"
date: 2026-12-23T01:30:00+03:00
summary: "İki kara deliğin ya da nötron yıldızının sarmalını, birleşmesini ve çınlamasını izleyen bir laboratuvar: uzay-zamanda yayılan dalga, esneyen parçacık halkası, 4 km'lik dedektörün kolu, sinyalin sesi ve gürültünün içinden eşleşik süzgeçle sinyal avı. Hulse–Taylor atarcası ve GW150914 ile sınandı."
tags: ["Bilim Lab", "Fizik", "Genel görelilik", "Simülasyon"]
category: "Uygulama"
math: true
---

İki kara delik birbirinin çevresinde dönerken uzay-zamanı ışık hızıyla yayılan dalgalarla sallar. Dalgalar enerji taşıdığı için yörünge daralır, dönüş hızlanır ve sinyal yükselen bir “cıvıltıya” dönüşür. Sonunda iki delik birleşir, yeni kara delik bir çan gibi çınlar ve susar. 14 Eylül 2015'te Dünya'ya ulaşan böyle bir dalga, 4 km'lik iki kolu bir protonun çapının binde birkaçı kadar oynattı. Bu laboratuvarda kütleleri, uzaklığı ve bakış açısını seçip bu süreci baştan sona izleyebilir, sinyali dinleyebilir ve gürültünün içinden kendin bulabilirsin.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/43/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/43.jpg" alt="Yukarıdan bakılan iki kara deliğin çevresinde kırmızı ve mavi sarmal kollar halinde yayılan kütleçekim dalgası; köşede yörüngenin yakın planı, yan panelde frekans, gerinim, cıvıltı kütlesi ve sinyal-gürültü oranı" loading="lazy"><figcaption>GW150914, birleşmeden 195 ms önce: frekans 29 Hz, kara delikler arası uzaklık 1043 km</figcaption></figure>
</div>

### Neler var

- **Dört görünüm:** yörünge düzleminden dışa yayılan gerinim alanı (kaynaktaki her anın dalgası ışık hızıyla gecikerek gösterilir; esneyen ızgara ve yörüngenin yakın planı); Dünya'ya ulaşan dalganın serbest parçacıklardan bir halkayı nasıl esnettiği, saf + ve × kutuplanmalar ve gelgit kuvvet okları; L biçimli girişimölçerin kolları, ışık ölçerin parlaklığı ve dedektörün gökyüzündeki anten duyarlılık haritası; dedektör verisindeki cıvıltı izini gösteren zaman–frekans görünümü.
- **İkili sistem:** iki kütle (yıldız kütleli ya da süper kütleli ölçek), uzaklık ve buna karşılık gelen kozmolojik kırmızıya kayma, eğiklik, Newton–1PN–1,5PN–2PN seçimi. Son kara deliğin kütlesi ve dönmesi, ışınan enerji, en yüksek ışıma gücü, ISCO ve çınlama frekansları.
- **Dedektör:** ileri yer dedektörü (4 km), üçüncü nesil 10 km'lik tasarım ve uzaydaki 2,5 milyon km'lik dedektör; kaynak yönü θ, φ ve kutuplanma açısı ψ; F₊, F× anten çarpanları, gürültü eğrisi ve her dedektör için sinyal-gürültü oranı (SNR).
- **Zaman:** uyarlanır hız (uzak sarmalda hızlı, birleşmede dönüş başına bir buçuk saniye) ya da sabit ağır çekim, logaritmik zaman çizelgesi, birleşmeye atlama. **Dinle** düğmesi sinyali ses olarak çalar; kütleli sistemlerin sesi duyulabilir frekansa kaydırılır. WAV olarak indirilebilir.
- **11 hazır senaryo:** GW150914, GW170817, GW190521, GW190814, GW200105, GW250114, 100 + 100 M☉, kütle oranı 10, z = 10'da üçüncü nesil dedektör ve uzay dedektörüne iki süper kütleli ikili.
- **Araçlar:** gürültüde gizli bir cıvıltıyı eşleşik süzgeçle bulma oyunu (şablon taraması, eşik, gerçeği gösterme); nanohertzden kilohertze dedektör duyarlılıkları ve kaynak izleri; Peters formülüyle çift atarca hesaplayıcısı (Hulse–Taylor, J0737−3039, beyaz cüce ikilisi, Dünya–Güneş); 13 gözlenmiş olayın kataloğu ve kütle diyagramı.
- **Başvuru:** ölçekler, frekans bantları, 1916'dan 2025'e tarihçe, sık yapılan yanlışlar ve formül kartı. 8 bölümlük teori, 8 “Kendin dene” sorusu, olay günlüğü, geri alma, paylaşım kodu, CSV, görüntü ve ses indirme.

### Model

Sarmal, yörünge frekansının boyutsuz ölçüsü $x = (GM\omega/c^3)^{2/3}$ için 2PN düzeyinde TaylorT4 denklemiyle çözülür:

$$\frac{dx}{dt} = \frac{64}{5}\frac{\eta c^3}{GM}x^5\left[1 - \left(\frac{743}{336} + \frac{11}{4}\eta\right)x + 4\pi x^{3/2} + \dots\right]$$

Dalganın genliği $h = 4\eta (GM/c^2 D)\,x$; iki kutuplanması $h_+ = h(1+\cos^2\iota)/2\cos\Phi$ ve $h_\times = h\cos\iota\sin\Phi$. Birleşme bölgesi, sayısal görelilikten alınan en büyük genliğe yumuşak bir geçişle; çınlama, Kerr kara deliğinin baskın kuasinormal kipiyle (Berti–Cardoso–Will uydurması) verilir. Son kütle ve dönme Tichy–Marronetti ve Rezzolla bağıntılarından gelir. Frekans uzayındaki genlik, sarmal için durağan faz yaklaşımıyla, birleşme bölgesi için aynı dalga biçiminin FFT'siyle hesaplanır; sinyal-gürültü oranı $\rho^2 = 4\int |\tilde h|^2/S_n\,df$'dir. Dedektör gürültüsü yayımlanmış analitik uydurmalarla, çift atarcanın dönem azalması Peters–Mathews formülüyle hesaplanır.

### Doğrulama

- **Hulse–Taylor atarcası:** dönem azalması −2,4021 × 10⁻¹², genel göreliliğin öngörüsü −2,4026 × 10⁻¹² (kütleler üç basamağa yuvarlı). Birleşmeye kalan süre 301 milyon yıl; periastron kayması 4,226°/yıl.
- **Eşit kütleli birleşme:** son kütle 0,9518 M, dönme 0,687; sayısal görelilik 0,9516 ve 0,6865.
- **Kuasinormal kip:** Schwarzschild için 0,3683 − 0,0869i (Leaver: 0,3737 − 0,0890i), a = 0,7 için 0,5349 − 0,0814i; hata %2,5'in altında.
- **GW150914:** 36 + 29 M☉'den son kütle 61,9 M☉, dönme 0,68, ışınan enerji 3,07 M☉c² (yayımlanan 62, 0,67, 3,0); çınlama 252 Hz ve 4,05 ms (yayımlanan ~251 Hz, ~4 ms).
- **Analitik sınamalar:** küre üzerinde sayısal enerji akısı dörtkutup formülüyle 10⁻⁶ hassasiyetle aynı; anten örüntüsünün gökyüzü ortalaması 2/5; Newton sarmalının süresi ve dönüş sayısı kapalı formülle 10⁻⁵ uyumlu; FFT genliği durağan faz formülüyle %0,01 uyumlu; tayfın iki yöntemi dikiş noktasında %5 içinde birleşiyor.
- **Eşleşik süzgeç:** beyaz gürültüye ρ = 12 ile gizlenmiş 8 M☉'lik cıvıltı 8,01 M☉ olarak bulunuyor. Testler sayfanın içinden de çalıştırılabilir.

### Basitleştirmeler

Bileşenler dönmez ve yörünge daireseldir; yalnızca baskın kip vardır ve genlik en düşük post-Newton düzeyindedir. Birleşme bölgesi gerçek bir sayısal görelilik çözümü değil, uydurma değerlere yumuşak bir geçiştir. Nötron yıldızı ikililerinde sinyal yüzeyler değdiğinde kesilir; gelgit bozulması ve kilonova yoktur. Dedektör eğrileri tasarım uydurmalarıdır; SNR tek dedektör ve en iyi yönelim içindir, sonra yönelim çarpanıyla ölçeklenir.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
