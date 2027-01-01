---
title: "Bilim Lab 11 · Depremler ve Sismik Dalgalar: Yer Nasıl Konuşur?"
date: 2026-12-16T00:55:00+03:00
lastmod: 2027-01-02T01:40:00+03:00
summary: "Yedi gerçek Türkiye depremini (1939 Erzincan, 1999 İzmit ve Düzce, 2011 Van, 2020 Elazığ ve Sisam–İzmir, 2023 Pazarcık) yeniden oynat; istasyon kur, S−P süresinden merkez üssünü bul. Şiddet haritası, erken uyarı ve kör bölge. Altı araç: Dünyanın içinde ışın izleme ve gölge bölgeleri, bina rezonansı ve zemin büyütmesi, erken uyarı, fay ve dalga türleri, büyüklük ve enerji, Gutenberg–Richter ve Omori. 25 testle sınandı."
tags: ["Bilim Lab", "Jeoloji", "Deprem", "Sismoloji", "Simülasyon"]
category: "Uygulama"
math: true
---

> **Güncelleme (2 Ocak 2027):** Simülasyon baştan genişletildi. Senaryolar üçten on ikiye çıktı: yedi gerçek Türkiye depremi, derin odak, kötü istasyon geometrisi, tek istasyon ve okuma hatası büyük bir kayıt. Artık fareyle istasyon ekleyip silebiliyor, merkez üssünü taşıyabiliyorsun. Haritaya şiddet (MMI) katmanı ile erken uyarı ve kör bölge katmanı, istasyon tablosuna şiddet ve uyarı süresi, olay günlüğü eklendi. Üç yeni araç geldi: Dünyanın içinde ışın izleme (P ve S gölge bölgeleri, iç çekirdek), sarsıntı ve binalar (ivme kaydı, tepki spektrumu, zemin büyütmesi), erken uyarı. Başvuru tabloları, paylaşım kodu, geri alma, CSV ve görüntü indirme de eklendi. Testler 13’ten 25’e çıktı.

Bir fay kırıldığında yer, farklı hızlarda koşan dalgalarla konuşur. Önce hızlı P dalgası gelir, ardından daha güçlü S dalgası, en son da yıkıcı yüzey dalgaları. Bu simülasyonda bir depremin dalgalarının haritada yayılışını izleyebilir, istasyonların kayıtlarından depremin yerini kendin bulabilir, fay tiplerini ve büyüklük ölçeğinin ardındaki fiziği deneyebilirsin.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/11/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/11.jpg" alt="Güneydoğu Anadolu haritası: Doğu Anadolu Fayı, beş istasyon, merkez üssünden yayılan mavi P, kırmızı S ve sarı yüzey dalgası halkaları; Kahramanmaraş ve Gaziantep çevresinde kesikli uzaklık çemberleri" loading="lazy"><figcaption>2023 Pazarcık: S dalgası en yakın iki istasyona ulaştı, uzaklık çemberleri merkez üssünde kesişiyor</figcaption></figure>
</div>

### Neler var

- **On iki senaryo:** 1939 Erzincan, 1999 İzmit, 1999 Düzce, 2011 Van (ters fay), 2020 Elazığ, 2020 Sisam–İzmir (normal fay), 2023 Pazarcık; ayrıca derin odaklı bir deprem, istasyonların bir doğru üzerinde dizildiği kötü geometri (ayna çözümü gösterilir), tek istasyon, ±1 saniyelik kötü okuma ve serbest alan.
- **Fareyle çalışma:** merkez üssünü taşı, istasyon ekle, taşı, sil ya da seç. Seçili istasyonun gerçek ve okunan varışları, tahmini şiddeti ve erken uyarı süresi yan panelde. Her adım geri alınabilir.
- **Katmanlar:** dalga cepheleri, uzaklık çemberleri, fay izi, şiddet haritası (Bakun–Wentworth türü azalım), erken uyarı eş süre çizgileri ve kör bölge, koordinat ızgarası ve ölçek.
- **Sismogramlar ve yol–zaman eğrisi:** her istasyonun kaydı, P ve S okumaları, S−P süresi; okuma hatası, P hızı, vP/vS oranı ve derinlik ayarlanabilir. Olay günlüğü varışları, uyarının yayınlandığı anı ve bulunan merkez üssünü yazar.
- **Dünyanın içi:** iasp91’e yakın bir hız modelinde P ve S ışınları; çekirdekte kırılan ışınlar, P ve S gölge bölgeleri, Lehmann’ın iç çekirdek dalgası ve derece cinsinden yol–zaman eğrileri.
- **Sarsıntı ve binalar:** stokastik ivme kaydı, 2, 8 ve 30 katlı binaların salınımı, tepki spektrumu; kaya, sıkı zemin, yumuşak zemin ve göl tabanı.
- **Erken uyarı:** uzaklığa göre uyarı süresi, kör bölgenin yarıçapı, işlem süresinin etkisi ve uyarı zinciri.
- **Fay ve dalga türleri, büyüklük ve enerji, Gutenberg–Richter ve Omori:** önceki sürümdeki bölümler araç olarak yenilendi; büyüklük aracına kayma cetveli ve yeni depremler eklendi.
- **Başvuru:** Mercalli şiddet ölçeği, yıllık deprem sayıları, kayaçlarda dalga hızları, 13 büyük Türkiye depremi, dünyanın en büyük depremleri, sözlük, tarihçe, sık yapılan yanlışlar ve gündelik hayat kartları (çök-kapan-tutun, deprem çantası, sıvılaşma…).

