---
title: "Bilim Lab 44 · Enzim Kinetiği: Moleküller Buluşur, Bağlanır, Dönüşür"
date: 2026-12-24T00:50:00+03:00
summary: "Enzim, substrat, ürün ve inhibitör moleküllerini tek tek izleyen bir laboratuvar: Michaelis–Menten doygunluğu, rekabetçi, yarışmasız, karışık ve geri dönüşsüz inhibisyon, sıcaklık ve pH, Km ve Vmax uydurma yöntemlerinin karşılaştırması, IC50 ve hemoglobinin kooperatif bağlanması. Tam kütle etkisi modeli ve gerçek enzim verileriyle sınandı."
tags: ["Bilim Lab", "Biyoloji", "Kimya", "Biyokimya", "Simülasyon"]
category: "Uygulama"
math: true
---

Vücudundaki hemen her kimyasal tepkimeyi bir enzim hızlandırır. Karbonik anhidraz saniyede bir milyon CO₂ molekülünü suyla birleştirir; asetilkolinesteraz sinir sinyalini milisaniyede bitirir. Ama bütün enzimler aynı basit kurala uyar: substrat çoğaldıkça hız artar, sonra doyar, çünkü enzim sayısı sınırlıdır. Bu laboratuvarda bir damla çözeltideki enzimleri ve substratları tek tek izleyebilir, inhibitör ekleyip sıcaklığı ve pH'ı değiştirebilir, sonra aynı yasayı ilaçlar, deney tasarımı ve kandaki hemoglobin üzerinden sınayabilirsin.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/44/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/44.jpg" alt="Yukarıdan bakılan bir tepkime kabında yeşil ve mor enzim diskleri, sarı substrat noktaları, mavi ürünler ve kırmızı kare inhibitörler; yan panelde ürün oluşma hızı, meşgul enzim payı ve kontroller" loading="lazy"><figcaption>Asetilkolinesteraz ve rekabetçi inhibitör, [I] = 3 Ki: kırmızı enzimler inhibitör tutuyor, mor olanlar substrat</figcaption></figure>
</div>

### Neler var

- **Tepkime kabı:** enzimler, substrat, ürün ve inhibitör tek tek molekül olarak. Bağlanma, dönüşmeden ayrılma, ürüne çevirme ve inhibitör bağlanması Gillespie algoritmasıyla rastgele zamanlarda olur; saat gerçek ölçekte (mikrosaniyeden saate) ilerler. Kaba tıklayarak substrat ya da inhibitör damlatılır, enzim eklenir. Bir enzim seçilip incelenebilir, sabitlenebilir (immobilize enzim), kopyalanabilir ya da silinebilir. Dönüşüm sayısı ve enzim izi katmanları, olay günlüğü, geri alma, “tek olay” adımı.
- **Kontroller:** 15 enzimlik katalog, enzim sayısı, başlangıç substratı, inhibitör türü (rekabetçi, yarışmasız, karışık α ile, geri dönüşsüz), inhibitör derişimi, sıcaklık ve pH.
- **12 hazır senaryo:** klasik, doygunluk, seyreltik, üç inhibisyon türü, sinir gazı benzeri geri dönüşsüz inhibitör, yanlış pH'taki pepsin, yüksek ateş, 72 °C'de Taq polimeraz, karbonik anhidrazın hız rekoru ve tek bir enzim molekülü.
- **Grafikler:** molekül sayıları zamanla (yanında aynı tepkimelerin ortalama ODE çözümü), kabın anlık hızı Michaelis–Menten eğrisi üzerinde, Lineweaver–Burk çizimi.
- **Araçlar:** sanal hız ölçümü ve dört uydurma yöntemi (doğrusal olmayan, Lineweaver–Burk, Eadie–Hofstee, Hanes–Woolf) ile 1000 tekrarlık Monte Carlo karşılaştırması; inhibisyon karşılaştırıcısı (v–[S], Lineweaver–Burk, Dixon; görünür Km ve Vmax, IC50 ve Cheng–Prusoff); sıcaklık ve pH tarayıcısı; hemoglobin ve miyoglobinin oksijen bağlama eğrileri (egzersiz, cenin hemoglobini, 4000 m, karbon monoksit); integre Michaelis–Menten ile dönüşüm hesap makinesi.
- **Başvuru:** kaynaklı enzim kataloğu, inhibisyon türleri tablosu, ilaç ve zehirlerin hangi türden olduğu, doğrusallaştırmalar, birimler, 1833'ten 2018'e tarihçe ve sık yapılan yanlışlar. 9 bölümlük teori, 8 “Kendin dene” sorusu, paylaşım kodu, CSV ve görüntü indirme.

