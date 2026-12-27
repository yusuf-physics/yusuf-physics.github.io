---
title: "Satranç Odası"
date: 2026-12-28T00:05:00+03:00
summary: "Seviye ayarı olmayan, tam güçteki Stockfish 19’a karşı koçlu ya da yardımsız satranç. Her partiden sonra hatalarının nedenini ve ne çalışman gerektiğini yazan ayrıntılı bir inceleme yapılır."
tags: ["Satranç", "Strateji", "Oyun"]
category: "Oyun"
oyun: true
oyunLink: "/satranc/"
oyunGorsel: "/onceki/ekran/satranc.jpg"
oyunSayilar:
  - {sayi: "1.588", ad: "zor bulmaca"}
  - {sayi: "73", ad: "ders"}
  - {sayi: "19", ad: "açılış"}
  - {sayi: "3.332", ad: "açılış adı"}
bolumler:
  - ad: "Koçlu oyun"
    link: "/satranc/#koclu"
    gorsel: "/onceki/ekran/satranc.jpg"
    metin: "Her hamlenin nedeni, rakibin tehdidi, üç basamaklı ipucu; açılış, strateji, taktik, oyun ortası ve oyun sonu sekmeleri."
  - ad: "Yalın oyun"
    link: "/satranc/#yalin"
    gorsel: "/onceki/ekran/satranc-yalin.jpg"
    metin: "İpucu, değerlendirme ve geri alma yok. İstersen saatle oyna."
  - ad: "Parti incelemesi"
    link: "/satranc/#partiler"
    gorsel: "/onceki/ekran/satranc-inceleme.jpg"
    metin: "Dönüm noktaları, hatanın nedeni, doğru hat ve çalışma önerileri. Başka yerde oynadığın partiyi de yapıştırabilirsin."
  - ad: "Zor bulmacalar"
    link: "/satranc/#bulmacalar"
    gorsel: "/onceki/ekran/satranc-bulmaca.jpg"
    metin: "3, 4 ve 5 hamlede mat, kombinasyon, kurtuluş ve oyun sonu konumları. Yanlış hamlenin neden olmadığını da anlatır."
  - ad: "Dersler"
    link: "/satranc/#dersler"
    gorsel: "/onceki/ekran/satranc-ders.jpg"
    metin: "Açılışlar, strateji, taktik, oyun ortası, oyun sonları ve dört klasik parti."
  - ad: "Oyun sonu alıştırmaları"
    link: "/satranc/#ders/e-lucena"
    gorsel: "/onceki/ekran/satranc-son.jpg"
    metin: "Lucena’yı kazan, Philidor’u tut, fil ve atla mat et: konumu oku, sonra motora karşı oyna."
---

Bu odada rakip hiç zayıflamaz. Motorun gücünü kısan bir düğme yoktur; değişen, senin ne kadar yardım aldığındır. Koçlu kipte her hamlenin ardındaki fikri okursun, yalın kipte yalnız kalırsın. İkisinde de parti bitince asıl çalışma başlar.

<div class="app-actions">
<a class="pdf-card" href="/satranc/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 21h8M9 21l1-9h4l1 9M8 12h8M12 3a3 3 0 0 1 2 5.5L14 12h-4l0-3.5A3 3 0 0 1 12 3Z"/></svg></span>
  <span class="pdf-text"><strong>Satranç Odası’nı aç</strong><small>Tarayıcıda çalışır · Telefon ve bilgisayar</small></span>
</a>
</div>
<div class="app-shots">
  <figure><img src="/onceki/ekran/satranc.jpg" alt="Koçlu oyunda bir hatanın açıklaması" loading="lazy"><figcaption>Koçlu oyunda bir hatanın açıklaması</figcaption></figure>
  <figure><img src="/onceki/ekran/satranc-inceleme.jpg" alt="Parti incelemesinde dönüm noktaları" loading="lazy"><figcaption>Parti incelemesinde dönüm noktaları</figcaption></figure>
  <figure><img src="/onceki/ekran/satranc-bulmaca.jpg" alt="Zor bulmacalar sayfası" loading="lazy"><figcaption>Zor bulmacalar sayfası</figcaption></figure>
</div>

### Nasıl çalışılır?

Bir parti oyna, hemen incele. İnceleme her hamleni derin aramayla karşılaştırır, kazanma beklentini en çok düşürenleri seçer ve nedenini yazar: asılı taş, çatal, savunucuyu oynatma, erken biten hesap, zayıflayan şah. Her neden bir derse bağlanır.

Hatalı konumların “Hatalarım” listesine girer ve 1, 3, 7, 16, 35 ve 80 gün aralıklarla yeniden sorulur. “Gelişim” sayfası hangi aşamada ve hangi konuda puan yitirdiğini toplar, o güne bir çalışma önerir.

### Bulmacalar nereden geliyor?

Hepsi bu sayfa için bilgisayarla üretildi. Mat problemleri tam aramayla bulundu: anahtar hamle tektir ve daha kısa mat yoktur. Öteki konumlar motorun hatalı oynatıldığı partilerden ve kurulan oyun sonlarından seçildi; yalnız bir hamle kazanıyor ya da kurtarıyorsa alındı ve Stockfish 19 ile doğrulandı. Zorluk, motorun doğru hamleyi bulmak için ne kadar aradığına ve çözümün uzunluğuna göre belirlenir; insan çözücülerin puanı değildir.

### Sınırları

Motorun tam sinir ağı ilk açılışta 79 MB indirir ve tarayıcında saklanır; inene kadar küçük ağ oynar. Açıklamaların değerlendirmesi motordan, “neden” cümleleri kurallardan gelir; ince konumsal nedenlerde eksik kalabilir. İlerlemen yalnız senin tarayıcında durur, yedeğini indirebilirsin.

Motor: [Stockfish](https://stockfishchess.org) ve [Stockfish.js](https://github.com/nmrugg/stockfish.js) (GPLv3). Kurallar: [chess.js](https://github.com/jhlywa/chess.js). Açılış adları: [lichess chess-openings](https://github.com/lichess-org/chess-openings) (CC0). Taş çizimleri: Cburnett (CC BY-SA 3.0). Yapay zekâ (Claude) yardımıyla hazırlandı.
