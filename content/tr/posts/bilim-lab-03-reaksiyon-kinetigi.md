---
title: "Bilim Lab 03 · Reaksiyon Kinetiği ve Kimyasal Denge: Hangi Çarpışma Tepkimeye Dönüşür?"
date: 2026-12-13T09:00:00+03:00
summary: "Yüzlerce molekülün çarpıştığı iki boyutlu bir gaz. Yalnızca aktivasyon enerjisini aşan çarpışmalar tepkimeye dönüşüyor. Sıcaklık, enerji tepesi, katalizör ve Le Chatelier ilkesi molekül molekül izleniyor; Haber–Bosch ve N₂O₄ dengeleri gerçek termodinamik verilerle hesaplanıyor."
tags: ["Bilim Lab", "Kimya", "Kinetik", "Termodinamik", "Simülasyon"]
category: "Uygulama"
math: true
---

> **Güncelleme (24 Aralık 2026):** Simülasyon genişletildi. Dört yeni araç eklendi: on mekanizmalı bir mekanizma laboratuvarı (ardışık, paralel, ön denge, zincir, otokataliz, Lotka ve Brüsselatör salınımları), gizli tepkimenin derecesini bulma oyunlu hız yasası dedektifi, belirsizlik bantlı Arrhenius ve Eyring uydurması, yedi sanayi tepkimesi için genel denge hesaplayıcı. Başvuru tabloları, tarihçe, güvenlik notları, genişletilmiş teori ve dört yeni “Kendin dene” sorusu da var. Doğrulama testleri 19’dan 36’ya çıktı.

Bir tepkimenin hızı, moleküllerin ne sıklıkla ve ne kadar sert çarpıştığına bağlıdır. Bu simülasyonda bir kutudaki yüzlerce molekül gerçekten çarpışıyor. Merkezlerini birleştiren doğrultuda en az $E_a$ kadar enerji getiren A–B çarpışmaları C + D'ye dönüşüyor.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/03/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/03.jpg" alt="Mekanizma laboratuvarı: Brüsselatör salınımında X ve Y derişimlerinin zamanla salınması, altında faz düzleminde kapalı bir döngü; yanda mekanizma seçimi ve hız sabiti kaydırıcıları" loading="lazy"><figcaption>Sürüm 2, mekanizma laboratuvarı: Brüsselatör sınır çevrimine oturmuş bir kimyasal saat</figcaption></figure>
</div>

### Neler var

- **Moleküler dinamik:** Sert diskler tam esnek çarpışır. Tepkime anları halkalarla gösterilir.
- **Ayarlar:** sıcaklık, aktivasyon enerjisi, tepkime entalpisi, molekül sayısı, katalizör ve ısı banyosu. Isı banyosu kapalıyken ekzotermik tepkime gazı gerçekten ısıtır.
- **Le Chatelier:** Dengeye A ve B ya da C ve D ekleyebilir, ürünleri çıkarabilirsin. Tepkime oranı Q ile denge sabiti K canlı karşılaştırılır.
- **Grafikler:** molekül sayıları (üzerinde çarpışma kuramının öngörüsüyle), Maxwell–Boltzmann enerji dağılımı ve enerji profili.
- **Gerçek tepkimeler:** NIST-JANAF verileriyle Haber–Bosch amonyak dengesi ve N₂O₄ ⇌ 2NO₂ şırıngası. Şırıngada basınç artınca renk önce koyulaşır, sonra açılır.
- **Mekanizma laboratuvarı (yeni):** birinci ve ikinci derece, ardışık, paralel, tersinir, ön denge, otokataliz, H₂ + Br₂ zinciri, Lotka ve Brüsselatör. Her hız sabiti kaydırıcıyla değişir; uyarlamalı RK45 ile çözülür. Logaritmik eksen, hız–derişim grafiğinden derece, salınımlarda faz düzlemi, ara ürünün tepesi, ön denge ile kararlı durum karşılaştırması, zincir uzunluğu ve Hopf sınırı.
- **Hız yasası dedektifi (yeni):** gürültülü ölçümler [A], ln[A] ve 1/[A] çizimlerinde R² ile karşılaştırılır. “Gizli tepkime” kipinde derecesi bilinmeyen bir tepkimeyi tahmin edersin.
- **Arrhenius ve Eyring (yeni):** sıcaklık aralığı, nokta gürültüsü ve dört örnek tepkimeyle ölçüm seti; Ea, ln A, ΔH‡ ve ΔS‡ %95 belirsizlikle, 25 °C’ye uzatma bandı ve 10 derecelik hız artışı. Dar bir sıcaklık aralığının Ea’yı neden belirleyemediğini gösterir.
- **Denge hesaplayıcı (yeni):** amonyak, kontakt yöntemi, su–gaz kayması, metanol, buhar reformlama, termal NOx ve N₂O₄. Sıcaklık, basınç, besleme oranı ve inert gazla dönüşüm, mol kesirleri, ΔG° ve K = 1 sıcaklığı; dört basınçta dönüşüm–sıcaklık eğrileri.
- **Başvuru (yeni):** hız yasaları özeti, sanayi dengeleri tablosu, 1850’den 1999’a tarihçe, sık yapılan yanlışlar ve güvenlik notları. Teori; mekanizmalar, zincir tepkimeleri, Lindemann, geçiş durumu kuramı, salınan tepkimeler ve ΔG = ΔG° + RT ln Q ile genişledi. 10 “Kendin dene” sorusu.