### Model

Kaptaki tepkimeler

$$E + S \underset{k_{-1}}{\overset{k_1}{\rightleftharpoons}} ES \xrightarrow{k_{cat}} E + P$$

ve inhibitörlü hâlleri (EI, ESI ve geri dönüşsüz EX). Kararlı durumda hız

$$v = \frac{V_{max}[S]}{\alpha_E K_m + \alpha_{ES}[S]},\qquad K_m = \frac{k_{-1}+k_{cat}}{k_1},\quad \alpha_E = 1+\frac{[I]}{K_i},\quad \alpha_{ES} = 1+\frac{[I]}{\alpha K_i}.$$

Kabın hacmi, Km derişimi 60 moleküle karşılık gelecek biçimde seçilir. Sıcaklık etkisi Arrhenius yasası ile iki durumlu (katlanmış–çözülmüş) bir denge modelinin çarpımı, pH etkisi iki iyonlaşan grubun çan eğrisidir. Substratın tükenişi integre denklemin Lambert W çözümüyle, kooperatif bağlanma Hill denklemiyle hesaplanır.

### Doğrulama

- **Kararlı durum yaklaşımı:** tam kütle etkisi denklemlerinin RK4 çözümünde hız, Michaelis–Menten formülüyle 10⁻⁶ hassasiyetle aynı; toplam enzim ve madde 10⁻¹³ düzeyinde korunuyor.
- **İntegre denklem:** Lambert W çözümü ile sayısal ilerleme eğrisi %90 dönüşümde 10⁻⁶ içinde uyumlu; düşük derişimde yarılanma süresi Km ln2 / Vmax.
- **Tek tek moleküller:** 40 Gillespie koşusunun ortalaması ODE çözümüyle %3 içinde.
- **İnhibisyon:** tam modelden ölçülen görünür Km ve Vmax, rekabetçi, yarışmasız ve karışık türlerde formülle %0,2 içinde. Sayısal IC50, Cheng–Prusoff bağıntısıyla 10⁻⁶ içinde.
- **Gerçek veriler:** karbonik anhidraz, asetilkolinesteraz, fumaraz ve katalaz için kcat/Km, Stryer'in tablosuyla %10 içinde. Hemoglobin (P₅₀ = 26,8 mmHg, n = 2,7) 100 mmHg'de %97,2, 40 mmHg'de %74,7 doymuş.
- **Uydurma:** gürültüsüz veride dört yöntem de Km ve Vmax'ı 10⁻¹⁴ hassasiyetle buluyor; sabit gürültüde Lineweaver–Burk'ün Km saçılımı doğrusal olmayan uydurmanın birkaç katı. Testler sayfanın içinden de çalıştırılabilir.

### Basitleştirmeler

Çözelti iyi karışmış kabul edilir; moleküllerin konumları yalnızca görseldir. Km sıcaklık ve pH ile değişmez, yalnız kcat değişir; ürün inhibisyonu, geri tepkime ve substrat inhibisyonu yoktur. Katalogda ✓ ile işaretlenmemiş enzimlerin kcat değerleri ve bütün erime sıcaklıkları temsilîdir. Enzimlerin bağlanma hız sabiti, Km ve kcat değişmeden kalacak ve difüzyon sınırını aşmayacak biçimde seçilmiştir.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
