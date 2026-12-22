---
title: "Bilim Lab 04 · Fourier Serileri: Her Kapalı Şekil Dönen Çemberlerden Yapılır"
date: 2026-12-14T00:30:00+03:00
summary: "Birbirinin ucunda dönen çemberlerden oluşan bir zincir; en uçtaki kalem kalbi, yıldızı, Türkiye'nin kıyı çizgisini ya da senin çizdiğin şekli yeniden çiziyor. İkinci bölümde kare, testere ve üçgen dalgalar harmoniklerine ayrılıyor, Gibbs olayı izleniyor ve harmoniklerin sesi dinleniyor."
tags: ["Bilim Lab", "Matematik", "Fourier analizi", "Sinyal işleme", "Simülasyon"]
category: "Uygulama"
math: true
lastmod: 2026-12-23T01:45:00+03:00
---

> **Güncelleme (23 Aralık 2026):** Simülasyon genişletildi. Dört yeni araç eklendi: pencereli FFT tayf çözümleyici (örtüşme, sızıntı, dinleme), iki boyutlu Fourier ile görüntü sıkıştırma, ısı denklemi (Fourier’nin kendi problemi, dokuz malzeme) ve titreşen tel ile tını. Başvuru tabloları, sekiz başlıklı ikinci teori bölümü ve altı yeni “Kendin dene” sorusu da var. Doğrulama testleri 13’ten 25’e çıktı.

Kapalı bir eğri üzerinde dolaşan bir noktayı karmaşık sayı $z(t)$ olarak yazarsak, eğri farklı hızlarda dönen okların toplamına ayrılır: $z(t)=\sum_k c_k\,e^{2\pi i k t}$. Her $c_k$ bir çemberdir. Yarıçapı $|c_k|$, başlangıç açısı $\arg c_k$, bir turdaki dönüş sayısı $k$'dır. Bu simülasyonda o çemberler gerçekten birbirinin ucunda dönüyor ve en uçtaki kalem şekli çiziyor.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/04/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/04.jpg" alt="60 epiçemberin Türkiye kıyı çizgisini çizmesi" loading="lazy"><figcaption>60 çemberle Türkiye: şekle rms uzaklık %1,35</figcaption></figure>
</div>

### Neler var

- **Epiçember çizimi:** Kalp, Türkiye (Natural Earth sınırları), yıldız, kare, üç yapraklı gül ve sekiz şekli. Gül eğrisi yalnızca iki çemberle tam çizilir.
- **Kendin çiz:** Fareyle ya da parmakla kapalı bir şekil çiz; ayrık Fourier dönüşümü hesaplanır ve çember zinciri onu yeniden çizer.
- **Ayarlar:** çember sayısı, bir tur süresi, büyükten küçüğe ya da yavaştan hızlıya sıralama, çemberleri ve asıl şekli gösterme.
- **Grafikler:** $|c_k|$ spektrumu (log ölçek), çember sayısına göre hata (log–log) ve $x(t)$, $y(t)$ bileşenleri.
- **Sinyal ayrıştırma:** Kare, testere, üçgen, yarım dalga doğrultucu ve darbe dizisi. Kısmi toplam, tek tek harmonikler, genlik çubukları, Gibbs taşması. "Dinle" düğmesi aynı harmonikleri 220 Hz'de ses olarak çalar.
- **Dört araç:**
  - *Tayf çözümleyici:* En çok beş sinüs bileşeni ve Gauss gürültüsünden bir sinyal kur, örnekleme hızını (200 Hz–48 kHz) ve örnek sayısını seç, dört pencere (dikdörtgen, Hann, Hamming, Blackman) arasında geçiş yap. Dokuz hazır sinyal var: Do majör akoru, telefon tuşu “5” (770 + 1336 Hz), 440 ile 444 Hz’lik vuru, 1000 Hz örneklemede 900 Hz’in 100 Hz’e katlanması, kutular arası frekansta sızıntı, güçlü bir tonun yanında −50 dB’lik zayıf ton, gürültüye gömülü ton ve genlik modülasyonu. Tepe frekansları ara değerlemeyle bulunur; “Dinle” örneklenmiş sinyali çaldığı için örtüşme de duyulur.
  - *Görüntü sıkıştırma:* 64 × 64’lük bir görüntünün (yedi hazır görüntü ya da kendi çizimin) iki boyutlu Fourier tayfı. En büyük katsayıları ya da yalnızca alçak frekansları tutup görüntüyü geri çat; tutulan enerji, rms hata ve PSNR anında güncellenir.
  - *Isı denklemi:* Uçları 0 °C’de tutulan bir çubukta başlangıç sıcaklığını (altı hazır profil ya da kendi çizimin) sinüslere ayırıp her birini $e^{-\alpha(k\pi/L)^2t}$ ile söndürür. Bakırdan cama, havadan meşeye dokuz malzeme; ilk kipin süresi $\tau_1=L^2/(\pi^2\alpha)$ ve yayılma uzunluğu $\sqrt{\alpha t}$ gösterilir.
  - *Titreşen tel:* 65 cm’lik bir gitar teli, çekme ya da çekiçle vurma. Harmonik genlikleri $\sin(k\pi p/L)/k^2$; çekilen noktada düğümü olan harmonikler kırmızıyla işaretlenir. Altı gitar teli ve La 440 Hz notaları dinlenebilir.
