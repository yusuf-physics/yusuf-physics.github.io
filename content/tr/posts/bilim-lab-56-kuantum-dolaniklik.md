---
title: "Bilim Lab 56 · Kuantum Dolanıklık ve Bell Eşitsizliği: CHSH, Tsirelson Sınırı ve Boşluklar"
date: 2026-12-30T00:55:00+03:00
summary: "Bir kristal iki foton doğurur ve onları zıt yönlere yollar; iki uçta Alice ve Bob polarizörlerini birbirinden habersiz döndürür. Sonuçlar tek tek rastgele, ama birlikte bakınca hiçbir önceden kararlaştırılmış talimatın açıklayamayacağı bir uyum çıkar. Bell testini kendin yap: Bell durumları, gürültü ve dekoherans, uzaklık, fiber kaybı, dedektör verimi, ışık konisi. S’yi ölç; yerel gizli değişken modellerini, tespit hilesini ve haberleşen modeli yakala. CHSH oyunu, GHZ testi, E91 kuantum anahtarı ve boşluk avcısı. Aspect 1982’den ETH 2023’e gerçek deneylerle karşılaştırıldı, 18 testle sınandı."
tags: ["Bilim Lab", "Fizik", "Simülasyon"]
category: "Uygulama"
math: true
---

Einstein 1935’te kuantum mekaniğinin eksik olduğunu düşünüyordu: birlikte doğmuş iki parçacığın ölçüm sonuçları kusursuzca ilişkiliyse, sonuçlar en baştan belirli olmalıydı. Bell 1964’te bu fikri sınanabilir bir sayıya çevirdi. Yerel ve gerçekçi her dünyada $S\le 2$, kuantum mekaniğinde $S$ = $2\sqrt2\approx 2{,}83$’e kadar. Bu laboratuvar bir Bell testi tezgâhı. Kaynağı, açıları, uzaklığı, dedektörleri, hatta doğanın yasasını değiştirip $S$’yi kendin ölçüyorsun. Boşlukları açıp kapatıyor, klasik modellerin tam olarak nerede çöktüğünü görüyorsun.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/56/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · kurulum gerekmez</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/56.jpg" alt="Bell testi tezgâhı: ortada kristal kaynak, solda Alice, sağda Bob; her istasyonda rastgele ayar seçici, iki tutamaklı polarizör, ışın bölücü ve + ile − dedektörleri. Altta uzay-zaman çizgesi ve ışık konileri. Sağda ölçülen |S| = 2,813 ± 0,040, klasik sınırın 20,5σ üstünde" loading="lazy"><figcaption>Φ⁺ çiftleri ve en iyi açılar: birkaç bin çakışmada S klasik sınır 2’nin çok üstünde</figcaption></figure>
</div>

### Neler var

