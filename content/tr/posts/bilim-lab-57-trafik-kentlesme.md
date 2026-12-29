---
title: "Bilim Lab 57 · Trafik ve Kentleşme: Hayalet Sıkışıklıklar, Braess Paradoksu ve Kentlerin Ölçeklenmesi"
date: 2026-12-30T01:15:00+03:00
summary: "Düz, boş bir çember yolda 22 araç. Kaza yok, kavşak yok, yol çalışması yok, ama birkaç dakika içinde araçlar durur ve sıkışıklık geriye doğru yürür. Akıllı sürücü modeli ve Nagel–Schreckenberg hücresel otomatıyla hayalet sıkışıklıkları kendin oluştur: tepki gecikmesi, gürültü, trafik ışığı, darboğaz ve dalga sönümleyen otonom araçlar. Işıkta kuyruğun dalga kuramı, yeni yolun herkesi yavaşlattığı Braess paradoksu, kentlerin fraktal büyümesi, Zipf yasası ve Türkiye, kentsel ölçeklenme yasaları. 17 testle sınandı."
tags: ["Bilim Lab", "Coğrafya", "Simülasyon"]
category: "Uygulama"
math: true
---

Sugiyama ve arkadaşları 2008’de Nagoya’da 22 sürücüden 230 metrelik bir çemberde saatte 30 km civarında, eşit aralıkla gitmelerini istedi. Ortada hiçbir engel yoktu, yine de bir süre sonra araçlar bir noktada durmaya başladı ve bu durma noktası araçların tersine dönerek çemberi dolaştı. Trafik sıkışıklığının bir sebebe ihtiyacı yok: yoğunluk yeterince yüksekse, bir sürücünün küçük bir fren hatası büyüyerek dur-kalk dalgasına dönüşür. Bu laboratuvar o çember. Sürücülerin davranışını, yolun uzunluğunu, araç sayısını değiştirip sıkışıklığı oluşturuyor, ölçüyor ve söndürmeyi deniyorsun. Araçlar bölümünde ise trafikten kente geçiyorsun: kuyruklar, yol ağları, kentlerin biçimi ve büyüklüğü.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/57/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · kurulum gerekmez</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/57.jpg" alt="Yukarıdan görülen çember yol: 22 araç hızlarına göre renkli; sağ tarafta kırmızı, duran araçlardan oluşan bir sıkışıklık, karşı tarafta hızlı yeşil araçlar. Sağda ortalama hız, akış, yoğunluk ve duran araç sayısı; dizi kararsızlığı uyarısı" loading="lazy"><figcaption>Sugiyama çemberi: sebepsiz bir sıkışıklık doğdu ve geriye doğru yürüyor</figcaption></figure>
</div>

### Neler var

- **Çember yol:** araçlar yukarıdan, hızlarına göre kırmızıdan (duruyor) yeşile (istenen hız) renkli görünür. Bir aracı tıklayıp seçersin; hızını, öndeki araca aralığını ve ivmesini izler, “fren yapsın” diyerek bozulmayı kendin başlatırsın. Sanal dedektör her dakika akış ve yoğunluk ölçer, trafik ışığı ve hız sınırlı bir darboğaz açılıp kapatılabilir.
- **İki model:** **akıllı sürücü modeli** (IDM; istenen hız, güvenli zaman aralığı, hızlanma, rahat fren, durağan aralık) ve **Nagel–Schreckenberg** hücresel otomatı (7,5 m’lik hücreler, rastgele yavaşlama olasılığı p). IDM’ye **tepki gecikmesi** ve **sürücü gürültüsü** eklenebilir.
- **Dalga sönümleyen araçlar:** istediğin sayıda aracı, öndeki dalgaya hemen yetişmeyip kendi yakın geçmiş hızının biraz üstünde sabit giden bir kontrolcüye geçirirsin. 22 araçlık çemberde 2 araç bile hız yayılımını yaklaşık %40 azaltır.
- **Grafikler:** **zaman–yol çizgesi** (son iki dakika; sıkışıklıklar geriye eğik kırmızı bantlar olarak görünür, seçili aracın izi siyah); **temel diyagram** (IDM denge eğrisinin kararlı ve dizi kararsız kısımları, dakikalık dedektör ölçümleri, şimdiki nokta); **ortalama hız ve hız yayılımı** zamana göre.
- **Sekiz hazır düzen:** Sugiyama 2008, tek bir fren, iki otonom araç, akıcı ve yoğun otoyol, kent içi ışık, darboğaz, hücresel model.
- **Araçlar:** **ışıkta kuyruk** (Lighthill–Whitham–Richards kuramı: üçgen temel diyagramda şok ve boşalma dalgaları, hücre aktarım modeliyle zaman–yol haritası); **Braess paradoksu** (4000 sürücü, kısayol açılınca herkes 65 yerine 80 dakikada varır; denge ile toplumsal en iyi); **kent büyümesi** (difüzyonla sınırlı kümelenme ve Eden modeli, kütle–yarıçap ilişkisinden fraktal boyut); **Zipf ve Gibrat** (oransal rastgele büyümeden sıra–büyüklük kuralı, Türkiye’nin en kalabalık beş iliyle karşılaştırma); **kentsel ölçeklenme** (Bettencourt ve arkadaşlarının ölçtüğü üsler: altyapı, bireysel ihtiyaçlar, sosyal çıktı); 6 formüllük **hesap makinesi**.
- **Başvuru:** IDM ve NaSch parametreleri, Greenshields 1935’ten Stern ve arkadaşlarına 2018’e dokuz önemli çalışma (bir tıkla canlandırılırlar), Türkiye’nin en kalabalık beş ili ve Zipf öngörüsü, 1913’ten 2018’e tarihçe, altı yaygın yanlış.
- **On bölümlük teori**, dokuz “kendin dene” sorusu, paylaşım kodu, geri alma, CSV ve görüntü indirme.

