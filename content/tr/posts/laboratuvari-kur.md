---
title: "Laboratuvarı Kur: Cihaz ve Elektronik Oyunu"
date: 2026-12-27T15:30:00+03:00
summary: "Seyreltmeli buzdolabı, VNA, VSM, XRD ve AFM’yi 3 boyutlu olarak parça parça kur, ölçüm yap, hataların sonucunu gör. Sonra tek transistörden çalışan 8 bitlik bir bilgisayara ve telefona ilerle."
tags: ["Deneysel Fizik", "Elektronik", "Kriyojenik", "Uygulama"]
category: "Uygulama"
simulasyon: true
---

Fizik laboratuvarındaki cihazların içinde ne var, parçalar neden o sırayla takılır, biri eksik ya da gevşek kalırsa ölçüm nasıl bozulur? Bu oyunda cihazı kendin kurar, vidasını sıkar ve ölçümü başlatırsın. Elektronik tarafında aynı yol tek bir LED’den bilgisayara kadar gider.

<div class="app-actions">
<a class="pdf-card" href="/cihaz-lab/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M8 15h8"/></svg></span>
  <span class="pdf-text"><strong>Oyunu aç</strong><small>Tarayıcıda çalışır · Telefon ve bilgisayar</small></span>
</a>
</div>
<div class="app-shots">
  <figure><img src="/onceki/ekran/cihaz-lab.jpg" alt="Seyreltmeli buzdolabının 3 boyutlu kesiti ve soğuma eğrisi" loading="lazy"><figcaption>Cihaz atölyesi: seyreltmeli buzdolabı</figcaption></figure>
  <figure><img src="/onceki/ekran/cihaz-lab-devre.jpg" alt="Mantık kapılarıyla kurulmuş tam toplayıcı ve doğruluk tablosu" loading="lazy"><figcaption>Devre tezgahı: tam toplayıcı</figcaption></figure>
  <figure><img src="/onceki/ekran/cihaz-lab-kart.jpg" alt="8 bitlik bilgisayarın modülleri ve çalışan program" loading="lazy"><figcaption>Sistem kartı: 8 bitlik bilgisayar</figcaption></figure>
</div>
### Neler var

- **Cihaz atölyesi:** Beş cihaz ve parçaları. Her parçanın görevi, takılışı, tipik değerleri ve eksikliğinde ne olduğu yazar. Rehberli kontrol listesini izle ya da serbest modda sırayı boz, parçaların yerini değiştir.
- **Serbest tezgah:** 32 laboratuvar parçasını birbirine bağla. Hall ölçümü, manyeto-iyonik kapılama, FMR, MOKE, kübit okuması ve mikrodalga–optik transdüksiyon gibi kurulumları oyun tanır.
- **Devre tezgahı:** 31 bileşen, gerçek zamanlı devre çözümü. LED yanar, kondansatör patlar, kısa devre uyarır. Transistörden kapıya, toplayıcıya, belleğe ve sayaca on bir proje.
- **Sistem kartı:** 8 bitlik bilgisayar, telefon, hava istasyonu, hoparlör ve kübit denetim kartı. Bilgisayarda kendi programını yazıp çalıştırabilirsin.

Benzetimler sadeleştirilmiştir: eğilimler ve büyüklük mertebeleri gerçekçidir, ayrıntılar idealdir. 3B çizim [three.js](https://threejs.org) (MIT lisansı) ile yapılır.

Bu uygulama yapay zekâ (Claude) yardımıyla hazırlanmıştır. Benzer simülasyonların sürekli büyüyen dizisi: [Bilim Lab](/posts/bilim-lab/).
