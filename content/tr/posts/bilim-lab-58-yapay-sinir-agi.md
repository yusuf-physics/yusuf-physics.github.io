---
title: "Bilim Lab 58 · Yapay Sinir Ağı Eğitimi: Geri Yayılım, Gradyan İnişi ve Aşırı Uydurma"
date: 2026-12-31T00:50:00+03:00
summary: "Tarayıcında, hiçbir kütüphane kullanmadan sıfırdan yazılmış bir sinir ağını eğit. Veri setini seç ya da noktaları kendin koy, katman ve nöron ekle, etkinleştirme, başlatma, eniyileyici, öğrenme hızı, L2 ve dropout ayarla. Karar sınırının dönem dönem kıvrıldığını, her nöronun neyi öğrendiğini, kaybı, doğruluğu ve katman katman gradyanları izle. XOR, sarmallar, Fisher’ın süsen çiçekleri, aşırı uydurma, kaybolan gradyan ve rastgele etiketleri ezberleme. Eniyileme manzarası, Runge olayı, tek nöron ve mantık kapıları, adım adım geri yayılım. 17 testle sınandı."
tags: ["Bilim Lab", "Bilgisayar", "Yapay zekâ", "Simülasyon"]
category: "Uygulama"
math: true
---

Bir sinir ağı yalnızca çarpma, toplama ve basit bir fonksiyonun binlerce kez üst üste konmasından ibarettir. Ama doğru ağırlıklarla bu yapı bir fotoğraftaki kediyi tanır, bir cümleyi çevirir, bir sonraki kelimeyi tahmin eder. O ağırlıkları kimse elle seçmez: ağ, hatasını ölçüp her ağırlığı hatayı biraz azaltacak yöne kaydırarak kendisi bulur. Bu laboratuvarda bu süreci baştan sona görüyorsun. Düzlemde iki ya da üç renkte noktalar var, ağ her noktanın rengini tahmin etmeyi öğreniyor. Eğitim ilerledikçe arka plandaki renkli bölgeler kıvrılıyor, ağ çiziminde her nöronun küçük haritası belirginleşiyor, kayıp grafiği aşağı iniyor. Sonra bir şeyleri bozuyorsun: öğrenme hızını büyütüyor, katmanları derinleştiriyor, etiketleri rastgele yapıyorsun ve ağın neden öğrenemediğini ya da yanlış şeyi öğrendiğini görüyorsun.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/58/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · kurulum gerekmez</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/58.jpg" alt="Üç kollu sarmal veri: mavi, turuncu ve yeşil noktalar iç içe dolanıyor; arka plan ağın tahminine göre üç renge bölünmüş ve sınırlar sarmal kolları izliyor. Altta ağ çizimi: her nöron küçük bir harita olarak görünüyor, bağlantılar işaretine göre mavi ya da turuncu" loading="lazy"><figcaption>Üç kollu sarmal: 2-16-16-12-3 ağ birkaç yüz dönemde kolları ayıran bir sınır öğrendi</figcaption></figure>
</div>

### Neler var

