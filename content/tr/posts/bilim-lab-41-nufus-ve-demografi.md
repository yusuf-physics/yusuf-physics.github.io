---
title: "Bilim Lab 41 · Nüfus ve Demografi: Piramitler, Kuşaklar ve Geleceğin Nüfusu"
date: 2026-12-22T01:10:00+03:00
summary: "Birleşmiş Milletler verisiyle 17 ülkenin ve dünyanın nüfus piramidini aç, doğurganlığı, yaşam süresini ve göçü değiştirip yılları ileri sar; piramide insan ekle, savaş, salgın ya da bebek patlaması yerleştir. Yanında yaşam tablosu, kararlı nüfus, yerine koyma göçü ve dünya nüfusunun tarihi araçları."
tags: ["Bilim Lab", "Coğrafya", "Nüfus", "Simülasyon"]
category: "Uygulama"
math: true
---

Bir ülkenin nüfus piramidi, yaşadıklarının yana yatırılmış bir kaydıdır. Bebek patlamaları şişkinlik, savaşlar ve kıtlıklar oyuk olarak kalır ve bu izler yıllar boyunca piramidin içinde yukarı tırmanır. Bu laboratuvarda Birleşmiş Milletler'in Dünya Nüfus Beklentileri 2024 verisiyle Türkiye'nin, 16 ülkenin ve dünyanın piramidini açıyor, geleceğe doğru yıl yıl ilerletiyorsun. Doğurganlığı, yaşam süresini ve göçü kendin ayarlayabilir ya da BM'nin orta senaryosunu izleyebilirsin.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/41/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/41.jpg" alt="Türkiye'nin 2054 yılı için tahmin edilen nüfus piramidi; çubuklar doğum kuşaklarına göre renklendirilmiş, üzerinde BM piramidi kesikli ve 2024 piramidi düz çizgiyle çizili; yanda nüfus 91 milyon, medyan yaş 46,4, 65 yaş üstü yüzde 24,3" loading="lazy"><figcaption>Türkiye 2054, BM orta senaryosu: 2024'ün geniş Z ve Alfa kuşakları yukarı tırmandı, taban daraldı ve piramit arı kovanına döndü</figcaption></figure>
</div>

### Neler var

- **Nüfus piramidi laboratuvarı:** 17 ülke ve dünya; 1950'den 2024'e kadar istediğin bir başlangıç yılı; yılları oynatma, ileri sarma ve zaman çizelgesinde gezinme. Doğurganlık, yaşam süresi, kadın–erkek yaşam süresi farkı, ortalama doğurma yaşı, net göç ve göçün yaş yapısı (genç yetişkin, aile, işçi, sığınmacı, emekli), doğumda cinsiyet oranı.
- **Sandbox:** fırçayla piramide insan ekle ya da çıkar; savaş, salgın, bebek patlaması, tek çocuk politikası, kıtlık ve göç dalgası olaylarını zaman çizelgesine yerleştir; geri al.
- **Kuşak izleme:** bir çubuğa tıklayarak o yıl doğanları seç; yaşlarını, sayılarını, başlangıca göre değişimi ve kalan yaşam beklentilerini gör.
- **Katmanlar:** BM piramidi, başlangıç piramidi, kuşak renkleri (Sessiz, Bebek patlaması, X, Y, Z, Alfa, Beta), bağımlılık bantları, kadın/erkek fazlası, yüzde görünümü ve başka bir ülkeyle karşılaştırma.
- **14 hazır senaryo:** Türkiye bugünden ve 1950'den, Japonya, Nijer, Güney Kore'de 0,72 doğurganlık, Çin'de tek çocuk olmasaydı, Nijerya'da nüfus momentumu, ABD bebek patlaması, Rusya'da savaşın izleri, BAE işçi göçü, göçsüz Almanya, Hindistan'ın fırsat penceresi ve daha fazlası.
- **Grafikler ve göstergeler:** toplam nüfus (BM ile karşılaştırmalı), doğum ve ölüm hızları, bağımlılık oranları, medyan yaş, demografik dönüşüm aşaması, olay günlüğünde zirve, doğal artışın eksiye dönmesi gibi dönüm noktaları.
- **Araçlar:** 1950–2100 doğurganlık–yaşam süresi baloncuk grafiği; iki yaşam tablosunu karşılaştırma; Lotka kararlı nüfusu ve nüfus momentumu; yerine koyma göçü hesabı; 12 bin yıllık dünya nüfusu ve üstel–lojistik model uydurma.
- **Başvuru:** sıralanabilir ülke tablosu, Türkiye'nin 1927–2024 nüfus sayımları, formül kartı, sık yapılan yanlışlar, Graunt'tan BM'ye tarihçe. Teori, 8 "Kendin dene" sorusu, paylaşım kodu, CSV ve görüntü indirme.

