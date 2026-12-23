---
title: "Bilim Lab 45 · Karst: Suyun Kayayı Oyduğu Yeraltı Dünyası"
date: 2026-12-24T01:20:00+03:00
summary: "Bir kireçtaşı platosunun kesitinde yeraltı suyu, CO₂ ile çözünme ve çatlakların “açılması”: yüzeydeki derelerin kaybolması, düdenler, kat kat mağaralar, çökme dolinleri ve aşırı su çekiminin açtığı obruklar. Karbonat kimyası ve karışım korozyonu, tek çatlak modeli, damlataş büyütücü ve aşınma hesaplayıcısı. Plummer–Busenberg sabitleri, Dreybrodt kinetiği ve yayımlanmış ölçeklerle sınandı."
tags: ["Bilim Lab", "Jeoloji", "Coğrafya", "Kimya", "Simülasyon"]
category: "Uygulama"
math: true
---

Toroslar'da yaylaya yağan yağmurun büyük kısmı hiçbir dereye ulaşmaz: toprağa sızar, kireçtaşının çatlaklarında kaybolur ve kilometrelerce ötede, Dumanlı ya da Kırkgöz gibi tek bir büyük kaynaktan çıkar. Bu yolculukta su kayayı çözer. Toprakta topladığı karbondioksit onu hafif asitli yapar ve dar çatlakları binlerce yıl içinde mağaralara dönüştürür. Bu laboratuvarda bir kireçtaşı platosunun kesitini hızlandırılmış zamanla büyütebilir, iklimi, akarsuyu ve yeraltı suyu kullanımını değiştirebilir, sonra aynı süreci kimya, tek bir çatlak, bir dikit ve yüzeyin aşınması üzerinden inceleyebilirsin.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/45/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/45.jpg" alt="Bir kireçtaşı platosunun kesiti: solda geçirimsiz şist örtüsü, kayanın içinde siyah düşey bacalar ve basamak basamak yatay mağara geçitleri, sağda vadiye inen yamaç ve kaynak; yan panelde yeraltına geçen su, en geniş boşluk ve kontroller" loading="lazy"><figcaption>“Kazan akarsu” senaryosu, 95 bin yıl sonra: taban seviyesi alçaldıkça eski su tablası seviyelerinde kurumuş mağara katları kaldı</figcaption></figure>
</div>

### Neler var

- **Kesit:** 1000 m × 500 m'lik, 80 × 40 hücreli bir plato. Her adımda yeraltı suyu akışı tam çözülür; yükün yüzeye çıktığı yerler sızma noktası olur, yüzey suyu yokuş aşağı akıp ilk geçirgen yerde batar (düden). Su, çözünme kinetiğiyle hücre hücre doyar ve çatlakları genişletir. Su tablasının üstünde düşey bacalar, çevresinde yatay geçitler oluşur. Hava dolu geniş boşlukların tavanı göçer, göçük yukarı ilerler ve yüzeye ulaşınca dolin ya da obruk açılır. Hava dolu mağaralarda damlataşlar büyür.
- **Kontroller:** yıllık sızma, toprak havasındaki CO₂, sıcaklık, akarsuyun yatağını kazma hızı, kuyulardan pompalama ve benzetim hızı. Kesite tıklayarak çatlak açılır, geçirimsiz şist çizilir, kuyu açılır ya da bir hücre incelenir. Su tablası, yüzey suyu, suyun aşındırıcılığı ve damlataş katmanları; olay günlüğü, geri alma, “+50 bin yıl ileri”.
- **7 hazır senaryo:** genç plato, şist örtülü plato (düden ve yeraltı akarsuyu), kazan akarsu (kat kat mağaralar), obruk (aşırı çekim), tropik, soğuk ve kurak, çatlaksız kaya.
- **Grafikler:** su bütçesi (kaynağa, yüzey akışına, düdende batan), en geniş boşluğun zamanla büyümesi, derinliğe göre suyun kalsite doygunluğu.
- **Araçlar:** karbonat kimyası (CO₂ basıncı ve sıcaklığa göre çözünürlük, pH, sertlik, iki suyun karışım korozyonu); tek bir çatlağın açılması (debi ve açıklık profilleri, doğrusal ve Dreybrodt kinetiğinin karşılaştırması); damlataş büyütücü (denge çapı, büyüme hızı, iklim değişikliği bandı); aşınma ve yaş hesaplayıcısı (beş iklim, kat mağaralar arası yaş farkı).
- **Başvuru:** Türkiye'den örneklerle karst şekilleri tablosu, su kimyasının kısa listesi, 1893'ten bugüne tarihçe ve sık yapılan yanlışlar. 9 bölümlük teori, 8 “Kendin dene” sorusu, paylaşım kodu, CSV ve görüntü indirme.