### Yöntem ve doğrulama

İki boyutlu çarpışma kuramı $k = 2d\,\langle v_{bağıl}\rangle\,\chi\,e^{-E_a/RT}$ ifadesini verir. Simülasyonda ölçülen değerler buna göre denetlendi:

- hız sabitleri, 4 sıcaklıkta kuramın %96–98'i;
- Arrhenius grafiğinin eğiminden 9,98 kJ/mol (gerçek değer 10);
- denge sabiti üç durumda $e^{-\Delta H/RT}$ ile %2 içinde;
- katalizörle hız artışı 3,31 kat (beklenen 3,33);
- enerji korunumu 10⁻¹⁵;
- Haber amonyak verimi, 100 atm'e kadar Larson ve Dodge (1923) ölçümleriyle %6–10 içinde.

Sürüm 2 testleri:

- RK45 tümlevcisi birinci ve ikinci derece için analitik çözümlerle 10⁻¹¹ içinde; ardışık tepkimede B’nin tepesi formülle aynı (5,49 s, 0,5774); H₂ + Br₂ zincirinde atom korunumu 10⁻¹⁴, kararlı durum hız yasası tam mekanizmayla %0,02 içinde;
- Brüsselatör, Hopf sınırının altında sönüyor, üstünde salınıyor;
- gürültüsüz veride Arrhenius uydurması Ea’yı tam, Eyring uydurması ΔH‡ = Ea − RT bağıntısını 0,03 kJ/mol içinde veriyor;
- 298 K’de ΔG°, tablodaki oluşum serbest enerjilerinden bulunan değerlerle 0,1 kJ/mol içinde (SO₃: −141,75 ile −141,86; su–gaz kayması: −28,62 ile −28,60);
- genel denge çözücüsü Haber ve N₂O₄ için özel çözümle 10⁻⁴ içinde; dengede ΔG = 0 (10⁻¹⁵); inert gaz Haber verimini düşürüyor.

### Basitleştirmeler

Moleküller iki boyutlu ve aynı kütlede; iç titreşim ve dönme yok. Gerçek gaz hesabı ideal gaz varsayımıyla yapılıyor; bu yüzden 300 atm'de Haber verimi gerçeğinden düşük çıkıyor. Mekanizmalarda hacim sabit ve sıcaklık izotermal; hız yasası dedektifi ile Arrhenius aracının ölçümleri gerçek deney verisi değil, bilinen yasalardan gürültü eklenerek üretilir.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
