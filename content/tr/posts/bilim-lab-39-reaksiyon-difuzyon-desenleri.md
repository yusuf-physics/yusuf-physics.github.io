---
title: "Bilim Lab 39 · Reaksiyon-Difüzyon: Kimyanın Çizdiği Benekler, Şeritler ve Spiraller"
date: 2026-12-21T02:35:00+03:00
summary: "İki maddenin tepkimeye girip yayılmasıyla düzgün bir karışımdan kendiliğinden doğan desenler: bölünen benekler, labirentler, Turing'in benek ve şeritleri ile Belousov–Zhabotinsky tepkimesinin dönen spiralleri."
tags: ["Bilim Lab", "Kimya", "Desenler", "Simülasyon"]
category: "Uygulama"
math: true
---

Difüzyon farkları siler: bir damla mürekkep suya yayılır ve su düzgün bir renk alır. Alan Turing 1952'de bunun tersinin de olabileceğini gösterdi: tepkimeye giren iki madde farklı hızlarla yayılırsa düzgün bir karışım kendiliğinden beneklere ya da şeritlere ayrılabilir. Simülasyonda üç görünüm var: Gray–Scott modelinin şaşırtıcı desen çeşitliliği, Turing'in etkinleştirici–engelleyici desenleri ve Belousov–Zhabotinsky tepkimesinin dalgaları.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/39/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/39.jpg" alt="Koyu zemin üzerinde düzenli aralıklarla dizilmiş yüzden fazla açık yeşil benek; yanda adım sayısı 32 072, benek sayısı 105, katalizörün kapladığı alan yüzde 20,5 ve F ile k ayarları" loading="lazy"><figcaption>Gray–Scott modelinde F = 0,0367, k = 0,0649: üç küçük tohum bölüne bölüne 105 beneğe ulaştı ve kabı doldurdu</figcaption></figure>
</div>

### Neler var

- **Gray–Scott desenleri:** bölünen benekler, labirent, mercan, solucanlar, delikler, spiral dalgalar ve kaos; tıklanabilir F–k haritasında eyer–düğüm ve Hopf eğrileri; benek sayısı, katalizörün kapladığı alan, orta çizgi boyunca derişimler.
- **Turing desenleri:** Schnakenberg modeliyle benekler, eşiğe yakın şeritler, eşiğin altında söndürülen bozulmalar ve iri benekler; doğrusal kararlılıktan büyüme hızı eğrisi, oluşan desenin tayfı ve ölçülen dalga boyu.
- **Kimyasal dalgalar (BZ):** kopuk bir dalgadan doğan spiral, spiral çifti, hedef dalgaları ve iki kalp pilinin çarpışan dalgaları; bir noktadaki salınım, faz düzlemi, dönem ve cephe hızı.
- Fırçayla kaba madde ekleyip silme ya da dalgayı koparma, hız ayarı.
- Tarayıcıda çalışan testler, CSV ve görüntü indirme.

### Model

Gray–Scott modelinde U besini, V ise kendi üretimini hızlandıran katalizördür (U + 2V → 3V):

$$\frac{\partial u}{\partial t} = D_u\nabla^2 u - uv^2 + F(1-u),\qquad \frac{\partial v}{\partial t} = D_v\nabla^2 v + uv^2 - (F+k)v$$

Turing görünümünde Schnakenberg modeli kullanılır; engelleyici v, etkinleştirici u'dan d kat hızlı yayılır:

$$\frac{\partial u}{\partial t} = \nabla^2 u + a - u + u^2 v,\qquad \frac{\partial v}{\partial t} = d\,\nabla^2 v + b - u^2 v$$

Küçük bir $e^{\sigma t}\cos kx$ bozulmasının büyüme hızı σ(k) doğrusal kararlılıktan bulunur; a = 0,1, b = 0,9 için desen d > 8,57 olunca oluşur. BZ dalgaları Barkley'nin uyarılabilir ortam modeliyle çözülür:

$$\frac{\partial u}{\partial t} = \nabla^2 u + \frac{1}{\varepsilon}\,u(1-u)\Big(u - \frac{v+b}{a}\Big),\qquad \frac{\partial v}{\partial t} = u - v$$

### Doğrulama

- **Difüzyon:** noktasal kaynağın varyansı 200,00 (2Dt = 200), toplam madde tam korunuyor.
- **Fisher–KPP cephesi (1937):** ölçülen hız 1,940; Bramson düzeltmeli kuram 1,948.
- **Uyarılma cephesi:** ölçülen hız 4,197; kuram √(2D/ε)(½ − b/a) = 4,200.
- **Turing kararsızlığı:** 3, 6 ve 9 dalgalı bozulmaların büyüme hızı 0,071, 0,237 ve −0,044; doğrusal kararlılık 0,069, 0,237 ve −0,047.
- **Desenin dalga boyu:** 11,64; en hızlı büyüyen dalga boyu 12,92, kararsız aralık 7,6–23,1. Olgun desenler doğrusal kuramdan yaklaşık %15 kısa çıkıyor.
- **Gray–Scott karışık kap:** varılan durum ve eyer–düğüm sınırı kapalı formüllerle aynı (0,2821, 0,3191 ve k = 0,0600).

### Basitleştirmeler

Modeller gerçek tepkimelerin ayrıntılı mekanizmaları değil, davranışlarını yakalayan iki değişkenli basit modellerdir; BZ tepkimesinin gerçek mekanizmasında onlarca adım vardır. Ortam iki boyutlu ve düzgündür, sıcaklık değişmez ve akış yoktur. Birimler boyutsuzdur. Açık Euler yöntemi kullanılır; zaman adımı kararlılık sınırının altındadır, ama sivri desenlerde ızgara küçük farklar yaratabilir.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
