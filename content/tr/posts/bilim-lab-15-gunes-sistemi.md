---
title: "Bilim Lab 15 · Güneş Sistemi'nin Oluşumu: Gaz Bitmeden Kim Dev Olur?"
date: 2026-12-17T01:00:00+03:00
summary: "Genç Güneş'in gaz ve toz diskinde gezegen embriyoları büyür. Kar çizgisi, yalıtım kütlesi ve çekirdek birikimi; zamanı 100 milyon yıla sar, gaz devlerinin nerede ve neden doğduğunu gör. Ida ve Lin (2004) modeli, gerçek gezegenlerle karşılaştırma."
tags: ["Bilim Lab", "Astronomi", "Gezegen oluşumu", "Simülasyon"]
category: "Uygulama"
math: true
---

4,567 milyar yıl önce genç Güneş'in çevresinde gaz ve tozdan yassı bir disk vardı. Toz taneleri birleşip kilometrelik gezegenciklere, onlar da Ay–Mars büyüklüğünde embriyolara dönüştü. Kar çizgisinin ötesinde buz da katı malzemeye katıldığı için çekirdekler daha hızlı büyüdü. Gaz dağılmadan önce yaklaşık 10 Dünya kütlesine ulaşan çekirdekler çevresindeki gazı hızla toplayıp Jüpiter gibi devlere dönüştü. Bu simülasyonda diskin özelliklerini değiştirip bu yarışı kendin izleyebilirsin.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/15/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/15.jpg" alt="Eğik açıdan görülen mor gaz diski, ortada Güneş, kesikli kar çizgisi, turuncu kayalık embriyolar, mavi buzlu embriyolar ve 2,8 AU'da büyüyen bir gaz devi; sağda zaman, kalan gaz ve disk ayarları" loading="lazy"><figcaption>Varsayılan disk, 5 milyon yıl: gazın %19'u kaldı, 2,8 AU'daki çekirdek 258 Dünya kütlesine ulaştı</figcaption></figure>
</div>

### Neler var

- **Disk görünümü:** eğik açıdan, logaritmik uzaklık ekseniyle 0,35–40 AU. Kayalık embriyolar turuncu, buzlu olanlar mavi, gaz devleri hale ile. Gaz zamanla incelir.
- **Zaman:** 1000 yıldan 100 milyon yıla logaritmik kaydırıcı ya da oynatma.
- **Ayarlar:** disk gaz kütlesi, toz miktarı (metal bolluğu), gazın dağılma süresi ve yıldızın parlaklığı (kar çizgisini taşır). Altı hazır disk: varsayılan, hafif, ağır, kısa ömürlü, metalce fakir, uzun ömürlü.
- **Grafikler:** kütle–uzaklık (gerçek gezegenlerle birlikte), disk yoğunluk ve sıcaklık profilleri, embriyoların büyüme eğrileri.
- **Kütleçekimsel odaklanma:** gezegenciklerin embriyoya çarpma olasılığını artıran etki, 2B yörünge hesabıyla gösteriliyor.
- **Gerçek zaman çizelgesi:** CAI'ler, Jüpiter çekirdeği, disk gazının dağılması, Ay'ı oluşturan çarpışma.
- CSV ve görüntü indirme.

### Model

Disk ve büyüme Ida ve Lin (2004) denklemleriyle hesaplanıyor (r AU cinsinden):

$$\Sigma_d = 10\,f_d\,\eta\,r^{-3/2}\ \mathrm{g\,cm^{-2}},\qquad \Sigma_g = 2400\,f_g\,r^{-3/2}\,e^{-t/\tau}$$

Kar çizgisinin (2,7 √L AU) ötesinde η = 4,2, içinde 1. Bir embriyo besleme bölgesini tükettiğinde yalıtım kütlesine ulaşır:

$$M_\mathrm{iso} \approx 0{,}16\left(\frac{\Sigma_1}{10}\right)^{3/2} a^{3/4}\ M_\oplus$$

Çekirdek bu kütleye kadar $\tau_\mathrm{acc} \propto a^{2{,}7} M^{1/3}$ zaman ölçeğiyle büyüyor. Kritik kütleyi geçince gaz toplamaya başlıyor; gaz alımı ısıl sınır, diskte kalan gaz ve gazın dağılması ile sınırlı.

### Doğrulama

- **Kar çizgisi:** T = 170 K uzaklığı 2,713 AU (model 2,70).
- **Disk gaz kütlesi:** sayısal integral ile analitik değer aynı, 0,0195 Güneş kütlesi.
- **Yalıtım kütlesi:** 1 AU'da 0,096, 5,2 AU'da 2,86 Dünya kütlesi (makaledeki 0,097 ve 2,89 ile uyumlu).
- **Odaklanma:** 2B yörünge hesabı analitik çarpanla %0,003 içinde örtüşüyor (2,9776 / 2,9777).
- **Varsayılan disk:** 2,8 ve 4,4 AU'da 258 ve 161 Dünya kütlesinde iki dev; 2 AU içinde en büyüğü 0,76 Dünya kütlesi olan 21 embriyo. Hafif diskte (f = 1) dev oluşmuyor, en büyük çekirdek 10,8 Dünya kütlesi.
- **Kepler:** 5,2 AU'da yörünge dönemi 11,86 yıl.

### Basitleştirmeler

Gezegen göçü, çakıl birikimi (pebble accretion) ve dev çarpışmalar yok; embriyolar yerinde büyüyor. Bu yüzden Satürn, Uranüs ve Neptün kendi yerlerinde oluşamıyor; gerçek Güneş Sistemi'nde dış gezegenlerin göç ettiği düşünülüyor (Nice modeli). Gaz alım sınırı ve dev yakınındaki embriyoların gaz alamaması bu sayfanın kendi sadeleştirmeleri. Sonuçlar nicel tahmin değil, mekanizmaları göstermeye yönelik.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