- **Bell testi tezgâhı:** ortada dolanık çift üreten kaynak, iki yanda Alice ve Bob. Her istasyonda iki ayarı (a, a′ ya da b, b′) olan bir polarizör ya da Stern–Gerlach mıknatısı, rastgele ayar seçici, ışın bölücü ve iki dedektör var. Tutamakları sürükleyerek açıları, istasyonları sürükleyerek uzaklığı (1 m’den 1500 km’ye) değiştirirsin. Çiftler tek tek uçarak ya da saniyede milyonlarca gelebilir. Dört ayar çiftindeki sayımlardan $E$, $S$ ve hata çubukları canlı hesaplanır; sekiz CHSH biçiminin en büyüğü gösterilir.
- **Kaynak:** foton (polarizasyon) ya da spin ½; dört Bell durumu Φ⁺, Φ⁻, Ψ⁺, Ψ⁻ ve bir çarpım durumu; dolanıklık açısı θ, faz φ, görünürlük p (beyaz gürültü) ve dekoherans γ. Yan panel saflığı, eşleşmeyi (concurrence), negatifliği, Horodecki ölçütüyle en büyük $S$’yi ve beklenen çakışma hızını gösterir. “En iyi açılar” her durum için açıları yoğunluk matrisinden bulur.
- **Doğanın yasası:** kuantum mekaniğinin yanında beş seçenek. Bell’in 1964 gizli değişken modeli ($S=2$), Malus modeli ($S=\sqrt2$), tespit boşluğunu kullanan yerel bir hile modeli, Alice’in ayarını Bob’a bir sinyalle bildiren model ve PR kutusu ($S=4$).
- **Kanal, dedektör ve yerellik:** laboratuvar, 1550 nm ve 810 nm fiber; ek kayıp, iki tarafın dedektör verimi, karanlık sayım, ayar seçiminin zamanlaması ve ölçüm süresi. Uzay-zaman çizgesinde iki ayar seçimi, iki ölçüm ve ışık konileri görünür; çizge, bir sinyalin ayarı zamanında taşıyıp taşıyamayacağını söyler. “Tıklamayanları da say” seçeneği tespit boşluğunu kapatır. Bir istasyon seçilince sinyal gönderilemediği koşullu olasılıklarla gösterilir.
- **Grafikler:** kuantum eğrisi, Bell’in doğrusal modeli ve Malus modeliyle birlikte ölçülen ilişki noktaları; çakışma sayısıyla $S$ ve 1σ bandı; dört ayar çiftinde ++, +−, −+, −− oranları ve beklenen değerleri.
- **Araçlar:** **durum analizörü** (p–θ haritasında ayrılabilir, dolanık ama ihlal etmeyen ve ihlal eden bölgeler; yoğunluk matrisi, T matrisi, en iyi açılar); **CHSH oyunu** (klasik bir strateji seç, %75’i aşamazsın; kuantum %85,4); **GHZ ve Mermin** (üç parçacık, bir talimat seti seç: dört koşulun en çok üçü sağlanır); **E91 kuantum anahtarı** (Eve’in yakalayıp yeniden gönderdiği oranı artır, $S$ düşer, anahtarda %25’e kadar hata çıkar); **boşluk avcısı** (dedektör verimine göre $S$: %82,8 ve Eberhard’ın %66,7 eşikleri); 6 formüllük **hesap makinesi**.
- **Başvuru:** Freedman–Clauser 1972’den Storz ve ark. 2023’e on bir önemli Bell deneyi (sistem, uzaklık, sonuç, kapanan boşluklar); bir tıkla laboratuvarda canlandırılırlar. Durum kataloğu, 1935’ten 2023’e tarihçe ve altı yaygın yanlış.
- **On bölümlük teori**, dokuz “kendin dene” sorusu, paylaşım kodu, geri alma, CSV ve görüntü indirme.

### Model

**Durum.** Kaynak 4 × 4 karmaşık bir yoğunluk matrisi üretir:

$$\rho = p\left[(1-\gamma)\lvert\psi\rangle\langle\psi\rvert + \gamma\,\mathrm{diag}\right] + (1-p)\,\frac{I}{4},\qquad \lvert\psi\rangle=\cos\theta\,\lvert a\rangle + e^{i\varphi}\sin\theta\,\lvert b\rangle .$$

**Ölçüm.** α açılı polarizör, Bloch küresinde $(\sin2\alpha,0,\cos2\alpha)$ yönünde bir izdüşümdür. Dört sonucun olasılığı tam hesaplanır, $P=\mathrm{Tr}[\rho\,\Pi_A\otimes\Pi_B]$. Φ⁺ için $E(\alpha,\beta)=\cos2(\alpha-\beta)$, singlet için $E=-\cos(a-b)$ çıkar.

$$S = E(a,b)+E(a,b')+E(a',b)-E(a',b')\le 2 \quad(\text{yerel}),\qquad S_{\max}=2\sqrt{u_1+u_2}\le 2\sqrt2 .$$

Burada $u_1,u_2$, $T_{ij}=\mathrm{Tr}[\rho\,\sigma_i\otimes\sigma_j]$ ile kurulan $T^{\mathsf T}T$ matrisinin en büyük iki özdeğeridir (Horodecki). **Kayıp:** her foton $\eta$ = (kanal geçirgenliği $10^{-\alpha L/10}$) × (dedektör verimi) olasılıkla yakalanır. Yakalanmazsa karanlık sayım olasılığıyla rastgele bir sonuç verir, yoksa “∅” olur. Böylece her ayar çifti için 9 sonuçlu bir dağılım çıkar ve sayımlar bu dağılımdan çekilir. **Yerellik:** bir taraftaki ayar seçimi ile öteki taraftaki ölçümün bitişi arasındaki süre, istasyonlar arasındaki ışık süresiyle karşılaştırılır. **İstatistik:** $\sigma_E=\sqrt{(1-E^2)/N}$; $\sigma_S$ dört terimin karesel toplamıdır.

### Doğrulama

