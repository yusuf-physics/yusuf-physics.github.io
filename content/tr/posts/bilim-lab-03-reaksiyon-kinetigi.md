---
title: "Bilim Lab 03 · Reaksiyon Kinetiği ve Kimyasal Denge: Hangi Çarpışma Tepkimeye Dönüşür?"
date: 2026-12-13T09:00:00+03:00
summary: "Yüzlerce molekülün çarpıştığı iki boyutlu bir gaz. Yalnızca aktivasyon enerjisini aşan çarpışmalar tepkimeye dönüşüyor. Sıcaklık, enerji tepesi, katalizör ve Le Chatelier ilkesi molekül molekül izleniyor; Haber–Bosch ve N₂O₄ dengeleri gerçek termodinamik verilerle hesaplanıyor."
tags: ["Bilim Lab", "Kimya", "Kinetik", "Termodinamik", "Simülasyon"]
category: "Uygulama"
math: true
---

Bir tepkimenin hızı, moleküllerin ne sıklıkla ve ne kadar sert çarpıştığına bağlıdır. Bu simülasyonda bir kutudaki yüzlerce molekül gerçekten çarpışıyor. Merkezlerini birleştiren doğrultuda en az $E_a$ kadar enerji getiren A–B çarpışmaları C + D'ye dönüşüyor.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/03/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/03.jpg" alt="Moleküllerin çarpıştığı kutu, Q ve K göstergeleri" loading="lazy"><figcaption>A + B ⇌ C + D dengede</figcaption></figure>
</div>

### Neler var

- **Moleküler dinamik:** Sert diskler tam esnek çarpışır. Tepkime anları halkalarla gösterilir.
- **Ayarlar:** sıcaklık, aktivasyon enerjisi, tepkime entalpisi, molekül sayısı, katalizör ve ısı banyosu. Isı banyosu kapalıyken ekzotermik tepkime gazı gerçekten ısıtır.
- **Le Chatelier:** Dengeye A ve B ya da C ve D ekleyebilir, ürünleri çıkarabilirsin. Tepkime oranı Q ile denge sabiti K canlı karşılaştırılır.
- **Grafikler:** molekül sayıları (üzerinde çarpışma kuramının öngörüsüyle), Maxwell–Boltzmann enerji dağılımı ve enerji profili.
- **Gerçek tepkimeler:** NIST-JANAF verileriyle Haber–Bosch amonyak dengesi ve N₂O₄ ⇌ 2NO₂ şırıngası. Şırıngada basınç artınca renk önce koyulaşır, sonra açılır.

### Yöntem ve doğrulama

İki boyutlu çarpışma kuramı $k = 2d\,\langle v_{bağıl}\rangle\,\chi\,e^{-E_a/RT}$ ifadesini verir. Simülasyonda ölçülen değerler buna göre denetlendi:

- hız sabitleri, 4 sıcaklıkta kuramın %96–98'i;
- Arrhenius grafiğinin eğiminden 9,98 kJ/mol (gerçek değer 10);
- denge sabiti üç durumda $e^{-\Delta H/RT}$ ile %2 içinde;
- katalizörle hız artışı 3,31 kat (beklenen 3,33);
- enerji korunumu 10⁻¹⁵;
- Haber amonyak verimi, 100 atm'e kadar Larson ve Dodge (1923) ölçümleriyle %6–10 içinde.

### Basitleştirmeler

Moleküller iki boyutlu ve aynı kütlede; iç titreşim ve dönme yok. Gerçek gaz hesabı ideal gaz varsayımıyla yapılıyor; bu yüzden 300 atm'de Haber verimi gerçeğinden düşük çıkıyor.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
