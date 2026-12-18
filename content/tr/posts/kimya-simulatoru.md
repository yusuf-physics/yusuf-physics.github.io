---
title: "Kimya Simülatörü: Karışımlar, Gazlar ve Riskler"
date: 2026-12-08T19:00:00+03:00
summary: "Çamaşır suyundan sülfürik aside 95 gündelik ve laboratuvar kimyasalının ayrıntılı kartları ve her maddeyi her maddeyle, istediğiniz oranda karıştırabilen bir tepkime simülatörü. pH, ısı, açığa çıkan gaz, çökelti ve oda havasındaki risk hesaplanır."
tags: ["Kimya", "Uygulama", "Simülasyon", "Güvenlik"]
category: "Uygulama"
simulasyon: true
---

Evde ve laboratuvarda karşılaşılan kimyasalların neyden oluştuğunu, ne kadar tehlikeli olduğunu ve birbirleriyle karıştırılınca ne olduğunu merak edenler için hazırladığım bir simülatör. Çamaşır suyu, tuz ruhu, sirke, amonyak, hidrojen peroksit, sülfürik asit, kostik, kireç çözücü, alkoller, çözücüler, metaller ve tuzlar dahil **95 madde** var. Herhangi iki ya da daha fazla madde (en çok 8) istenen miktar ve oranda karıştırılabilir.

<div class="app-actions">
<a class="pdf-card" href="/kimya/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2.2h12.4a1.5 1.5 0 0 0 1.3-2.2L14 9V3"/><path d="M7 15h10"/></svg></span>
  <span class="pdf-text"><strong>Simülatörü aç</strong><small>Tarayıcıda çalışır · "Uygulamayı kur" ile bilgisayara kurulur</small></span>
</a>
<a class="pdf-card" href="/kimya/Kimya-Simulatoru.zip" download>
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg></span>
  <span class="pdf-text"><strong>Bilgisayar için indir (ZIP)</strong><small>Windows, macOS, Linux · 140 KB · internetsiz çalışır</small></span>
</a>
</div>

<div class="app-shots">
  <figure><img src="/kimya/ekran/1-laboratuvar.jpg" alt="Laboratuvar: çamaşır suyu, amonyak ve universal indikatör karışımı; kloramin gazı uyarısı" loading="lazy"><figcaption>Laboratuvar</figcaption></figure>
  <figure><img src="/kimya/ekran/2-matris.jpg" alt="95×95 uyumluluk matrisi" loading="lazy"><figcaption>Uyumluluk matrisi</figcaption></figure>
  <figure><img src="/kimya/ekran/3-madde.jpg" alt="Hidrojen peroksit madde kartı: GHS piktogramları, NFPA elması, bileşim" loading="lazy"><figcaption>Madde kartı</figcaption></figure>
</div>

> **Uyarı:** Bu bir eğitim modelidir. Sonuçlar yaklaşık hesaplardır ve gerçek karışımlar çok daha tehlikeli olabilir. Evde kimyasal karıştırmayın. Zehirlenmede **114** (Ulusal Zehir Danışma Merkezi), acil durumda **112**.

### Neler var

- **Laboratuvar:** Maddeleri adıyla, formülüyle ya da ticari adıyla (ör. "tuz ruhu", "perhidrol", "kostik") arayıp ekleyin. Her madde için form (derişim) ve miktar seçilir: sıvılar mL, katılar g, gazlar L. Oran düğmeleri (1:1, 1:4, 10:1…) ve kaydırıcılarla karışım oranı değiştirilir. Sonuç anında hesaplanır:
  - Hareketli bir beherde sıvının rengi, karışmayan katmanlar, çökelti, kabarcıklar, renkli dumanlar, köpük, kaynama ve alev.
  - **pH**, **sıcaklık** ve **ısı** (kJ); açığa çıkan gazların miktarı ve seçtiğiniz oda hacmindeki derişimi (ppm), maruziyet sınırlarıyla (TWA, STEL, IDLH, LEL) karşılaştırmalı.
  - Tepkime adımları ve denklemleri, çökeltiler, son çözeltinin iyon bileşimi, ısı dengesi.
  - Birleşik korunma önlemleri ve ilk yardım bilgisi; 0–4 ölçeğinde genel risk, karışımın getirdiği ek risk ve maddelerin kendi riski.
- **Maddeler:** Her madde için açıklama, kimyasal bileşim ve element yüzdeleri, görünüm, kullanım alanları, zararları, korunma, ilk yardım, depolama, karıştırılmaması gerekenler, GHS piktogramları, NFPA 704 elması, H kodları ve mesleki maruziyet sınırları. Kartın altında o maddenin en tehlikeli eşleşmeleri listelenir.
- **Uyumluluk matrisi:** 95 maddenin birbiriyle oluşturduğu 4465 ikili karışımın tamamı önceden hesaplanmıştır. Isı haritasında bir hücreye tıklayınca o karışım laboratuvarda açılır; yüksek riskli çiftler tablo olarak da listelenir.
- **Oran tarayıcı:** İki maddeyi %0'dan %100'e kadar her oranda karıştırıp pH, sıcaklık, gaz ve risk eğrilerini çizer; en tehlikeli oranı gösterir.
- **Titrasyon:** Asit-baz titrasyon eğrisi, eşdeğerlik noktaları ve uygun indikatör (metil oranj, bromtimol mavisi, fenolftalein).
- **Hazır deneyler:** Evde kazara yapılan tehlikeli karışımlar (çamaşır suyu + kireç çözücü, çamaşır suyu + amonyak…), okul deneyleri (altın yağmuru, fil diş macunu, kırmızı lahana indikatörü…) ve endüstriyel örnekler.
- **Güvenlik rehberi:** "Asla karıştırmayın" listesi, GHS ve NFPA açıklamaları, pH ölçeği, gaz sınır değerleri tablosu.

### Model nasıl çalışıyor?

Karışım güçlü iyonlara ve yirmiden fazla asit-baz çiftine ayrılır; pH yük denkliği sayısal olarak çözülerek bulunur. Seyrelme ve çözünme ısıları, nötürleşme ve redoks tepkime entalpileri toplanarak sıcaklık değişimi hesaplanır. Hipoklorit + asit → klor, hipoklorit + amonyak → kloraminler, metal + asit → hidrojen, karbonat + asit → karbondioksit, siyanür/sülfür + asit → HCN/H₂S, nitrik asit + metal → NO₂ gibi onlarca tepkime stokiyometrik olarak işlenir. Gazın ne kadarının çözeltiden kaçacağı Henry yasasıyla, çökelme ise kırktan fazla çözünürlük çarpımıyla (Ksp) hesaplanır. Aktivite katsayıları 1 kabul edilir, sıcaklık 25 °C'den başlar ve kap yalıtılmış sayılır; bu yüzden sonuçlar yön ve büyüklük olarak doğru, ayrıntıda yaklaşıktır.

### Bilgisayara kurulum

- **Uygulama olarak:** Simülatörü Chrome ya da Edge ile açın; sağ üstteki **Uygulamayı kur** düğmesine ya da adres çubuğundaki yükle simgesine tıklayın. Ayrı bir pencerede açılır ve internetsiz de çalışır.
- **ZIP ile:** İndirdiğiniz dosyayı açın ve Windows'ta `Baslat (Windows).bat`, macOS'ta `baslat.command` dosyasına çift tıklayın. Kurulum ya da internet gerekmez.

Kaynak kodu [GitHub'da](https://github.com/yusuf-physics/yusuf-physics.github.io/tree/main/static/kimya) duruyor.