### Model

**Akıllı sürücü modeli.** Her sürücü kendi hızına $v$, öndeki araca net aralığa $s$ ve hız farkına $\Delta v = v - v_{\text{ön}}$ bakarak ivmesini seçer:

$$\dot v = a\left[1-\left(\frac{v}{v_0}\right)^{\delta} - \left(\frac{s^*(v,\Delta v)}{s}\right)^2\right],\qquad s^* = s_0 + vT + \frac{v\,\Delta v}{2\sqrt{ab}} .$$

Eşit aralıklı denge $s^*(v_e,0)=s\sqrt{1-(v_e/v_0)^\delta}$ denkleminden bulunur; akış $q=\rho\,v_e$. Bozulmanın arkadaki araçlara büyüyerek mi sönerek mi geçtiği **dizi kararlılığı** ölçütüyle belirlenir: $f_v^2/2 + f_v f_{\Delta v} - f_s \ge 0$ ise kararlı (türevler dengede alınır). Tepki gecikmesi, sürücünün $\tau$ saniye önceki duruma göre karar vermesiyle; gürültü, ivmeye eklenen rastgele bir terimle modellenir. Araçlar 0,1 s adımla ilerler.

**Nagel–Schreckenberg.** Yol 7,5 m’lik hücrelere bölünür. Her saniye: hızlan ($v\to\min(v+1,v_{\max})$), aralığa göre yavaşla, $p$ olasılıkla bir birim daha yavaşla, ilerle.

**Işıkta kuyruk.** Trafik bir akışkan gibi korunum yasasına uyar, $\partial_t k + \partial_x q(k) = 0$. İki trafik durumu arasındaki sınır $w=(q_2-q_1)/(k_2-k_1)$ hızıyla yürür. Kırmızıda kuyruğun arkası gelen trafik ile sıkışık durum arasındaki şokla geriye uzar, yeşilde önden bir boşalma dalgası geriye yürür; ikisi buluşunca kuyruk en uzun hâline ulaşır.

**Braess, Zipf, ölçeklenme.** Braess ağında sürücüler Wardrop dengesine gelene kadar en kısa rotaya kayar (ardışık ortalamalar yöntemi). Gibrat sürecinde her kent her yıl rastgele bir oranla büyür; küçük kentlerin yok olmasını engelleyen alt sınır dağılımın kuyruğunu $P(>S)\propto S^{-1}$’e oturtur. Ölçeklenme $Y = Y_0 N^{\beta}$ ile yazılır.

### Doğrulama

