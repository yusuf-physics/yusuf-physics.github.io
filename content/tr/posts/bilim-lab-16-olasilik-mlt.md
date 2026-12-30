---
title: "Bilim Lab 16 · Olasılık ve Merkezi Limit Teoremi: Rastlantıdan Çan Eğrisi"
date: 2026-12-18T00:50:00+03:00
lastmod: 2026-12-31T01:35:00+03:00
summary: "Galton tahtasında toplar kutulara dolar; çivilere tıklayıp kendi tahtanı kurarsın, kesin dağılım satır satır hesaplanır. On kaynaktan (kendi çizdiğin dahil) örnek ortalamaları, Pareto ve Cauchy ile teoremin sınırları. Monte Carlo π ve Buffon iğnesi, büyük sayılar yasası, Rutherford–Geiger, Bortkiewicz ve Mendel verileriyle ki-kare testi, rastgele yürüyüş ve arksinüs yasası, kumarbazın iflası, Monty Hall, doğum günü ve Bayes paradoksları, güven aralıklarının gerçek kapsaması. 31 testle sınandı."
tags: ["Bilim Lab", "Matematik", "Olasılık", "Simülasyon"]
category: "Uygulama"
math: true
---

> **Güncelleme (31 Aralık 2026):** Simülasyon baştan genişletildi. Galton tahtasında artık her çiviye tıklayıp sağa sekme olasılığını değiştirebiliyorsun; kesin dağılım satır satır hesaplanıyor ve beş yeni hazır tahta (Poisson’a doğru, merkeze çeken, dışarı iten, tek bozuk çivi, iki kanal) ve paylaşım kodu eklendi. Merkezi limit laboratuvarına Pareto, log-normal, Poisson ve fareyle çizilen kendi dağılımın geldi. Beş yeni bölüm eklendi: Poisson ve tarihî veriler (Rutherford–Geiger, Bortkiewicz, Mendel; ki-kare testi), rastgele yürüyüş ve kumarbazın iflası, dört olasılık paradoksu (Monty Hall, doğum günü, Bayes, Buffon iğnesi), güven aralıklarının gerçek kapsaması (Wald ve Wilson) ve başvuru bölümü (13 dağılımlık katalog, 1564’ten 2011’e tarihçe, yedi yaygın yanlış, kullanışlı sayılar). Teori dört bölüm, “Kendin dene” dört soru büyüdü. Doğrulama testleri 19’dan 31’e çıktı.

Tek bir topun Galton tahtasında hangi kutuya düşeceğini, tek bir zarın kaç geleceğini kimse bilemez. Ama binlerce topun ya da zarın toplamı şaşırtıcı derecede öngörülebilirdir: kaynak ne olursa olsun ortalamalar çan biçimli normal dağılıma uyar ve hata 1/√N ile küçülür. Merkezi limit teoremi denen bu sonuç, ölçüm hatalarından seçim anketlerine kadar istatistiğin büyük kısmının dayanağıdır. Bu simülasyonda onu dört farklı deneyle kendin görebilirsin.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/16/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/16.jpg" alt="16 sıralı bir Galton tahtası; sol yarıdaki turuncu çiviler topu sağa, sağ yarıdaki mavi çiviler sola itiyor. Alttaki kutularda dar, çan biçimli bir histogram, üstünde kesin dağılım ve normal eğri; sağda top sayısı, ortalama, varyans ve ayarlar" loading="lazy"><figcaption>Kendi tahtan: merkeze çeken çivilerle 16 sıralı tahta, yaklaşık 2200 top. Dağılım binomdan dar: varyans 1,68 (aynı tahtada p = ½ olsaydı 4)</figcaption></figure>
</div>

### Neler var

