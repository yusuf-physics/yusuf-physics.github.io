---
title: "Bilim Lab 08 · Doğal Seçilim: Bir Popülasyon Nasıl Evrimleşir?"
date: 2026-12-15T00:55:00+03:00
summary: "İsli ağaç kabuğunda biber güveleri ve onları avlayan kuşlar. Wright–Fisher modeliyle 40'a kadar paralel popülasyonda seçilim, genetik sürüklenme, mutasyon ve göç; Hardy–Weinberg dengesi, orak hücrede heterozigot üstünlüğü ve Haldane'nin 1924'te hesapladığı %30'luk seçilim."
tags: ["Bilim Lab", "Biyoloji", "Evrim", "Popülasyon genetiği", "Simülasyon"]
category: "Uygulama"
math: true
---

19. yüzyılda Manchester'da fabrika isi ağaç kabuklarını karartınca, açık renkli biber güveleri kuşlara kolay av oldu. 1848'de nadir görülen koyu form, yarım yüzyıl içinde neredeyse tüm popülasyonu kapladı. Evrim, kuşaktan kuşağa gen sıklıklarının değişmesidir. Bu simülasyon seçilimin, şansın (genetik sürüklenme), mutasyonun ve göçün bu sıklıkları nasıl değiştirdiğini aynı anda onlarca popülasyonda gösteriyor.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/08/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/08.jpg" alt="İsli, koyu ağaç kabuğu üzerinde çoğu koyu renkli, bir kısmı açık renkli kelebekler" loading="lazy"><figcaption>Sanayi melanizmi, 17. nesil: koyu fenotip %81'e ulaştı</figcaption></figure>
</div>

### Neler var

- **Ağaç kabuğu ve kelebekler:** her nesilde birinci popülasyondan bir örnek. Kabuk rengini açıktan isliye değiştir; göze batan kelebekleri kuşlar yakalar.
- **İki uygunluk modeli:** kamuflaj (kabuk rengi, av şiddeti ve koyu rengin baskınlığı) ya da üç genotipin uygunluklarını elle girme.
- **Ayarlar:** popülasyon büyüklüğü (10–10 000), başlangıç sıklığı, mutasyon hızı, göç, paralel popülasyon sayısı (1–40) ve hız.
- **Senaryolar:** sanayi melanizmi, temiz hava sonrası, saf sürüklenme, orak hücre ve sıtma, küçük adada sürüklenme ile seçilimin yarışı, zararlı çekinik alel.
- **Grafikler:** tüm popülasyonların alel sıklığı ve sürüklenmesiz beklenti; yeni doğanların genotipleri, Hardy–Weinberg beklentisi ve χ² testi; ortalama heterozigotluk ve yalnız sürüklenmede beklenen azalma.

### Yöntem ve doğrulama

Model Wright–Fisher: her nesilde rastgele çiftleşme, genotiplere göre seçilim ($p' = (p^2w_{AA}+pq\,w_{Aa})/\bar w$), iki yönlü mutasyon, sabit bir kaynaktan göç ve 2N alelin binom örneklemesiyle sürüklenme.

- **Sürüklenme:** N = 50 ile 60 nesil sonra 4000 popülasyonun ortalama heterozigotluğu 0,2778; kuramdaki $H_0(1-1/2N)^t$ = 0,2736.
- **Nötr sabitlenme:** tek kopya yeni bir mutasyon 40 000 denemede 0,0204 olasılıkla sabitlendi; kuram 1/2N = 0,0200.
- **Seçilimle sabitlenme:** N = 50, s = 0,02 ve p₀ = 0,05 için benzetim 0,178, Kimura'nın (1962) difüzyon formülü 0,185.
- **Hardy–Weinberg:** rastgele çiftleşmeyle oluşan 4000 örneğin %4,8'i χ² testinde %5 düzeyinde reddedildi; beklenen %5.
- **Orak hücre:** Batı Afrika uygunluklarıyla (AA 0,90, AS 1, SS 0,20) yineleme S alelini 0,1133'te dengeliyor; formül s/(s+t) de 0,1133. Gözlenen sıklık yaklaşık 0,09.
- **Mutasyon–seçilim dengesi:** μ = 10⁻⁵ ve s = 0,1 için çekinik zararlı alel 0,0100'da dengeleniyor; √(μ/s) = 0,0100.
- **Biber güvesi:** baskın koyu fenotipin 50 nesilde %1'den %99'a çıkması için açık renge karşı s = 0,299 gerekiyor. Bu, koyu formun yaklaşık 1,43 kat daha uygun olması demek; Haldane'nin 1924'teki tahmini de yaklaşık %30'luk bir üstünlüktü.

Orak hücre uygunlukları, Cavalli-Sforza ve Bodmer'in verisinden bir ders çözüm anahtarında hesaplanmış değerlerdir; özgün kitaptan kontrol edilmedi.

### Basitleştirmeler

Tek gen, iki alel; sabit popülasyon büyüklüğü, ayrık nesiller; eşey, yaş ve mekân yapısı yok. Seçilim yalnız hayatta kalma üzerinden işliyor. Büyük popülasyonlarda binom örnekleme normal dağılımla yaklaşık hesaplanıyor. Kelebek çizimi birinci popülasyondan en fazla 140 bireylik bir örnek; yakalananların oranı uygunluklardan geliyor.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
