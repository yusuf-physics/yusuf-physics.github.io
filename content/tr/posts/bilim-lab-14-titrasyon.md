---
title: "Bilim Lab 14 · Asit–Baz Titrasyonu: Tek Damla pH'ı Nasıl Zıplatır?"
date: 2026-12-17T00:55:00+03:00
summary: "Büretten damla damla baz ya da asit ekle; pH eğrisi canlı çizilsin, erlenin rengi indikatörle değişsin. Dokuz analit, altı indikatör, titrasyon hatası, tür dağılımı, tampon kapasitesi ve kanın bikarbonat tamponu."
tags: ["Bilim Lab", "Kimya", "Asit–baz", "Simülasyon"]
category: "Uygulama"
math: true
---

Bir asidin üzerine büretten damla damla baz eklenir. pH uzun süre neredeyse hiç değişmez; sonra tek bir damla onu birkaç birim zıplatır ve indikatör rengini değiştirir. O damla, çözeltide ne kadar asit olduğunu söyler. Bu simülasyonda titrasyonu kendin yapabilir, indikatör seçip hatasını ölçebilir ve tamponların pH'ı nasıl koruduğunu görebilirsin.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/14/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/14.jpg" alt="Solda büret ve pembe renge dönmüş erlen, sağda asetik asidin NaOH ile titrasyon eğrisi; eşdeğerlik çizgisi, pKa noktası ve fenolftaleinin renk değişim aralığı" loading="lazy"><figcaption>Asetik asit + NaOH, fenolftalein: renk 25,02 mL'de değişti, hata %0,07</figcaption></figure>
</div>

### Neler var

- **Titrasyon düzeneği:** musluğu aç, damla damla ya da mililitre mililitre ekle. Erlenin rengi indikatörün gerçek renkleriyle değişir; istersen renk değişince musluk kendiliğinden kapanır ve titrasyon hatası hesaplanır.
- **Dokuz analit:** HCl, asetik, formik, hidroflorik, fosforik ve sitrik asit (NaOH ile); NaOH, amonyak ve sodyum karbonat (HCl ile). Derişimler ve hacim ayarlanabilir.
- **Altı indikatör:** fenolftalein, metil oranj, metil kırmızısı, bromkrezol yeşili, bromtimol mavisi, timol mavisi.
- **Grafikler:** türlerin log derişim diyagramı, dpH/dV (eşdeğerlik tepeleri) ve tampon kapasitesi.
- **Tampon bölümü:** asetat, fosfat ve amonyum tamponlarına güçlü asit ya da baz ekleyip saf suyla karşılaştırma. Bikarbonat ve CO₂ basıncından kan pH'ı; asidoz ve alkaloz.
- **İndikatör seçim tablosu:** her analit için eşdeğerlik pH'ı, sıçramanın genişliği ve uygun indikatörler otomatik hesaplanır.

### Yöntem ve doğrulama

Her eklemede yaklaşık formül yerine kesin yük denkliği çözülüyor; seyrelme hesaba katılıyor:

$$[\mathrm{H^+}] - \frac{K_w}{[\mathrm{H^+}]} + [\mathrm{Na^+}] - [\mathrm{Cl^-}] + C\sum_i \alpha_i z_i = 0$$

- **Güçlü asit:** 0,1 M HCl'nin pH'ı 1,000; eşdeğerlikte 6,997 (pKw/2); 25 mL fazla bazda 12,518 (beklenen 12,518).
- **Zayıf asit:** 0,1 M asetik asit pH 2,881; yarı eşdeğerlikte pH − pKa = 0,0005; eşdeğerlikte 8,725.
- **Dönüm noktası:** eğimin en büyük olduğu yer 24,995 mL (eşdeğerlik 25,000 mL).
- **Fosforik asit:** dönüm noktaları 25,0 ve 50,0 mL'de; ikinci yarı eşdeğerlikte pH 7,200 (pKa₂). Üçüncü proton belirgin bir sıçrama vermiyor.
- **Zayıf baz:** amonyağın HCl ile eşdeğerlik pH'ı 5,275.
- **Tampon:** 0,1 M tampon kapasitesi pH = pKa'da 0,0576 mol/L (2,303 C / 4). 0,01 M HCl, 0,2 M asetat tamponunun pH'ını 0,087 düşürüyor; saf suyunkini 5,00.
- **Kan:** HCO₃⁻ 24 mM ve PCO₂ 40 mmHg için pH 7,401.

### Basitleştirmeler

Çözelti ideal kabul edildi (aktivite katsayıları 1); derişik çözeltilerde gerçek pH biraz farklıdır. Sıcaklık 25 °C, pKa'ların sıcaklıkla değişimi yok. Karbonatta CO₂'nin havaya kaçışı ve indikatörün kendi asitliği ihmal edildi. İndikatör renkleri temsili, geçiş aralıkları ders kitabı tablolarından; kaynaklar arasında ±0,2 fark olabilir.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