### Yöntem ve doğrulama

Laboratuvarda kabuk tek tip bir ortam olarak alındı. S−P süresinden uzaklık

$$d = \Delta t_{S-P}\,\frac{v_P v_S}{v_P - v_S}$$

ile, büyüklük $M_w = \tfrac{2}{3}(\log_{10} M_0 - 9{,}1)$, $M_0 = \mu L W D$ ile hesaplanıyor. Küresel ışınlar 5 km’lik eş hızlı kabuklarda $r \sin i / v$ sabit tutularak izleniyor. Bina aracı tek serbestlik dereceli salınıcıyı Newmark yöntemiyle çözüyor.

- **S−P kuralı:** her saniye 8,2 km. **Merkez üssü:** kusursuz okumayla hata sıfır; 0,3 s okuma hatasıyla 150 denemede ortalama 2,4–2,6 km.
- **Büyüklük:** İzmit için Mw 7,54 (gözlenen 7,6), Pazarcık için 7,85 (gözlenen 7,8). Bir birim büyüklük 31,6 kat enerji; Hiroşima bombası Mw 6,0.
- **Küresel varışlar:** 30°, 60° ve 90°’de P 370, 608 ve 783 s (iasp91 tablosu: 372, 604, 779). 60°’de S 1108 s (≈ 1091).
- **Gölge bölgeleri:** manto P’si 96,6°’ye kadar, dış çekirdek PKP’si 140,9°’den sonra; iç çekirdekten geçen dalga 113,5°’den itibaren. S ışınları 2884 km’den derine inmiyor, 98,4°’den öteye doğrudan S ulaşmıyor.
- **Salınım ve zemin:** rezonansta büyütme tam 10 (%5 sönüm); 50 m yumuşak tabakanın tepesi 1,00 Hz’de.
- **Erken uyarı:** 10 km derinlik ve 4 s işlemle kör bölge yarıçapı 16,9 km, analitik sonuçla aynı.
- **İstatistik:** Aki yöntemi b değerini %3 içinde buluyor; Omori integralinin sayısal ve analitik değerleri aynı.

Merkez üssü konumları USGS olay sayfalarından (1939 Erzincan için ISC-GEM, yaklaşık). Dünya modeli Kennett ve Engdahl’ın iasp91 modelinden yuvarlanmış düğümlerle kuruldu. Şiddet azalımı Bakun ve Wentworth (1997) türünde, katsayıları yaklaşık. Ölçekleme bağıntıları Wells ve Coppersmith (1994), artçı modeli Reasenberg ve Jones (1989), ivme kaydı Boore (1983) ve Brune (1970). Kaynakların tamamı simülasyonun “Doğrulama” bölümünde.

### Basitleştirmeler

Harita şematik: fay izleri yaklaşıktır, istasyonlar şehir konumlarına konmuş varsayımsal sismometreler. Gerçek kabuk katmanlıdır ve dalgalar kırılıp yansır. Büyük bir deprem tek bir noktadan değil, yüzlerce kilometrelik bir fay boyunca saniyeler süren bir kırılmadan doğar. Sismogramlar, şiddet haritası ve artçı sayıları öğretici modellerdir; şiddet yerel zemini hesaba katmaz. Dünya modeli küresel simetriktir. Simülasyon deprem tahmini ya da tehlike değerlendirmesi için kullanılamaz.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