- **Kuantum öngörüleri:** 200 rastgele açı çiftinde Φ⁺ için $E=\cos2(\alpha-\beta)$ ve singlet için $E=-\cos(a-b)$, fark $10^{-12}$’nin altında. En iyi açılarda $S=2{,}828427125=2\sqrt2$.
- **Horodecki:** 300 rastgele durumda bulunan açılarla hesaplanan $S$ ile $2\sqrt{u_1+u_2}$ aynı ($10^{-9}$); hiçbiri $2\sqrt2$’yi aşmıyor.
- **Werner ve kısmi dolanık durumlar:** $S=2\sqrt2\,p$, $C=(3p-1)/2$, $N=(3p-1)/4$; saf durumda $S=2\sqrt{1+\sin^2 2\theta}$, $C=\sin2\theta$.
- **Yerel modeller:** 256 belirlenimci stratejinin ve Bell’in modelinin en büyüğü 2, Malus modelininki $\sqrt2$; 2000 rastgele açı dörtlüsünde hiçbiri 2’yi aşmıyor.
- **Boşluklar:** hile modeli yalnızca çakışmalarla %63 verimde $2\sqrt2$ veriyor, tıklamayanlar sayılınca 1,63. Haberleşen model istasyonlar ışık konisi içindeyken $2\sqrt2$, uzay benzeri ayrıkken en çok 1,75.
- **Sinyal gönderilemez:** 200 durumda Alice’in marjinali Bob’un ayarından bağımsız ($10^{-12}$). PR kutusu 4.
- **Oyunlar ve protokoller:** CHSH oyununda klasik %75, kuantum $\cos^2(\pi/8)$. GHZ’de ⟨XXX⟩ = 1, ⟨XYY⟩ = ⟨YXY⟩ = ⟨YYX⟩ = −1, Mermin $M=4$, yerel en büyük 2. E91’de Eve yokken $S=2\sqrt2$ ve hata 0; Eve her çifti yakalarsa $S=\sqrt2$ ve hata %25.
- **İstatistik ve gerçekçilik:** 80 000 çiftlik örnekleme 3σ içinde; 150 tekrarda gözlenen sapma formüldeki σ ile uyumlu. Innsbruck ve Delft düzenleri uzay benzeri ayrık, aynı odada yavaş ayar seçimi değil. 2 × 100 km fiberde karanlık sayımlar $S$’yi düşürüyor.

18 testin tamamı sayfanın içinden de çalıştırılabilir. Deney sonuçları yayımlanmış makalelerden alındı.

Kaynaklar: A. Einstein, B. Podolsky, N. Rosen, *Phys. Rev.* 47, 777 (1935); J. S. Bell, *Physics* 1, 195 (1964); J. F. Clauser, M. A. Horne, A. Shimony, R. A. Holt, *Phys. Rev. Lett.* 23, 880 (1969); S. J. Freedman, J. F. Clauser, *Phys. Rev. Lett.* 28, 938 (1972); B. S. Cirel’son, *Lett. Math. Phys.* 4, 93 (1980); A. Aspect, P. Grangier, G. Roger, *Phys. Rev. Lett.* 49, 91 (1982); A. Aspect, J. Dalibard, G. Roger, *Phys. Rev. Lett.* 49, 1804 (1982); N. D. Mermin, *Phys. Rev. Lett.* 65, 1838 (1990); A. K. Ekert, *Phys. Rev. Lett.* 67, 661 (1991); N. Gisin, *Phys. Lett. A* 154, 201 (1991); P. H. Eberhard, *Phys. Rev. A* 47, R747 (1993); S. Popescu, D. Rohrlich, *Found. Phys.* 24, 379 (1994); R. Horodecki, P. Horodecki, M. Horodecki, *Phys. Lett. A* 200, 340 (1995); W. K. Wootters, *Phys. Rev. Lett.* 80, 2245 (1998); G. Weihs ve ark., *Phys. Rev. Lett.* 81, 5039 (1998); M. A. Rowe ve ark., *Nature* 409, 791 (2001); B. Hensen ve ark., *Nature* 526, 682 (2015); M. Giustina ve ark., *Phys. Rev. Lett.* 115, 250401 (2015); L. K. Shalm ve ark., *Phys. Rev. Lett.* 115, 250402 (2015); J. Yin ve ark., *Science* 356, 1140 (2017); The BIG Bell Test Collaboration, *Nature* 557, 212 (2018); S. Storz ve ark., *Nature* 617, 265 (2023).

### Basitleştirmeler

Ölçüm yönleri Bloch küresinin tek bir büyük çemberinde döner; faz sıfırdan farklıyken ilişkinin bir kısmı bu düzlemin dışına kayar (analizör üç boyutlu en büyük $S$’yi de gösterir). Aynı anda iki çift üretilmesi ve zamanlama penceresi yalnızca karanlık sayımlarla temsil edilir. Deney canlandırmaları, yayımlanmış $S$ değerine ulaşan bir görünürlükle kurulur; kayıp, hız ve verim yaklaşık değerlerdir. Hile ve haberleşme modelleri öğretici amaçlıdır: CHSH’in dört ayarına göre kurulmuşlardır, keyfi açılarda kuantum eğrisini taklit etmezler.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
