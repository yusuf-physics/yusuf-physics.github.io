---
title: "Bilim Lab 27 · Elektrokimya: Pil Neden Gerilim Verir, Elektroliz Neden Fazlasını İster?"
date: 2026-12-19T14:50:00+03:00
summary: "İki yarı hücreden pil kur, telden akan elektronları ve tuz köprüsündeki iyonları izle; Nernst denklemiyle gerilimin nasıl düştüğünü gör. Suyu hidrojen ve oksijene ayır, bakır kapla, tuzlu sudan klor elde et; gerçek pilleri karşılaştır, kurban anotla çeliği paslanmaktan koru."
tags: ["Bilim Lab", "Kimya", "Elektrokimya", "Simülasyon"]
category: "Uygulama"
math: true
---

Çinko elektronlarını bakırdan daha kolay verir. İkisini ayrı çözeltilere koyup bir telle bağlarsan elektronlar telden akar: bu bir pildir. Gerilim, iki metalin elektron verme isteğindeki farkı ölçer ve pil boşaldıkça azalır. Dışarıdan daha büyük bir gerilim uygularsan tepkimeyi geriye de sürebilirsin: suyu ayrıştırır, bir parçayı bakırla kaplarsın. Bu simülasyonda pil kurup boşaltabilir, elektroliz yapabilir, gerçek pilleri karşılaştırabilir ve korozyonu inceleyebilirsin.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/27/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/27.jpg" alt="Daniell hücresi: solda açık renkli çinko sülfat çözeltisinde çinko elektrot, sağda mavi bakır sülfat çözeltisinde kalınlaşmış bakır elektrot; aralarında iyonların göç ettiği tuz köprüsü, üstte elektronların aktığı tel, 100 ohm yük ve 0,9689 V gösteren ölçer; sağda gerilim, akım, ΔG, denge sabiti ve elektrot kütle değişimleri" loading="lazy"><figcaption>Daniell hücresi 100 Ω yükle 11 gün boşaldı: [Cu²⁺] 1 M'dan 0,52 M'a indi, çinko 3,14 g kaybetti, bakır 3,05 g kazandı; uç gerilimi 0,969 V</figcaption></figure>
</div>

### Neler var

- **Galvanik hücre:** 18 yarı hücreden (Li'den Au'ya, H₂, O₂ ve Cl₂ dahil) ikisini seç, derişimleri ve sıcaklığı ayarla. Elektronlar telde, K⁺ ve NO₃⁻ iyonları tuz köprüsünde akar; anot incelir, katot kalınlaşır, bakır çözeltisinin rengi açılır. Yük ve iç direnç ayarlanabilir, devre açılıp yalnız voltmetre bırakılabilir.
- **Canlı ölçüm:** uç gerilimi ve akım; E°, Nernst gerilimi, ΔG = −nFE, denge sabiti K, geçen yük, kütle değişimleri, güç ve kayıplar.
- **Hazır senaryolar:** Daniell, derişim hücresi, gümüş–çinko, H₂ | O₂ yakıt hücresi, dengeye giden kalay | kurşun hücresi, açık devre.
- **Elektroliz:** suyun ayrışması (Hofmann tüplerinde 2 : 1 gaz), beş farklı katot metali, bakır kaplama ve sınır akımı, tuzlu sudan klor ve sodyum hidroksit (Cl₂ ile O₂'nin yarışı). Polarizasyon eğrisi, Faraday yasasıyla ürünler ve hücre geriliminin bileşenleri.
- **Piller:** Daniell, alkalin, kurşun–asit, NiMH, Li-iyon (NMC), LiFePO₄ ve lityum düğme pil için deşarj eğrileri, C-oranının etkisi, Wh/kg ve Wh/L karşılaştırması.
- **Standart potansiyeller merdiveni** ve tıklanabilir tablo; **korozyon** bölümünde Evans diyagramı, çinko kurban anot ve tehlikeli bakır eşleşmesi.
- CSV ve görüntü indirme.

### Model

Her yarı hücrenin potansiyeli Nernst denklemiyle, hücrenin ürettiği en büyük iş Gibbs enerjisiyle bulunuyor:

$$E = E^\circ - \frac{RT}{nF}\ln Q,\qquad \Delta G^\circ = -nFE^\circ,\qquad \ln K = \frac{nFE^\circ}{RT}$$

Yük bağlıyken akım, uç gerilimi yük direncine eşit olacak biçimde çözülüyor: Nernst gerilimi, iç direnç, Butler–Volmer aktivasyon aşırı gerilimi ve yüzeydeki derişim düşüşü birlikte hesaba katılıyor. Geçen yük, derişimleri ve elektrot kütlelerini Faraday yasasıyla değiştiriyor:

$$m = \frac{Q\,M}{zF}$$

Elektrolizde her elektrotta olası tepkimelerin Tafel akımları uygulanan akıma eşitleniyor; böylece hücre gerilimi ($V = E_\text{ters} + \eta_a + |\eta_k| + IR$) ve her ürünün akım verimi çıkıyor.

### Doğrulama

- **Daniell hücresi:** E° = 0,3419 + 0,7618 = 1,1037 V (CRC tablosu). Gibbs oluşum enerjilerinden bağımsız hesap 1,0996 V veriyor.
- **Nernst eğimi:** 25 °C'de on katlık derişim başına 59,16 mV (n = 1) ve 29,58 mV (n = 2); 50 °C'de 64,12 mV.
- **Denge:** Zn + Cu²⁺ için K = 1,5×10³⁷ (E° = 1,10 V). Sonuna kadar boşaltılan kalay | kurşun hücresinde [Sn²⁺]/[Pb²⁺] = 2,4100, beklenen K ile aynı.
- **Derişim hücresi:** 0,01 M ‖ 1 M bakırda 59,16 mV; derişimler eşitken 0. Boşalınca iki kap da 0,5050 M'da buluşuyor.
- **Yük korunumu:** 72 saatlik Daniell boşalmasında ∫I dt, çinko kaybı, bakır kazancı ve Cu²⁺ azalması aynı yükü veriyor (13 048,0 C); açık devre gerilimi analitik Nernst değerine 6 basamak eşit; adım küçültmek sonucu değiştirmiyor.
- **Faraday:** 1 A, 1 saatte 1,1855 g bakır; 0,4564 L H₂ ve 0,2282 L O₂ (25 °C, 1 atm), oran 2,000. Suyun ayrışma gerilimi CODATA verilerinden 1,2289 V, ısı-nötr gerilimi 1,4812 V.
- **Kurşun–asit:** E° = 1,6913 + 0,3588 = 2,0501 V. Teorik anot kapasiteleri Zn 820, Al 2980, Mg 2205 Ah/kg.

### Basitleştirmeler

Çözeltiler ideal kabul edildi (etkinlik katsayısı 1); derişik çözeltilerde gerçek potansiyeller biraz farklıdır. Galvanik hücrede E°'nin sıcaklıkla değişimi ihmal edildi. Alkali metaller ve magnezyum suyla tepkimeye girdiğinden bu yarı hücreler gerçekte sulu çözeltide kurulamaz; sayfa bunu uyarıyla belirtiyor. Aşırı gerilim parametreleri, difüzyon katsayıları, iç dirençler, korozyon kinetiği ve pil deşarj eğrilerinin biçimi temsili değerlerdir; pil gerilimleri ve Wh/kg aralıkları derleme kaynaklardan alındı.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
