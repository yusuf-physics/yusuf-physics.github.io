---
title: "Bilim Lab 24 · DNA'dan Proteine: Tek Harf Neyi Değiştirir?"
date: 2026-12-19T14:20:00+03:00
summary: "DNA çatalı açılır, RNA polimeraz mRNA yazar, ribozom tRNA'larla protein örer; hepsi gerçek hızlarla. Gerçek gen dizilerinde (HBB, insülin, CFTR, GFP) bir bazı değiştir: orak hücre, β-talasemi, ΔF508. Standart genetik kod, okuma çerçeveleri ve mutasyon istatistiği."
tags: ["Bilim Lab", "Biyoloji", "Moleküler biyoloji", "Simülasyon"]
category: "Uygulama"
math: true
---

Bir gen A, C, G ve T harfleriyle yazılmış bir metindir. Hücre bu metni üç kez okur: bölünmeden önce kopyalar (replikasyon), bir çalışma kopyası çıkarır (transkripsiyon) ve bu kopyayı üçer harf üçer harf amino asitlere çevirir (translasyon). Bu simülasyonda üç makineyi E. coli ve insan hücresindeki gerçek hızlarıyla çalıştırabilir, gerçek gen dizilerinde tek bir harfi değiştirip proteinin nasıl değiştiğini görebilirsin.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/24/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/24.jpg" alt="Translasyon görünümü: mRNA şeridinin üzerinde ribozom, P yuvasında UGA antikodonlu tRNA, sağdan gelen CGG antikodonlu tRNA ve ribozomdan çıkan renkli boncuklardan polipeptit zinciri M V H L T P V E K S A V T; sağda biyolojik zaman 0,61 s, protein 13/147 aa, A yuvasındaki kodon GCC ve ribozom hızı 20 aa/s" loading="lazy"><figcaption>Orak hücre HBB dizisinin E. coli hızında translasyonu, 0,61 s: zincirin 7. amino asidi glutamik asit yerine valin (V)</figcaption></figure>
</div>

### Neler var

- **Moleküler üretim hattı:** üç sekme. Replikasyonda helikaz çatalı açar; öncü zincir sürekli, geri kalan zincir RNA primerli Okazaki parçaları hâlinde yapılır ve ligazla birleşir. Transkripsiyonda RNA polimeraz yaklaşık 13 baz çiftlik bir kabarcık açar, kalıp zinciri 3′→5′ okur ve mRNA'yı 5′→3′ yazar. Translasyonda ribozomun A, P ve E yuvaları, antikodonlu tRNA'lar, peptit bağı, kayma ve salım faktörü adım adım görünür.
- **Gerçek hızlar:** E. coli ve insan hücresi seçilebilir (replikasyon çatalı 1000 ve 40 nt/s, RNA polimeraz 50 ve 60 nt/s, ribozom 20 ve 6 aa/s). Biyolojik saat ve yavaşlatma oranı yan panelde.
- **Kopyalama hataları:** abartılı bir hata olasılığıyla yanlış eşleşmeler oluşur; düzeltme okuması ve eşleşmeme onarımı ayrı ayrı açılıp kapatılabilir.
- **Dizi laboratuvarı:** her kodon bir kutuda (DNA, mRNA, amino asit). Bir baza tıklayıp değiştir, sil ya da baz ekle; değişikliğin türü (sessiz, yanlış anlamlı, anlamsız, çerçeve kayması, çerçeve içi indel, başlangıç ya da durdurma kaybı), HGVS benzeri adı (ör. c.20A>T, p.Glu7Val) ve normal proteinle karşılaştırma çıkar. Kendi dizini de yapıştırabilirsin.
- **Hazır diziler:** NCBI'dan alınmış gerçek kodlayan diziler: β-globin (HBB), orak hücre, HbC, β-talasemi kodon 39 ve kodon 8 (−AA), insülin (bölgeleriyle), CFTR parçası ve ΔF508, denizanası GFP.
- **Genetik kod:** etkileşimli 64 kodonluk tablo, seçilen kodonun 9 tek baz komşusu, dejenerelik grafiği, kodon konumuna göre mutasyon etkisi ve seçili gende 10 000 rastgele nokta mutasyonu.
- **Grafikler:** ürün uzunluğu–zaman (iki hücre türünün hızıyla), dizi boyunca GC oranı, hızların logaritmik karşılaştırması. Üç okuma çerçevesi görünümü.
- CSV (kodon tablosu ve zaman serisi) ve görüntü indirme.