- **Karar haritası:** düzlem 72 × 72 noktada ağa sorulur; her bölge ağın tahmin ettiği sınıfın rengini alır, renk koyuluğu ağın ne kadar emin olduğunu gösterir. Eğitim noktaları dolu, test noktaları halka, yanlış sınıflananlar kırmızı çarpıyla işaretli. Bir noktayı tıklayınca ağın her sınıfa verdiği olasılığı görürsün; fareyle A, B ya da C sınıfı nokta ekleyip silebilir, kendi veri setini kurabilirsin.
- **Ağ çizimi:** her gizli nöron 18 × 18’lik küçük bir harita olarak çizilir. İlk katmandaki nöronlar düz çizgiler, sonrakiler giderek karmaşık şekiller öğrenir. Bağlantıların rengi ağırlığın işaretini, kalınlığı büyüklüğünü gösterir. Bir nöronu tıklayınca karar haritasında o nöronun ne yaptığı görünür.
- **Ayarlar:** 12 veri seti (iki bulut, XOR, halka, iki hilal, iki ve üç kollu sarmal, dama tahtası, üç bulut, üç halka, Fisher’ın süsen çiçekleri iki farklı öznitelik çiftiyle, rastgele etiketler), nokta sayısı, gürültü ve test oranı; girdi öznitelikleri ($x$, $y$, $x^2$, $y^2$, $xy$, $\sin\pi x$, $\sin\pi y$, $r$); 6 gizli katmana kadar mimari; ReLU, sızdıran ReLU, tanh, sigmoid ve GELU; Xavier, He, küçük ve büyük başlatma; SGD, momentum, Nesterov, RMSprop ve Adam; öğrenme hızı, yığın boyu, L2 düzenleme ve dropout.
- **Grafikler:** eğitim ve test kaybı (log ölçek, tahminsiz ağın $\ln K$ düzeyi ve en iyi test dönemi işaretli), doğruluk, katman katman gradyan büyüklüğü, test kümesinin karışıklık matrisi ve katman katman ağırlık dağılımı. Eğitim sırasında %100 eğitim doğruluğu, aşırı uydurmanın başlangıcı, kaybolan gradyan ve ıraksama günlüğe kendiliğinden yazılır.
- **On beş hazır düzen:** tek nöron yeter, XOR gizli katmansız ve gizli katmanla, XOR doğru öznitelikle, halka, iki ve üç kollu sarmal, dama tahtası, süsen çiçekleri (kolay ve zor), aşırı uydurma, düzenleme, çok büyük öğrenme hızı, kaybolan gradyan, rastgele etiketler.
- **Altı araç:** **eniyileme manzarası** (uzun vadi, Rosenbrock, Himmelblau, eyer noktası ve Rastrigin yüzeylerinde beş eniyileyiciyi yarıştır, koşul sayısı ve gradyan gürültüsünü ayarla, başlangıç noktasını tıklayarak seç); **aşırı uydurma** (polinom uydurmada derece ve düzenlemeyle eğitim ve test hatası, Runge olayı); **tek nöron** (mantık kapıları için ağırlıkları elle ayarla ya da algılayıcı kuralını adım adım çalıştır, XOR’un neden olmadığını gör); **adım adım geri yayılım** (2-2-1 ağda her ağırlığın değeri, geri yayılımla ve sayısal türevle hesaplanan gradyanı yan yana); **etkinleştirme ve derinlik** (fonksiyon ve türevi, 60 katmana kadar derin ağda sinyalin ve gradyanın katman katman büyüklüğü); 6 formüllük **hesap makinesi** (parametre ve bellek, softmax ve sıcaklık, öğrenme hızı sınırı, evrişim çıkışı, eğitim hesabı, test doğruluğunun güven aralığı).
- **Başvuru:** 1958’de Mark I Perceptron’dan 2020’de GPT-3’e on tarihî ağ, etkinleştirme fonksiyonları ve eniyileyiciler tabloları, Fisher’ın süsen verisinin tür başına ortalamaları, sözlük, 1943’ten 2024 Nobel Fizik Ödülü’ne tarihçe, altı yaygın yanlış.
- **Dikkat edilmesi gerekenler:** veri sızıntısı, yanlı veri, aşırı güven, dağılım kayması, ezberleme ve gizlilik, küçük test kümesi.
- **Sekiz bölümlük teori**, sekiz “kendin dene” sorusu, paylaşım kodu, geri alma, CSV ve görüntü indirme.

### Model

**Yapay nöron.** Bir nöron girdilerini ağırlıklarla çarpıp toplar, bir yanlılık ekler ve doğrusal olmayan bir fonksiyondan geçirir: $a = \phi(z)$, $z = \sum_i w_i x_i + b$. Katmanlar üst üste dizildiğinde her katman bir öncekinin çıkışını girdi olarak alır.

**Çıkış ve kayıp.** $K$ sınıflı problemde son katmanın çıkışları softmax ile olasılığa çevrilir, $p_k = e^{z_k}/\sum_j e^{z_j}$. Kayıp, doğru sınıfa verilen olasılığın negatif logaritmasıdır: $L = -\ln p_{\text{doğru}}$. Hiçbir şey öğrenmemiş bir ağ her sınıfa $1/K$ verir ve kaybı $\ln K$ olur.

**Geri yayılım.** Kaybın her ağırlığa göre türevi zincir kuralıyla çıkıştan girdiye doğru hesaplanır. Çıkış katmanında $\delta = p - t$; her gizli katmanda bir sonraki katmanın deltaları ağırlıklarla geri taşınıp etkinleştirmenin türeviyle çarpılır, $\delta^{(l)} = \phi'(z^{(l)}) \odot W^{(l+1)\top}\delta^{(l+1)}$. Bir ağırlığın gradyanı, önündeki nöronun deltası ile arkasındaki nöronun çıkışının çarpımıdır.

**Gradyan inişi ve eniyileyiciler.** Her adımda ağırlıklar gradyanın tersi yönünde $\eta$ kadar kaydırılır: $w \leftarrow w - \eta\,\partial L/\partial w$. Eğriliği $\lambda$ olan bir yönde bu ancak $\eta < 2/\lambda$ ise yakınsar. Momentum geçmiş adımların bir kısmını taşır; RMSprop ve Adam her ağırlığın adımını kendi gradyan geçmişine göre ölçekler. Gradyan her adımda verinin küçük bir yığını üzerinden hesaplanır.

**Düzenleme ve başlatma.** L2 düzenleme kayba $\tfrac{\lambda}{2}\lVert W\rVert^2$ ekleyerek ağırlıkları küçük tutar; dropout eğitimde gizli nöronları rastgele kapatır. Ağırlıklar Xavier ($\sigma^2 = 1/n$) ya da He ($\sigma^2 = 2/n$) ölçeğiyle başlatılırsa sinyal derin ağda katman katman ne söner ne patlar.