- **Galton tahtası:** 2–40 sıra çivi, sağa sekme olasılığı p. Toplar canlı düşer; kutuların üstünde kesin beklenti ve normal eğri. **Bir çiviye tıklayınca** o çivinin olasılığı değişir (0,5 → 0,75 → 0,9 → 1 → 0 → 0,1 → 0,25) ve kesin dağılım her çivinin olasılığından satır satır yeniden hesaplanır. On hazır tahta: klasik, eğik, az sıra, çok sıra, çok eğik, Poisson’a doğru (40 sıra, p = 0,05), merkeze çeken çiviler, dışarı iten çiviler, tek bozuk çivi, iki kanal. Tahta paylaşım koduyla kopyalanıp yüklenebiliyor.
- **Grafikler:** ortalama kutunun top sayısıyla kesin ortalamaya yaklaşması (±1,96 σ/√N bandıyla) ve histogramın kesin dağılımdan uzaklığının 1/√N ile azalması.
- **Merkezi limit teoremi laboratuvarı:** on kaynak: düzgün, üstel, zar, iki tepeli, çok çarpık, Cauchy, Pareto (α = 1,5, varyans sonsuz), log-normal, Poisson ve **fareyle çizdiğin kendi dağılımın**. n = 1–100 sayılık ortalamaların histogramı, normal eğri, Q-Q grafiği; ortalama, standart sapma (σ/√n ile), çarpıklık (γ/√n ile) ve Kolmogorov–Smirnov uzaklığı.
- **Monte Carlo ile π:** birim kareye rastgele noktalar; hatanın log–log grafikte 1/√N çizgisini izlemesi.
- **Büyük sayılar yasası:** altı paralel yazı-tura, zar ya da Cauchy serisinin yürüyen ortalaması; anket hata payı hesaplayıcı.
- **Poisson ve gerçek veriler:** Rutherford–Geiger’in 2608 aralıkta saydığı α parçacıkları, Bortkiewicz’in at tekmesi ölümleri ve Mendel’in 7324 bezelyesi; uydurulan dağılım, varyans/ortalama oranı, ki-kare ve p-değeri. Kendi sayımını yazabiliyorsun. “Binom → Poisson” kipinde n büyüdükçe binomun Poisson’a yaklaşması ve Le Cam sınırı.
- **Rastgele yürüyüş:** 10–10 000 adımlık binlerce yürüyüş, bitiş noktalarının √n genişlikli normal dağılımı, artıda geçen süre oranının U biçimli arksinüs yasası, başa dönüş olasılığı. **Kumarbazın iflası:** başlangıç parası, hedef ve kazanma olasılığı ayarlanıyor; beş hazır oyun (adil, Amerikan ve Avrupa ruleti, uzun oyun, avantaj sende); kesin formül ile 2000 oyunluk benzetim yan yana.
- **Sezgiyi yanıltan olasılıklar:** 3–10 kapılı Monty Hall, doğum günü problemi (eğri ve 10 000 odalık benzetim), 1000 kişilik ızgarayla Bayes ve taban oranı, Buffon’un iğnesiyle π.
- **Güven aralıkları:** aynı ankete 100 kez çıkılıyor, gerçek oranı ıskalayan aralıklar kırmızı; Wald ve Wilson yöntemlerinin her oran için kesin kapsama eğrisi.
- **Başvuru:** 13 dağılımlık katalog (formül, ortalama, varyans, nerede çıkar), 1564’ten 2011’e tarihçe, yedi yaygın yanlış (kumarbaz yanılgısı, “n = 30 her zaman yeter”, güven aralığı yorumu…), kullanışlı sayılar.
- **On bölümlük teori**, on “kendin dene” sorusu, CSV ve görüntü indirme; 31 test tarayıcıda yeniden çalıştırılabilir.

### Model

Her top her çivide bağımsız olarak p olasılıkla sağa sapar, bu yüzden düştüğü kutu binom dağılır:

$$P(k) = \binom{n}{k} p^k (1-p)^{n-k},\qquad \mu = np,\qquad \sigma^2 = np(1-p)$$

Merkezi limit teoremine göre ortalaması μ, standart sapması σ olan bağımsız sayıların ortalaması için

$$\frac{\bar X_n - \mu}{\sigma/\sqrt{n}} \;\longrightarrow\; N(0,1)$$

Yakınsamanın hızını Berry–Esseen eşitsizliği sınırlar: $\sup|F_n - \Phi| \le C\rho/(\sigma^3\sqrt{n})$, $C \le 0{,}4748$. Monte Carlo π tahmininin hatası $4\sqrt{\tfrac{\pi}{4}(1-\tfrac{\pi}{4})}/\sqrt{N} \approx 1{,}64/\sqrt{N}$, anket hata payı $\pm 1{,}96\sqrt{p(1-p)/n}$. Bütün deneyler tohumlu bir rastgele sayı üreteciyle yapılır.

Kendi tahtanda her çivinin olasılığı ayrıdır; k kutusuna düşme olasılığı satır satır aktarılarak kesin hesaplanır. Poisson dağılımı $P(k)=\lambda^k e^{-\lambda}/k!$; uyum ki-kare istatistiği $\chi^2=\sum (O_i-E_i)^2/E_i$ ile, kuyruk olasılığı eksik gama fonksiyonuyla bulunur. Kumarbazın iflasında $r=(1-p)/p$ iken hedefe ulaşma olasılığı $(1-r^i)/(1-r^N)$. Wilson aralığı $p$ için ikinci dereceden denklemin çözümüdür; aralıkların kapsaması tüm $k$ değerleri üzerinden binom olasılıklarıyla kesin toplanır.