- **Başvuru:** dokuz sık kullanılan seri ve azalma hızları, Fourier dönüşüm çiftleri, dönüşümün özellikleri, ünlü toplamlar (Leibniz, Basel, $\pi^4/90$), Hipparkos’tan JPEG’e tarihçe ve sık yapılan yanlışlar.
- **Teori:** diklik, düzgünlük ve katsayıların azalması, Gibbs ve Fejér, belirsizlik ilkesi, Nyquist örneklemesi, FFT, ısı denklemi ve telin tınısı.
- CSV olarak katsayılar ve görüntü kaydetme.

### Yöntem ve doğrulama

Şekil yay uzunluğu boyunca eşit aralıklı 512 (Türkiye'de 1024) noktaya örneklenir ve $c_k=\frac1M\sum_n z_n e^{-2\pi i k n/M}$ doğrudan hesaplanır. Atılan çemberlerin hatası Parseval özdeşliğiyle tam bulunur. Yayın öncesi testler:

- tüm katsayılarla örnek noktalar $3.8\times10^{-15}$ hatayla geri elde edildi; Parseval oranı 1,000;
- 10 çemberle kalpte büyükten küçüğe sıralama rms %2,9, frekans sırası %3,9 hata verdi;
- beş sinyalin analitik katsayıları sayısal integralle $10^{-4}$'ten iyi uyuştu;
- kare dalganın kısmi toplamının tepesi N = 101 ve 401'de 1,1790; kuramsal değer $\frac{2}{\pi}\mathrm{Si}(\pi)=1{,}1790$ (Gibbs olayı);
- rms hatanın N'ye göre eğimi kare dalgada −0,500, üçgen dalgada −1,500 (kuram: −1/2 ve −3/2);
- Türkiye kıyı çizgisinde rms hata 20, 60 ve 200 çemberde %4,0, %1,4 ve %0,3.

Sürüm 2 ile eklenen testler:

- hızlı Fourier dönüşümü doğrudan DFT ile $2\times10^{-16}$ farkla aynı;
- 1000 Hz’de örneklenen 900 Hz’lik sinüsün tepesi 100 Hz’de çıktı (örtüşme);
- pencerelerin en yüksek yan lobu −13,3 / −31,5 / −58,1 dB, kutu arası kayıp −3,9 / −1,4 / −1,1 dB (dikdörtgen / Hann / Blackman; kaynaklardaki değerlerle aynı); kutuya oturan iki sinüsün genliği her pencerede 0,7000 ve 0,3000;
- Gauss darbesinde $\sigma_t\sigma_f=0{,}07958=1/(4\pi)$, belirsizlik ilkesinin alt sınırı;
- ısı denkleminin Fourier serisi çözümü, sonlu farklar çözümüyle $5\times10^{-6}$ farkla uyuştu; ilk kip $\tau_1$ sonra tam $1/e$ oranına indi;
- L/3’ten çekilen telde analitik ve sayısal katsayılar $10^{-12}$ farkla aynı, 3. harmonik sıfır;
- 2B dönüşümde Parseval oranı 1,000, ileri ve geri dönüşüm hatası $2\times10^{-15}$;
- kare dalganın Fejér ortalamasının en büyük değeri 0,994: Gibbs aşması yok;
- $\sqrt{6\sum 1/k^2}=3{,}142$ (Basel) ve kare dalganın $x=\pi/2$’deki değeri 1,000 (Leibniz).

### Basitleştirmeler

Şekil tek bir kapalı eğri olmalı: Türkiye'de Anadolu ve Trakya Boğaz'da birleştirildi, adalar dahil değil. Elle çizimin başı ile sonu düz bir çizgiyle kapatılır. Tarayıcının ses motoru dalga biçimini normalize ettiği için ses yüksekliği harmonik sayısıyla değişmez. Tel aracında telin sertliği (harmoniklerin hafif uyumsuzluğu) ve gövdenin rezonansı yok sayılır; sönüm basit bir $k^2$ yasasıdır. Isı denklemi tek boyutludur ve yüzeyden ısı kaybını içermez. Görüntü aracı tüm görüntüye tek bir Fourier dönüşümü uygular; JPEG ise 8 × 8 bloklarda kosinüs dönüşümü ve nicemleme kullanır.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
