---
title: "Bilim Lab 11 · Depremler ve Sismik Dalgalar: Yer Nasıl Konuşur?"
date: 2026-12-16T00:55:00+03:00
summary: "1999 İzmit ve 2023 Pazarcık senaryolarında P, S ve yüzey dalgalarının yayılmasını izle, sismogramlardan S−P süresini oku ve merkez üssünü üç çemberle bul. Fay tipleri, dalga türleri, moment büyüklüğü, enerji, Gutenberg–Richter ve Omori yasaları."
tags: ["Bilim Lab", "Jeoloji", "Deprem", "Sismoloji", "Simülasyon"]
category: "Uygulama"
math: true
---

Bir fay kırıldığında yer, farklı hızlarda koşan dalgalarla konuşur. Önce hızlı P dalgası gelir, ardından daha güçlü S dalgası, en son da yıkıcı yüzey dalgaları. Bu simülasyonda bir depremin dalgalarının haritada yayılışını izleyebilir, istasyonların kayıtlarından depremin yerini kendin bulabilir, fay tiplerini ve büyüklük ölçeğinin ardındaki fiziği deneyebilirsin.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/11/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/11.jpg" alt="Şematik Güneydoğu Anadolu haritası: Doğu Anadolu Fayı, istasyonlar ve merkez üssünden yayılan mavi P, kırmızı S ve turuncu yüzey dalgası halkaları" loading="lazy"><figcaption>2023 Pazarcık senaryosu: dalgalar istasyonlara ulaşıyor</figcaption></figure>
</div>

### Neler var

- **Üç senaryo:** 1999 İzmit (Kuzey Anadolu Fayı), 2023 Pazarcık (Doğu Anadolu Fayı) ve istasyonları istediğin gibi dizebileceğin serbest bir alan. Merkez üssünü haritaya dokunarak taşı, istasyonları sürükle.
- **Dalga yayılımı:** P, S ve yüzey dalgası cepheleri gerçek zamanın 1–30 katı hızla yayılır; istasyonlar dalga gelince renk değiştirir.
- **Sismogramlar:** her istasyonun kaydı; P ve S varışları, aradaki S−P süresi. Okumalara istediğin büyüklükte rastgele hata eklenebilir.
- **Merkez üssü bulma:** her istasyonun S−P süresi bir uzaklık çemberi verir; çemberlerin kesiştiği nokta en küçük kareler yöntemiyle bulunur ve gerçek merkezden ne kadar saptığı gösterilir.
- **Yol–zaman eğrisi**, odak derinliği, P dalgası hızı ve vP/vS oranı.
- **Fay tipleri:** normal, ters ve doğrultu atımlı faylarda blokların kayması; Türkiye'den örneklerle.
- **Dalga türleri:** P, S, Rayleigh ve Love dalgalarında parçacıkların hareketi.
- **Büyüklük ve enerji:** kırık uzunluğu, genişliği ve kaymasından moment büyüklüğü, ışınan enerji ve TNT eşdeğeri; İzmit, Pazarcık, Tōhoku ve Şili depremleri hazır.
- **Gutenberg–Richter ve Omori yasaları:** sentetik katalogda büyüklük dağılımı ve büyük bir depremden sonra artçıların azalması.

### Yöntem ve doğrulama

Kabuk tek tip bir ortam olarak alındı. S−P süresinden uzaklık

$$d = \Delta t_{S-P}\,\frac{v_P v_S}{v_P - v_S}$$

ile, büyüklük $M_w = \tfrac{2}{3}(\log_{10} M_0 - 9{,}1)$, $M_0 = \mu L W D$ ile hesaplanıyor.

- **S−P kuralı:** $v_P$ = 6 km/s ve $v_S = v_P/\sqrt{3}$ için her saniye 8,2 km; USGS'nin “saniye başına yaklaşık 5 mil” kuralıyla uyumlu.
- **Merkez üssü:** kusursuz okumayla iki senaryoda da hata sıfır. 0,3 saniyelik okuma hatasıyla 150 denemede ortalama hata 2,4–2,6 km.
- **Büyüklük:** 145 km uzunluk, 20 km genişlik ve 3 m kaymayla Mw 7,54 (İzmit, gözlenen 7,4–7,6). 350 km, 18 km ve 4 m ile Mw 7,85 (Pazarcık, gözlenen 7,8).
- **Enerji:** bir birim büyüklük 31,6 kat, iki birim 1000 kat enerji. Hiroşima bombasının enerjisi (15 kiloton TNT) Mw 6,0'a karşılık geliyor.
- **Gutenberg–Richter:** 5000 olaylık sentetik katalogda b = 0,8 / 1,0 / 1,2 için Aki yöntemi 0,81 / 1,03 / 1,19 buluyor.
- **Omori:** sayısal ve analitik artçı integralleri aynı (5,193).

Merkez üssü konumları ve büyüklükler USGS ile Wikipedia'dan. Ölçekleme bağıntıları Wells ve Coppersmith (1994), artçı modeli Reasenberg ve Jones (1989). Kaynakların tamamı simülasyonun “Yöntem” bölümünde.

### Basitleştirmeler

Harita şematik: fay hatları yaklaşık izler, istasyonlar şehir konumlarına konmuş varsayımsal sismometreler. Gerçek kabuk katmanlıdır ve dalgalar kırılıp yansır. Büyük bir deprem tek bir noktadan değil, yüzlerce kilometrelik bir fay boyunca saniyeler süren bir kırılmadan doğar. Sismogramlar ve artçı sayıları öğretici modellerdir. Simülasyon deprem tahmini ya da tehlike değerlendirmesi için kullanılamaz.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