### Doğrulama

- **Tam binom:** n = 12, p = ½ için P(6) = 0,2255859 = 924/4096.
- **Galton tahtası:** 100 000 topta ortalama 6,0045 (kesin 6), varyans 3,0095 (kesin 3); n = 20, p = 0,3'te 6,001 ve 4,219 (kesin 6 ve 4,2).
- **Normal yaklaşım:** n = 12'de dağılım fonksiyonları arasındaki en büyük fark yarım düzeltmeyle 0,1128'den 0,0024'e iniyor; n = 100'de 0,00027.
- **MLT hızı:** üstel kaynakta kesin Gamma dağılımıyla fark n = 4, 16, 64 için 0,0667, 0,0333, 0,0166: her dört katta tam yarıya iniyor; Berry–Esseen sınırı (n = 16) 0,2866.
- **σ/√n ve çarpıklık:** düzgün kaynakta n = 12 ortalamaların standart sapması 0,0834 (kuram 0,0833); üstelde n = 16 çarpıklık 0,537 (kuram 0,5).
- **Cauchy:** |ortalama| > 1 olasılığı n = 1'de %50,6, n = 1000'de %49,8; ortalama hiç daralmıyor.
- **Monte Carlo π:** 200 bağımsız denemede hatanın log–log eğimi −0,496 (kuram −0,5); N = 10 000'de kök ortalama kare hata 0,0160 (kuram 0,0164).
- **Anket:** 1000 kişilik 5000 benzetim anketinin %94,8'i ± 3,10 puanlık hata payı içinde kaldı.
- **Kendi tahtan:** beş çivisi elle değiştirilmiş 10 sıralı tahtada kesin dağılımın toplamı 1; 200 000 topluk benzetim ki-kare testiyle uyumlu (p = 0,13); düzgün tahtada sonuç binomla 10⁻¹² düzeyinde aynı.
- **Çizilen dağılım:** iki tepeli bir çizimden 20 000 örneğin ortalaması ve standart sapması kesin değerlerden 0,003’ten az farklı.
- **Buffon iğnesi:** 10⁶ iğnede kesme oranı 0,6365 (kuram 2/π = 0,6366), π tahmini 3,1423.
- **Güven aralıkları (kesin):** n = 20, gerçek oran %5’te “%95” Wald aralığı yalnızca %64 kapsıyor, Wilson %92,5.
- **Ki-kare:** sd = 1’de χ² = 3,8415 ve sd = 10’da χ² = 18,307 için p = 0,05000 (tablo değerleri).
- **Tarihî veriler:** Rutherford–Geiger λ = 3,8715, ki-kare p = 0,23; Bortkiewicz λ = 0,61, p = 0,80; Mendel 2,96 : 1, p = 0,61. Üçü de modelle uyumlu.
- **Nadir olaylar yasası:** Binom(1000; 0,003) ile Poisson(3) arasındaki toplam değişim uzaklığı 0,00075 (Le Cam sınırı 0,009).
- **Paradokslar:** 23 kişide ortak doğum günü olasılığı kesin 0,5073, benzetim 0,5064; Monty Hall’da 100 000 oyunda değiştiren 0,668, kalan 0,333 kazandı; Bayes (%1 yaygınlık, %99 duyarlılık, %95 özgüllük) pozitifte hasta olma olasılığı %16,67.
- **Rastgele yürüyüş:** 40 000 yürüyüşte P(S₂₀ = 0) = 0,172 (kesin 0,176); sürenin %10’undan azını artıda geçirenler 0,206 (arksinüs yasası 0,205).
- **Kumarbazın iflası:** 10 liradan 20’ye, p = 0,49: benzetimde ulaşma 0,399 ve ortalama 99,0 el; formül 0,401 ve 98,7.
- **Loto:** 6/60 ve 6/90 çekilişlerinde altıyı bilme olasılığı tam olarak 1/50 063 860 ve 1/622 614 630.

### Basitleştirmeler

Galton tahtasında toplar birbirine çarpmaz ve her çivide bağımsız karar verir; sekme animasyonu yalnızca görseldir. Gerçek bir tahtada topun hızı bir sonraki sekmeyi etkileyebilir. Normal dağılım fonksiyonu yaklaşık bir formülle (hata < 1,5·10⁻⁷) hesaplanıyor. Anket hesabı yalnızca rastgele örnekleme hatasını kapsar; temsil etmeyen örneklem gibi sistematik hatalar modelde yok.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
