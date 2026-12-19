---
title: "Bilim Lab 22 · Graf Teorisi: Dört Soru, Biri Patlıyor"
date: 2026-12-19T14:00:00+03:00
summary: "Grafı kendin çiz ya da labirente duvar boya; BFS, Dijkstra, A*, Prim, Kruskal, Euler (Hierholzer) ve Hamilton algoritmalarını adım adım izle. Königsberg köprüleri, Petersen grafı, dodekahedron ve 17 il arası Türkiye karayolu ağı."
tags: ["Bilim Lab", "Matematik", "Graf teorisi", "Simülasyon"]
category: "Uygulama"
math: true
---

Noktalar ve onları birleştiren çizgiler: graf. Aynı resim üzerinde dört soru sorulabilir: iki şehir arasındaki en kısa yol hangisi, bütün şehirleri en az yolla nasıl bağlarız, her köprüden bir kez geçebilir miyiz, her şehre bir kez uğrayıp dönebilir miyiz? İlk üçünün hızlı algoritmaları var; dördüncüsü düğüm sayısı arttıkça patlıyor. Bu simülasyonda grafı kendin kurabilir, algoritmaların grafa nasıl yayıldığını adım adım izleyebilirsin.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/22/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/22.jpg" alt="Enlem–boylam ızgarası üzerinde 17 il ve aralarındaki 31 karayolu, kilometre etiketleriyle; İzmir'den Erzurum'a turuncu en kısa yol Afyonkarahisar, Ankara ve Sivas'tan geçiyor, A*'ın açtığı iller mor, sınırdaki iller mavi halkalı; sağda yol uzunluğu 1.464 km ve 11 genişletilen düğüm" loading="lazy"><figcaption>Türkiye karayolları, A* (kuş uçuşu sezgiseli): İzmir → Erzurum 1.464 km, 17 ilin 11'i açıldı; Dijkstra aynı yol için 17'sini açıyor</figcaption></figure>
</div>

### Neler var

- **Düzenlenebilir graf:** boş yere tıklayıp düğüm ekle, bir düğümden ötekine sürükleyip kenar çiz, ağırlıkları yan panelden değiştir, düğümleri taşı ya da sil.
- **Izgara modu:** fareyle duvar ve çamur (girmesi 5 kat pahalı) boya; sonuç anında güncellenir.
- **Algoritmalar:** BFS, Dijkstra, A* (Manhattan, Öklid ya da kuş uçuşu; ağırlık w ayarlanabilir), açgözlü arama, Prim, Kruskal (birleşim–bul), Euler yolu ve devresi (derece paritesi, Hierholzer), Hamilton yolu ve döngüsü (geri izleme). Hepsi hız ayarıyla adım adım oynatılır.
- **Hazır senaryolar:** 17 il arası Türkiye karayolları, Königsberg 1736 ve bugün, Nikolaus'un evi, Petersen grafı, dodekahedron (Hamilton'ın İkosian oyunu), rastgele graf, rastgele Kruskal labirenti, duvar arkasındaki hedef, çamurlu arazi, boş ızgara.
- **Grafikler:** arama yarışı (her algoritmanın açtığı düğüm ve bulduğu yol), sınırın büyüklüğü, Prim ve Kruskal'ın toplam ağırlık eğrileri, Hierholzer yığını, geri izlemenin testere dişi ve Hamilton aramasının üstel patlaması.
- **Königsberg haritası:** nehir, iki ada ve yedi köprü; köprülere tıklayarak yürüyüşü kendin dene, bugünkü beş köprüyle karşılaştır.
- CSV ve görüntü indirme.

### Yöntem

Dijkstra sınırdaki en küçük geçici uzaklıklı düğümü kesinleştirir ve komşularını günceller; ikili yığınla süre $O((|V|+|E|)\log|V|)$:

$$d(v) \leftarrow \min\big(d(v),\ d(u) + w(u,v)\big)$$

A* aynı sıralamaya hedefe kalan uzaklığın tahminini ekler. Tahmin gerçek uzaklığı aşmıyorsa ($h \le h^*$) bulunan yol yine en kısadır:

$$f(v) = g(v) + w\,h(v)$$

Haritada tahmin kuş uçuşu uzaklıktır. Prim ve Kruskal kesit özelliğine dayanır. Euler yolu için tek dereceli düğüm sayısı 0 ya da 2 olmalıdır, çünkü derecelerin toplamı $\sum_v \deg v = 2|E|$. Hamilton döngüsü için böyle bir koşul yoktur; problem NP-tamdır ve sayfadaki geri izleme budamasızdır.

### Doğrulama

- **Dijkstra ve Floyd–Warshall:** 40 rastgele grafta 36.000 düğüm çiftinin hepsinde aynı uzaklık.
- **A*:** 197 çiftte Dijkstra ile aynı yol uzunluğu, ortalama 8,0'a karşı 28,2 düğüm açarak. Izgarada Manhattan sezgiseliyle 142 aramada aynı maliyet; açılan hücre ortalaması Dijkstra 353, Öklid 173, Manhattan 119.
- **Ağırlıklı A* (w = 2):** labirentlerde yol en çok %22 uzun (sınır %100).
- **Kapsayan ağaç:** 100 rastgele grafta Prim ve Kruskal aynı toplam ağırlık; K₆'da kaba kuvvetle aynı en hafif ağaç; kapsayan ağaç sayısı 1.296 = 6⁴ (Cayley), Petersen grafında 2.000 (Kirchhoff).
- **Euler:** Königsberg'in dereceleri 5, 3, 3, 3; bugünkü beş köprüde tek dereceliler yalnızca iki ada. Hierholzer 50 rastgele çift dereceli grafta her kenarı tam bir kez kullanıyor.
- **Hamilton:** Petersen grafında döngü yok (274 çağrıda bütün olasılıklar denendi), yol var; dodekahedronda 30 farklı döngü; K₆ ve K₈'de 60 ve 2.520 döngü, (n−1)!/2 ile aynı.
- **Türkiye:** grafta Ankara → Diyarbakır en kısa yolu Kayseri ve Malatya üzerinden 898 km; doğrudan karayolu uzaklığı 900 km (KGM'nin 03.03.2026 cetvelinde 898). Bütün kenarlarda karayolu kuş uçuşundan uzun (en küçük oran 1,071), yani sezgisel kabul edilebilir.

### Basitleştirmeler

Türkiye grafında yalnızca 17 il ve 31 ana yol var; gerçek en kısa rota başka illerden geçebilir. Uzaklıklar, KGM verisi olduğunu belirten ikincil bir kaynaktan (malatyam.com) alındı ve sekiz çift KGM cetveli alıntısıyla 2 km içinde karşılaştırıldı; KGM'nin kendi sayfasına erişilemedi. İl koordinatları yaklaşık. Izgarada yalnızca dört yönlü hareket var. Hamilton araması 500.000 çağrıda kesiliyor.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