### Model

Kireçtaşının çözünmesinin toplam tepkimesi

$$\mathrm{CaCO_3 + CO_2 + H_2O \rightleftharpoons Ca^{2+} + 2\,HCO_3^-}.$$

Denge, Plummer ve Busenberg'in (1982) sıcaklığa bağlı sabitleri ve Debye–Hückel aktiviteleriyle tam çözülür. Çözünme hızı, doygunluğa uzakta doğrusal, %90'dan sonra dördüncü derecedendir (Dreybrodt):

$$F = k_1\left(1-\frac{c}{c_{eq}}\right),\qquad F = k_n\left(1-\frac{c}{c_{eq}}\right)^4 .$$

Çatlaktan geçen debi açıklığın küpüyle artar, $Q = \dfrac{\rho g}{12\mu}\,a^3\,w\,\nabla h$. Bu yüzden bir çatlak önce çok yavaş genişler, sonra çıkışı açılınca debi birden bin kat artar (“açılma”). Dikitin denge yarıçapı $R_{eq}=\sqrt{V/(\pi\alpha\tau)}$, yüzeyin kimyasal aşınma hızı $D = q\,c_{eq}\,M/\rho$'dur.

### Doğrulama

- **Kimya:** 25 °C'deki denge sabitleri Plummer–Busenberg değerleriyle aynı. Atmosferle dengede (pCO₂ = 10⁻³·⁴⁰⁸) kalsite doymuş su pH 8,218 ve Ca 0,520 mmol/L; [aqion](https://www.aqion.de/sd/166) 8,22 ve 0,53 veriyor. CO₂ on katına çıkınca Ca 2,30 kat artıyor; 0 °C'deki su 25 °C'dekinden fazla kalsit taşıyor. İki doygun suyun karışımı doymamış (SI = −0,27).
- **Kinetik:** hücre çıkış derişiminin kapalı çözümü RK4 ile aynı. Tek çatlağın açılma süresi 60 ve 120 hücreyle %0,3 içinde; ölçek üsleri 3,18 ve 1,38, kuramsal 3 ve 4/3'e yakın. Yalnız doğrusal kinetikle açılma olmuyor.
- **Akış:** bantlı Cholesky çözücüsü 10⁻¹⁴ hassasiyetle doğru; kesitte su bilançosu 10⁻⁹ içinde kapanıyor ve hiçbir hücrede yük yüzeyin üstüne çıkmıyor. Genç platoda yüzey akışı yaklaşık 4 bin yılda %81'den sıfıra iniyor.
- **Damlataş:** 10 °C, 0,1 cm³ damla ve 30 s aralıkla denge yarıçapı 9,0 cm; [Dreybrodt ve Romanov (2008)](https://ojs.zrc-sazu.si/carsologica/article/view/145) 9 cm veriyor. Birim dönüşümü 1,169 × 10⁹ cm/yıl.
- **Aşınma:** ılıman iklimde 38 mm/bin yıl, ölçülen karst aşınma hızlarının aralığında. Testler sayfanın içinden de çalıştırılabilir.

### Basitleştirmeler

Kesit iki boyutludur ve her hücrede tek bir temsilî çatlak vardır. Akış kararlı durumdadır (depolama yok); laminer akış 3 cm açıklıkta sınırlanır. Vadoz bölgedeki doymamış akış, yatay iletkenliği azaltılmış doymuş akışla temsil edilir. Mekanik aşınma, tortu dolgusu ve mağara havalandırması yoktur. Göçme kuralı nitelikseldir: zaman ölçeği kaya dayanımından hesaplanmadı. Kaynak yalnızca su boşaltır; aşırı çekimde su tablası kuyu dibine kadar iner.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