- **Denge ve kapasite:** 2 km’lik halkada eşit aralıkla bırakılan 40 araç 600 s sonra tam denge hızında (fark $10^{-3}$’ün altında). Özgün IDM değerlerinde kapasite 1836 araç/sa, kritik yoğunluk 27,2 araç/km.
- **Dizi kararlılığı:** 100 araçlık otoyolda 100 ve 60 m aralıkta ölçüt pozitif ve bozulma sönüyor; 20 m’de ve Sugiyama düzeninde ölçüt negatif ve bozulma büyüyor.
- **Sugiyama:** 26,9 km/sa ile başlayan 22 araçta 300 s sonra hız yayılımı 12,9 km/sa ve en yavaş araç duruyor. Darboğaz yok.
- **Güvenlik:** ışık, darboğaz, 0,6 s gecikme ve gürültü birlikteyken en küçük net aralık 0,74 m; durabilecek hiçbir araç kırmızıda geçmiyor. Araç sayısı, sıra ve aralıkların toplamı korunuyor.
- **Nagel–Schreckenberg:** $p=0$’da akış tam olarak $\min(\rho v_{\max}, 1-\rho)$; $p=0{,}3$’te en büyük akış 0,467 araç/hücre/adım, yoğunluk 0,11’de.
- **Dedektör:** 1200 s’lik sayımdan çıkan akış 1830 araç/sa, $\rho\,\bar v$ ise 1829 araç/sa.
- **Işıkta kuyruk:** kırmızı sonundaki kuyruk formülle 71,4 m, hücre aktarım modeliyle 70 m; en uzak etki 111 ve 105 m (bir hücre 5 m).
- **Braess:** kısayolsuz 65,00 dk, kısayollu 79,99 dk, toplumsal en iyi 64,69 dk. BPR fonksiyonu tam değerleri veriyor.
- **Kentler:** DLA’nın fraktal boyutu 1,68 (beklenen 1,71), Eden’inki 2,02. Gibrat süreci kuyruk üssünü 1,17 veriyor. Türkiye’nin en kalabalık beş ilinde log–log eğim −1,07, İstanbul’un payı %18,33.
- **Dalga sönümleme:** Sugiyama düzeninde 0, 2 ve 11 dalga sönümleyen araçla hız yayılımı 12,4, 5,1 ve 0,3 km/sa.

17 testin tamamı sayfanın içinden de çalıştırılabilir. Nüfus verileri TÜİK 2024 Adrese Dayalı Nüfus Kayıt Sistemi sonuçlarından, ölçeklenme üsleri Bettencourt ve arkadaşlarının 2007 makalesinden alındı.

Kaynaklar: B. D. Greenshields, *Proc. Highway Research Board* 14, 448 (1935); J. G. Wardrop, *Proc. Inst. Civ. Eng.* 1, 325 (1952); M. J. Lighthill, G. B. Whitham, *Proc. R. Soc. A* 229, 317 (1955); P. I. Richards, *Oper. Res.* 4, 42 (1956); D. Braess, *Unternehmensforschung* 12, 258 (1968); T. A. Witten, L. M. Sander, *Phys. Rev. Lett.* 47, 1400 (1981); K. Nagel, M. Schreckenberg, *J. Phys. I France* 2, 2221 (1992); C. F. Daganzo, *Transp. Res. B* 28, 269 (1994); M. Bando ve ark., *Phys. Rev. E* 51, 1035 (1995); X. Gabaix, *Q. J. Econ.* 114, 739 (1999); M. Treiber, A. Hennecke, D. Helbing, *Phys. Rev. E* 62, 1805 (2000); L. M. A. Bettencourt ve ark., *PNAS* 104, 7301 (2007); Y. Sugiyama ve ark., *New J. Phys.* 10, 033001 (2008); R. E. Stern ve ark., *Transp. Res. C* 89, 205 (2018); M. Batty, P. Longley, *Fractal Cities* (1994); M. Treiber, A. Kesting, *Traffic Flow Dynamics* (2013); TÜİK, Adrese Dayalı Nüfus Kayıt Sistemi Sonuçları (2024).

### Basitleştirmeler

Yol tek şeritli bir halkadır; şerit değiştirme, kavşak ve rampalar yoktur. Bütün insan sürücüler aynı parametrelere sahiptir. Tepki gecikmesi ve gürültü basit biçimlerde eklenmiştir; ayrıca çarpışmayı önleyen bir acil fren kuralı vardır, bu yüzden gerçek kazalar modellenmez. Dalga sönümleyen kontrolcü öğretici bir sadeleştirmedir, gerçek otonom araç yazılımı değildir. Işıkta kuyruk aracı tek bir yol kesimi için üçgen temel diyagram kullanır. Kent büyümesi modelleri arazi, ulaşım ve planlamayı içermez. Türkiye karşılaştırmasında yalnızca en kalabalık beş il kullanılmıştır ve il nüfusu kent nüfusuyla aynı şey değildir.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