### Model

Çeviri, NCBI'nin standart genetik kodu (tablo 1) ile yapılıyor: 64 kodonun 61'i 20 amino asidi, 3'ü (UAA, UAG, UGA) durdurmayı belirler. Mutasyon, normal ve değişmiş dizinin ortak başı ve sonu çıkarılarak bulunuyor; sınıfı, aynı başlangıçtan çevrilen iki proteinin karşılaştırmasıyla belirleniyor. Silinen ya da eklenen baz sayısı $\Delta$ için

$$\Delta \bmod 3 \neq 0 \;\Rightarrow\; \text{çerçeve kayması}, \qquad \Delta \bmod 3 = 0 \;\Rightarrow\; \text{çerçeve içi}.$$

Üretim hattında her makinenin konumu biyolojik zamanla ilerliyor: polimeraz için $x = v\,t$, ribozom için her $1/v$ saniyede bir kodon. Replikasyonda $j$. Okazaki parçası çatal o parçanın sonunu geçince başlıyor ve aynı hızla geriye doğru uzuyor. Hata modeli replikasyonun üç aşamalı doğruluğunu izliyor:

$$\varepsilon \approx 10^{-5}\ (\text{seçicilik}) \times 10^{-2}\ (\text{düzeltme okuması}) \times 10^{-3}\ (\text{eşleşmeme onarımı}) \approx 10^{-10}.$$

### Doğrulama

- **Genetik kod:** 64 kodon, 61 anlamlı, 3 durdurma, 20 amino asit; Leu, Ser, Arg 6 kodon, Met ve Trp 1 kodon.
- **Çeviri:** HBB, INS, GFP ve CFTR parçası NCBI'ın kendi protein kayıtlarıyla (NP_000509.1, NP_000198.1, AAA27721.1, NP_000483.3) kalıntı kalıntı aynı: 147/147, 110/110, 238/238, 30/30.
- **Kütle:** ortalama kalıntı kütleleriyle HBB 15.998, insülin öncülü 11.981, GFP 26.886 Da; UniProt değerleriyle aynı.
- **Mutasyonlar:** orak hücre c.20A>T → p.Glu7Val, HbC c.19G>A → p.Glu7Lys, kodon 39 c.118C>T → p.Gln40Ter, kodon 8 c.25_26del → p.Lys9ValfsTer14, ΔF508 c.1521_1523del → p.Phe508del; hepsi ClinVar kayıtlarındaki adlarla eşleşiyor.
- **Tek baz değişimleri:** 61 anlamlı kodonun 549 değişiminden 134'ü sessiz (%24,4), 392'si yanlış anlamlı (%71,4), 23'ü anlamsız (%4,2). Sessizlerin oranı 3. konumda %68,9, 2. konumda sıfır. 200 000 rastgele değişimli Monte Carlo %24,36 / %71,44 / %4,20 veriyor.
- **Replikasyon süresi:** E. coli genomu (4.641.652 bç) iki çatalla 1000 nt/s'de 38,7 dakika; ölçülen C süresi yaklaşık 40 dakika. İnsan 1. kromozomu tek başlangıç noktasıyla 40 nt/s'de 36 gün sürerdi: binlerce başlangıç noktası gerekir.
- **Süreç motoru:** rastgele zaman adımlarıyla HBB translasyonu NCBI proteinini veriyor ve 147/20 = 7,350 s'de bitiyor; replikasyonda öncü ve geri kalan zincir 444/444 nt, 36 birleşme noktasının hepsi ligazla kapanıyor.

### Basitleştirmeler

Moleküller iki boyutlu ve düz çiziliyor: sarmalın dönüşü, topoizomerazlar, nükleozomlar, promotör ve sonlandırıcı dizileri, intronlar ve mRNA işlenmesi yok. Okazaki parçaları gösterim için birkaç nükleotide küçültüldü (gerçek uzunlukları yan panelde) ve hata olasılığı görülebilsin diye çok abartıldı. Bakterilerde transkripsiyon ve translasyon aynı anda yürür; burada ayrı gösteriliyor. Başlangıç “ilk ATG” kuralıyla seçiliyor. Mutasyon adları HGVS'ye benziyor ama tam değil (ör. tekrar eklemeleri “dup” yerine “ins” diye yazılıyor); birden çok ayrı değişiklik tek bir “delins” olarak gösteriliyor. Hızlar ortalama değerler; gerçekte duraklamalar, sıcaklık ve genle değişir.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
