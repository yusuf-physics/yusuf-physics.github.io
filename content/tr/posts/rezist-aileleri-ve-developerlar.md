---
title: "Rezist Aileleri ve Developerlar: Yeni Başlayanlar İçin Kılavuz"
date: 2026-11-30
summary: "Litografide kullanılan rezist ailelerinin kimyasal yapıları, aralarındaki farklar ve developerların çalışma mantığı; örnek hesaplarla, temiz odaya yeni başlayanlar için."
tags: ["Fizik", "Litografi", "Mikrofabrikasyon"]
category: "Eğitim notu"
pdf: "/Rezist-Aileleri-ve-Developerlar.pdf"
pdfPages: 26
math: true
---

Bu not, litografiye yeni başlayan biri için yazıldı. Temiz odada en sık duyulan sorulara yanıt veriyor: *Hangi rezisti kullanmalıyım, ışık gelince rezistin içinde ne oluyor, neden bu developer?* Her rezist ailesi aynı düzende ele alınıyor: kimyasal yapı, ışık ya da elektron gelince gerçekleşen tepkime, hangi developerla açıldığı, artıları ve eksileri.

### İçerik

- **Temel kavramlar:** Pozitif ve negatif rezist, bir rezist şişesinin içindekiler ve her aileyi tanımak için sorulacak dört soru.
- **Altı temel formül:** Doz, kontrast, Beer–Lambert soğurması, kalınlık ile dönüş hızı ilişkisi, duran dalgalar ve asit difüzyon uzunluğu; her biri sayısal bir örnekle.
- **Rezist aileleri:** DNQ/novolak, görüntü ters çevirme (AZ 5214E), kimyasal olarak güçlendirilmiş rezistler (CAR), SU-8 ve AZ nLOF, PMMA, ZEP/CSAR, HSQ, metal-oksit rezistler ve PMGI/LOR.
- **Farklar:** Rezistleri dört mekanizmaya (engelleyicinin bozulması, katalitik asit, zincir kopması, çapraz bağlanma) göre gruplayan tablolar, performans karşılaştırması ve "hangi rezisti seçmeliyim?" rehberi.
- **Developerlar:** TMAH'ın kimyası, metal iyonlu developerlar, organik developerlar ve MIBK:IPA karışımının mantığı, durulama, kurutma ve desen çökmesi, rezist–developer eşleşme tablosu.
- **Pratik:** Sık yapılan hatalar, güvenlik notları, cevaplı kısa bir test ve Türkçe–İngilizce mini sözlük.

### Notta yer alan birkaç örnek

Optik pozlamada doz, ışık şiddeti ile sürenin çarpımıdır: $D = I \times t$. Örneğin 12 mW/cm² ile 10 s pozlama 120 mJ/cm² verir.

Bir rezistin doz farklarını ne kadar keskin ayırt ettiği kontrastla ölçülür:

$$\gamma = \frac{1}{\log_{10}\left(D_{100}/D_0\right)}$$

Endüstri standardı developer olan ağırlıkça %2,38'lik TMAH çözeltisinin neden 0,26 N olduğu da adım adım hesaplanıyor: litrede 23,8 g TMAH, molar kütle 91,15 g/mol, yani yaklaşık 0,26 mol/L.

*Not: Metindeki doz, süre ve sıcaklık değerleri tipik başlangıç değerleridir; kullanılan ürünün veri sayfası ve bir doz testiyle doğrulanmalıdır.*