### Model

Nüfus tek yaşlarda (0–99 ve 100+) ve iki cinsiyet halinde yıllık adımlarla ilerletilir (kohort-bileşen yöntemi). Her yıl herkes bir yaş büyür ve yaşam tablosundan gelen hayatta kalma oranıyla çarpılır, doğumlar 15–49 yaş kadınlara yaşa özel doğurganlık uygulanarak bulunur, göç bir yaş profiline göre dağıtılır:

$$P_{x+1}(t+1) = P_x(t)\,\frac{L_{x+1}}{L_x},\qquad B(t) = \sum_{x=15}^{49} f(x)\,\frac{K_x(t) + K_x(t+1)}{2}$$

Ölüm oranları Brass logit sistemiyle kurulur: $\operatorname{logit}(1-l(x)) = \alpha + \beta\,\operatorname{logit}(1-l_s(x))$. Standart tablo bir Siler ölüm hızı modelidir; α istenen yaşam süresini verecek biçimde bulunur, β her ülke için 2024 ölüm sayısını BM ile aynı yapacak biçimde ayarlanmıştır. Kararlı nüfus aracı Lotka denklemini, $\sum e^{-rx} f_{kız}(x) L(x) = 1$, Newton yöntemiyle çözer.

### Doğrulama

- **BM projeksiyonu:** BM'nin orta senaryo girdileriyle Türkiye'nin 2050 nüfusu 91,59 milyon (BM 91,25; fark %0,4), Japonya'nınki 105,43 milyon (BM 105,12).
- **Geçmiş:** Türkiye'nin 1990 piramidinden başlayıp 2020'ye gelindiğinde 86,63 milyon (BM tahmini 86,09).
- **Dengeleme denklemi:** her yıl P(t+1) − P(t) = doğum − ölüm + göç tam olarak sağlanıyor.
- **Lotka kararlı nüfusu:** 400 yıllık projeksiyonun büyüme hızı ve 0–14 payı (%1,0799 ve %27,59) Lotka denkleminin çözümüyle aynı.
- **Nüfus momentumu:** doğurganlığı bir anda yerine koyma düzeyine inen kararlı bir nüfus 1,503 katına çıkıyor; Keyfitz formülü 1,503.
- **Yaşam tablosu:** istenen e₀ (45 ve 85 yıl) dört basamak tutuyor; doğurganlık takvimi TFR'yi ve ortalama doğurma yaşını tam veriyor; e₀ = 80'de yerine koyma doğurganlığı 2,112.

### Basitleştirmeler

BM projeksiyonu yaşa ve cinsiyete özel ayrıntılı tablolarla yapılır; burada ölüm, doğurganlık ve göç birkaç parametreli eğrilerle temsil edilir. Fark 2050'ye kadar küçüktür ama yüzyılın sonuna doğru büyür (Türkiye için 2100'de yaklaşık %5). Göçün yaş dağılımı bilinmediğinden göçmenlerin çoğunun genç yetişkin olduğu varsayılır; BAE için gençlerin gelip orta yaşta ayrıldığı bir dönüşümlü göç akışı eklenmiştir. Savaş, salgın ve kıtlık basit çarpanlarla temsil edilir. BM, Türkiye'deki sığınmacıları da saydığı için 2024 nüfusunu TÜİK'ten yaklaşık 2 milyon fazla verir.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