### Doğrulama

- **Geri yayılım:** 57 parametreli bir ağda geri yayılımla hesaplanan gradyanlar merkezi farkla hesaplanan sayısal türevlerle en fazla $2\times10^{-9}$ göreli farkla uyuşuyor. Sigmoid, GELU, softplus ve sızdıran ReLU ile farklı kayıp fonksiyonlarında da fark $10^{-6}$’nın altında.
- **Softmax:** sıfır ağırlıklı 4 sınıflı çıkışta kayıp tam olarak $\ln 4 = 1{,}386294$.
- **XOR:** gizli katmanlı ağ %100 doğruluğa ulaşıyor; gizli katmansız ağ %50’de kalıyor.
- **Algılayıcı yakınsama teoremi:** ayırma payı en az 0,1 olan 200 noktada algılayıcı 16 hatadan sonra duruyor; Novikoff sınırı 289.
- **Sarmal ve süsen:** iki kollu sarmalda eğitim doğruluğu %100. Süsen çiçeklerinde taç yaprak boyu ve eniyle %96,2 eğitim, %97,8 test doğruluğu.
- **Gradyan inişinin sınırı:** $f = \tfrac12(x^2 + 10y^2)$ üzerinde $\eta = 0{,}19$ yakınsıyor, $0{,}21$ ıraksıyor; kuramsal sınır $2/10 = 0{,}2$.
- **Momentum:** koşul sayısı 100 olan vadide momentum gradyan inişinden 7,5 kat az adımda hedefe varıyor; kuram $\sqrt{\kappa}$ ölçeğinde bir kazanç öngörür.
- **Rosenbrock:** 8000 adımda Adam en düşük noktaya $9\times10^{-4}$, düz gradyan inişi 0,05 uzaklığa geliyor.
- **Runge olayı:** 11 noktadan geçen 10. derece polinomun en büyük hatası 1,916 (bilinen değer); 4. derece polinomunki 0,345.
- **Ezberleme:** etiketleri yazı-tura ile seçilmiş 30 noktayı ağ %100 öğreniyor, testte şans düzeyinde kalıyor.
- **Başlatma:** 30 katmanlı ağda ReLU ve He başlatmayla sinyal korunuyor (oran 1,34); Xavier ile $2^{-29/2}$ kadar, tanh ve küçük başlatmayla $(0{,}01\sqrt{200})^{29}$ kadar sönüyor.
- **L2, evrensel yaklaşım, dropout, tekrarlanabilirlik:** L2 ağırlık normunu 15,3’ten 2,3’e indiriyor; 20 nöronlu ağ $\sin \pi x$’i $2\times10^{-5}$ ortalama kare hatayla öğreniyor; dropout çıktının beklentisini koruyor (0,997); aynı tohumla iki eğitim bit bit aynı.

17 testin tamamı sayfanın içinden de çalıştırılabilir. Süsen verisi UCI Makine Öğrenmesi Deposu’ndaki Fisher (1936) verisinden alındı.

Kaynaklar: W. S. McCulloch, W. Pitts, *Bull. Math. Biophys.* 5, 115 (1943); R. A. Fisher, *Ann. Eugenics* 7, 179 (1936); H. Robbins, S. Monro, *Ann. Math. Stat.* 22, 400 (1951); F. Rosenblatt, *Psychol. Rev.* 65, 386 (1958); A. B. Novikoff, *Proc. Symp. Math. Theory of Automata* 12, 615 (1962); B. T. Polyak, *USSR Comput. Math. Math. Phys.* 4, 1 (1964); M. Minsky, S. Papert, *Perceptrons* (1969); D. E. Rumelhart, G. E. Hinton, R. J. Williams, *Nature* 323, 533 (1986); G. Cybenko, *Math. Control Signals Syst.* 2, 303 (1989); X. Glorot, Y. Bengio, *AISTATS* (2010); K. He ve ark., *ICCV* (2015); D. P. Kingma, J. Ba, *arXiv:1412.6980* (2014); N. Srivastava ve ark., *JMLR* 15, 1929 (2014); C. Zhang ve ark., *ICLR* (2017); I. Goodfellow, Y. Bengio, A. Courville, *Deep Learning* (2016).

### Basitleştirmeler

Ağlar küçüktür (en fazla birkaç bin parametre) ve girdi yalnızca iki boyutludur; gerçek ağlar milyonlarca ya da milyarlarca parametreyle görüntü ve metin gibi yüksek boyutlu verilerle çalışır. Yalnızca tam bağlantılı katmanlar vardır; evrişim, dikkat ve toplu normalleştirme yoktur. Hesap tek iş parçacığında, 64 bitlik sayılarla yapılır. Hazır düzenlerdeki sayılar tohuma bağlıdır; başka bir başlangıçla eğitim biraz farklı sonuçlanabilir. Eniyileme manzarası araçları iki parametreli yüzeylerdir; gerçek bir ağın kayıp yüzeyi çok boyutludur.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
