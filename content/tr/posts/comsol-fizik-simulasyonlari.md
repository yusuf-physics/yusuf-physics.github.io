---
title: "COMSOL ile Fizik Simülasyonları"
date: 2026-11-28
summary: "Sönümlü sarkaçtan fotonik kristale, kolaydan zora 17 adım adım COMSOL laboratuvarı ve kapasitör–rezonatör çalışmalarının literatür derlemesi."
tags: ["Fizik", "COMSOL", "Simülasyon", "Sonlu Elemanlar"]
category: "Çalışma kitabı"
pdf: "/COMSOL_Fizik_Simulasyonlari.pdf"
pdfPages: 142
math: true
---

Teorik fizikte denklemleri kâğıt üzerinde çözmek bir şey, onları **görmek** başka bir şey. Bu çalışma kitabını, COMSOL Multiphysics® ile temel fizik problemlerini kurup parametrelerini değiştirerek sezgi kazanmak için hazırladım: sönüm katsayısını iki katına çıkarınca zarfın nasıl daraldığını, kapasitör plakalarının kenarında alan çizgilerinin nasıl taştığını ya da bir fotonik kristalde bant aralığının nereden çıktığını ekranda izlemek.

### Yapı

1. **Temeller:** COMSOL masaüstü, her modelde tekrarlanan iş akışı (parametreler → geometri → malzeme → fizik → mesh → çalışma → sonuç) ve arka plandaki sonlu eleman yönteminin özeti: zayıf form, zaman adımlama, özdeğer çözücüleri ve yakınsama çalışması.
2. **17 adım adım laboratuvar:** Her biri fizik, analitik beklenti, tıklama tıklama kurulum, bağımsız olarak hesaplanmış referans grafik, kontrol listesi ve genişletme alıştırmalarıyla.
3. **Literatür derlemesi:** COMSOL'un araştırmada nasıl kullanıldığı — MEMS sensörler ve süperiletken kübitlerde kapasitans hesabı; mikrodalga ve aksiyon kaviteleri, MEMS ve kuvars rezonatörler, optik mikrorezonatörler, fotonik kristaller ve akustik metamalzemeler.

### Laboratuvarlar

- **Mekanik:** sönümlü ve zorlanmış osilatör, viskoz/Coulomb/karesel sürtünmeli büyük açılı sarkaç, zorlanmış sarkaçta kaos (Poincaré kesiti, bifurkasyon, Lyapunov üsteli), bağlaşık sarkaçlar.
- **Elektrik ve ısı:** RLC devresi, paralel plaka kapasitör ve kenar alanları, kapasitans matrisi, çubukta ısı iletimi.
- **Titreşim ve dalgalar:** konsol kiriş, Multibody fiziksel sarkaç, davul zarı, Helmholtz rezonatörü, mikrodalga kavite ve Q faktörü.
- **İleri:** Schrödinger denklemi (kuyular, tünelleme, dalga paketleri), fotonik kristal bant yapısı, elektrostatik MEMS eyleyicide pull-in.

> **Yöntem notu:** Kitapçıktaki "beklenen sonuç" grafikleri COMSOL çıktısı değildir; aynı fiziği bağımsız olarak (SciPy ile ODE integrasyonu, analitik seriler, sonlu farklar, düzlem dalga açılımı) hesapladım. Böylece COMSOL sonuçları iki ayrı yöntemle karşılaştırılarak doğrulanabilir.

Ekler: hızlı başvuru kartı, arayüz değişken adları, hata giderme rehberi, Türkçe–İngilizce terim sözlüğü, MATLAB/Python ile betikleme ve 12 haftalık çalışma planı.
