---
title: "Bilim Lab 38 · Tsunami: Fayın Üstünden Kasabanın Sokaklarına"
date: 2026-12-21T02:10:00+03:00
summary: "Büyük bir dalma-batma depreminin kabarttığı okyanusu bir kesitte kıyıya kadar izle: açık denizde jet uçağı hızı, sahanlıkta yavaşlama, önce çekilen deniz ve karaya tırmanan su. Sonra bir okyanus havzasında dalganın karşı kıyıya kaç saatte ulaştığını gör."
tags: ["Bilim Lab", "Jeoloji", "Deprem", "Simülasyon"]
category: "Uygulama"
math: true
---

Büyük bir deprem deniz tabanını birkaç metre yükseltince üstündeki okyanusun bütünü de onunla birlikte kalkar. Açık denizde bu kabarma bir metre kadardır ve gemiler onu fark etmez, ama yolcu uçağına yakın bir hızla ilerler. Kıyıya yaklaşınca yavaşlar, sıkışır ve yükselir. Simülasyonda iki görünüm var: hendekten kasabaya uzanan 400 km'lik bir kesit ve 2400 × 1600 km'lik kurgusal bir okyanus havzası.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/38/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/38.jpg" alt="Kurgusal bir okyanus havzasının haritası: solda bir kıyı ve ona paralel hendek, hendek boyunca kırmızı çizgiyle gösterilmiş 614 km'lik kırılma; açık okyanusta doğuya ilerleyen kırmızı bir dalga cephesi, arkasında kırmızı ve mavi dalga desenleri, ortada bir ada ve karşıda geniş sahanlıklı bir kıyı" loading="lazy"><figcaption>Mw 9 depreminden 1 saat 29 dakika sonra: öndeki kabarma okyanus ortası sırtını geçti, karşı kıyıya bir saatten biraz fazla yolu kaldı. Arkada ada ve deniz dağlarının saçtığı dalgalar görünüyor</figcaption></figure>
</div>

### Neler var

- **Kesit:** hendek, fay, 400 km'lik okyanus tabanı, kıta yamacı, sahanlık ve plaj; deniz yüzeyi büyütülmüş olarak, altında da kıyının çevresi gerçek ölçekte, evleriyle birlikte.
- **Ayarlar:** deprem büyüklüğü (Mw 7–9,3), okyanus derinliği, sahanlığın genişliği, kıyının eğimi.
- **Okumalar:** açık denizdeki hız, kıyıya varış zamanı ve denizin önce çekilip çekilmediği, tırmanma yüksekliği, su baskını mesafesi, fayın kayması.
- **Okyanus haritası:** hendek boyunca kayan bir kırılma, adalar, deniz dağları, okyanus ortası sırtı ve karşı kıyı; beş istasyon, saatlik varış çizgileri, en büyük dalga yüksekliği haritası; kırılmanın yeri değiştirilebilir.
- **Dokuz hazır** ve grafikler: kıyı ölçeri ile açık deniz şamandırası, profil boyunca en büyük dalga ile Green yasası, derinliğe göre hız; istasyonlarda deniz seviyesi, varış zamanı ve uzaklık, kıyı boyunca en büyük dalga.
- Tarayıcıda çalışan testler, CSV ve görüntü indirme.

### Model

Deprem büyüklüğünden sismik moment, ölçekleme bağıntılarıyla da fayın uzunluğu, genişliği ve kayması bulunur; tabanın yükselmesi deniz yüzeyine aynen aktarılır. Kesitte doğrusal olmayan sığ su denklemleri çözülür:

$$\frac{\partial h}{\partial t} + \frac{\partial (hu)}{\partial x} = 0,\qquad \frac{\partial (hu)}{\partial t} + \frac{\partial}{\partial x}\Big(hu^2 + \tfrac12 g h^2\Big) = -g h\frac{\partial b}{\partial x} - \text{sürtünme}$$

Sonlu hacim şeması (ikinci mertebe, HLL akısı, Audusse'nin hidrostatik yeniden kurması) durgun suyu tam olarak durgun tutar ve kuru hücreleri ıslatıp kurutabilir; böylece su karaya çıkıp geri çekilebilir. Dalga boyu derinlikten çok büyük olduğu için hız yalnızca derinliğe bağlıdır ve sığlaşan suda yükseklik Green yasasına göre artar:

$$c = \sqrt{g h},\qquad A \propto h^{-1/4}$$

Haritada aynı denklemlerin doğrusal biçimi 10 km'lik bir ızgarada çözülür.

### Doğrulama

- **Hız:** 4000 m derinlikte ölçülen hız 198,0 m/s (saatte 713 km); √(gh) = 198,1 m/s.
- **Durgun su ve kütle:** plajlı profilde durgun su 600 s boyunca 10⁻¹³ m/s düzeyinde kıpırdıyor; karaya çıkıp geri çekilen dalgada kütle 10⁻¹⁵ hassasiyetle korunuyor.
- **Baraj yıkılması (Ritter 1892):** derinlikler 4,447 ve 1,094 m; tam çözüm 4,444 ve 1,090 m.
- **Green yasası:** derinlik 4000 m'den 2000, 1000, 500 ve 250 m'ye inerken genlik 1,20, 1,41, 1,66 ve 1,92 katına çıkıyor; yasa 1,19, 1,41, 1,68 ve 2,00 diyor.
- **Tırmanma (Synolakis 1987):** 1:19,85 eğimli plajda tek dalganın tırmanması R/d = 0,0906; deneylere dayanan formül 0,0949.
- **İki boyutlu yayılma:** cephe hızı 200 m/s; tepe genliği 11,03 ve 7,91 cm, Hankel dönüşümüyle bulunan tam çözüm 11,23 ve 8,08 cm.

### Basitleştirmeler

Kesit bir boyutludur: fayın kesite dik yönde sonsuz uzun olduğu varsayılır ve koy, vadi gibi kıyı biçimleri yoktur. Fayın kayması ve tabanın hareketi ölçekleme bağıntılarından gelen kaba tahminlerdir. Sığ su denklemleri kısa dalgaların yavaş gitmesini içermez. Kesitteki hücreler 200 m genişliğindedir; 1 m'den küçük tırmanmalar ayırt edilemez. Harita kurgusaldır, doğrusal modeldir ve karaya tırmanmayı değil kıyıya yakın denizdeki yüksekliği gösterir; Dünya'nın eğriliği ve Coriolis etkisi yoktur.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
