---
title: "Bilim Lab 51 · Kalp ve Dolaşım: İki Pompa, Bir Ritim"
date: 2026-12-27T01:20:00+03:00
summary: "Dört odacıklı, zamanla değişen elastans kalp modeli ve sekiz bölmeli büyük ve küçük dolaşım: odacıkların dolup boşalmasını, Wiggers diyagramını, basınç–hacim döngüsünü ve dolaşım devresini canlı izle. Ritim şeridine kendi ekstra atımlarını ekle; dokuz ritim (AF, flutter, AV bloklar, VT, bigemine), on altı hasta düzeneği (sporcu, egzersiz, hipertansiyon, kalp yetmezliği, kanama, kapak hastalıkları, enfarktüs, hiperkalemi). Kulakla tansiyon ölçümü, Einthoven üçgeni ve eksen bulmacası, Frank–Starling taramaları, Poiseuille ve süreklilik, EKG cetveli. 21 testle sınandı."
tags: ["Bilim Lab", "Biyoloji", "Fizyoloji", "Simülasyon"]
category: "Uygulama"
math: true
---

Kalbin her vuruşunda yaklaşık 70 mL kan aorta fırlar; dakikada 5 litre, bir günde 7 ton. Bunu yapan, birbirine seri bağlı iki pompa ve onları tetikleyen bir elektrik sistemidir. Bu laboratuvarda dört odacıklı bir kalbi ve damarlarını kendin ayarlayabilirsin: kan hacmini, kasılma gücünü, damar direncini, kapakları ve ritmi değiştir; basınçların, hacimlerin, kalp seslerinin ve EKG'nin atım atım nasıl yanıt verdiğini izle. Ritim şeridine kendi erken atımlarını ekleyip sürükleyerek bir PVC'nin neden zayıf, ondan sonraki atımın neden güçlü olduğunu görebilirsin.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/51/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/51.jpg" alt="Wiggers diyagramı: aort, sol karıncık ve sol kulakçık basıncı, sol karıncık hacmi, EKG ve kalp sesleri aynı zaman ekseninde; kapak olayları kesikli çizgilerle işaretli. Erken gelen geniş QRS'li bir PVC'den sonra uzun bir duraklama ve daha büyük bir atım görülüyor. Altında 10 saniyelik ritim şeridi ve pembe EKG kâğıdı, yanda kalp hızı 72, kan basıncı 120/78, debi 4,9 L/dk ve kaydırıcılar" loading="lazy"><figcaption>“Tek PVC” düzeneği: erken atım kısa sürede az kan atar, ardından gelen telafi edici duraklamada karıncık fazla dolar</figcaption></figure>
</div>

### Neler var

- **Dört ana görünüm:** odacıkları hacimleriyle şişip küçülen, kapakları açılıp kapanan, kanın akciğerlere ve vücuda aktığı canlı **kalp şeması**; aort, sol karıncık ve sol kulakçık basıncı, karıncık hacmi, EKG ve kalp seslerini aynı zaman ekseninde gösteren **Wiggers diyagramı** (kapak olayları ve atılım evresi işaretli); sistol sonu (ESPVR) ve diyastol sonu (EDPVR) eğrileri, arter elastansı ve atım işiyle **basınç–hacim döngüsü**; sekiz bölmenin basınç, hacim ve anlık akışlarını gösteren **dolaşım devresi**.
- **Ritim şeridi:** 10 saniyelik bir döngüye tıklayarak PVC, PAC ya da iletilmeyen P ekle, sürükleyerek zamanını değiştir, seç ve sil. Ekstra atımlar her döngüde tekrarlanır; EKG'de bir QRS'e tıklayınca o atımın dolum hacmi, atım hacmi ve tepe basıncı gösterilir.
- **Dokuz ritim:** sinüs, atriyal fibrilasyon, atriyal flutter (2:1), 1. derece AV blok, Wenckebach, Mobitz II, tam AV blok, ventriküler taşikardi, bigemine. Altı derivasyonlu, 25 mm/s'lik kayan EKG.
- **On altı hasta düzeneği:** sağlıklı erişkin, dayanıklılık sporcusu, ağır egzersiz, hipertansiyon, düşük EF'li kalp yetmezliği, kanama, aort darlığı, mitral ve aort yetersizliği, AF, tam AV blok, VT, bigemine, tek PVC, alt duvar enfarktüsü (ST yükselmesi), hiperkalemi. On beş kaydırıcı: kalp hızı, kasılma gücü, diyastolik sertlik, kan hacmi, sistemik ve akciğer direnci, aort esnekliği, kapak darlığı ve kaçakları, QRS ekseni, PR, solunumsal aritmi, ST, hiperkalemi.
- **Grafikler ve katmanlar:** son 6 saniyenin atardamar basıncı, son 40 atımın atım hacmi ve sistolik basıncı, kanın sekiz bölmeye dağılımı; kan akışı, basınç etiketleri, kapak olayları, evre gölgesi, sağ karıncık döngüsü ve isteğe bağlı stetoskop sesi (S1, S2 ve üfürümler).
- **Araçlar:** manşonu indirip Korotkoff seslerini duyduğun anda düğmeye bastığın **tansiyon ölçümü** (indirme hızının okumayı nasıl bozduğunu gösterir); oku sürükleyerek altı derivasyonun değiştiğini gördüğün **Einthoven üçgeni** ve eksen bulmacası; **Frank–Starling**, kalp hızı–debi ve ard yük taramaları; yedi damar türünün kesit alanı ve hızı, Poiseuille ve viskozite hesabı; pergelle ölçülen **EKG cetveli** (kalp hızı, PR, QRS, QT, Bazett ve Fridericia QTc).
- **Başvuru:** tipik normal değerlerin modelle karşılaştırması, ESC 2024 kan basıncı sınıfları ve Türkiye'deki PatenT2 verileri, tıklanınca yüklenen ritim kataloğu, balinadan sinekkuşuna kalp hızları, Harvey'den Suga'ya tarihçe (Türkiye'deki ilk açık kalp ameliyatı ve kalp nakli dahil), yedi yaygın yanlış.
- **On bölümlük teori** ve “Simülasyonun içi”, sekiz soruluk “Kendin dene”, paylaşım kodu, geri alma, CSV ve görüntü indirme.

### Model

Her odacığın basıncı hacmine, zamanla değişen bir “elastans” üzerinden bağlıdır (Suga ve Sagawa, 1973):

$$P(t) = e(t)\,E_{es}\,(V - V_0) + \bigl(1 - e(t)\bigr)\,A\left(e^{B(V-V_0)} - 1\right).$$

Karıncık aktivasyonu $e(t)$ Stergiopulos'un çift Hill fonksiyonudur; süresi RR aralığının kareköküyle ölçeklenir. Kulakçıklar P dalgasından sonra kısa bir aktivasyonla kasılır. Damarlar dört esnek bölmedir (sistemik arter ve ven, pulmoner arter ve ven); aralarındaki akışlar direnç yasasıyla ($Q = \Delta P / R$), dört kapak ise yalnız ileri yönde akış geçiren diyotlarla (yetersizlikte ek bir geri kaçak iletkenliğiyle) hesaplanır. Sekiz hacim denklemi 0,2 ms adımla açık Euler yöntemiyle çözülür. Ritim üreteci P ve QRS olaylarını üretir; AV düğümünün refrakter süresi, bloklar ve kullanıcının ekstra atımları burada işlenir. EKG, her dalganın bir genliği ve yönü olan Gauss eğrileriyle temsil edildiği bir kalp dipolüdür; her derivasyon bu dipolün kendi yönüne izdüşümüdür, bu yüzden Einthoven yasası $\text{II} = \text{I} + \text{III}$ kendiliğinden sağlanır.

### Doğrulama

- **Korunum:** toplam kan hacmi 100.000 adımlık (20 s) çalıştırmada makine hassasiyetinde sabit kalır (885 mL); sol ve sağ kalp debisi eşittir (5,311 ve 5,310 L/dk).
- **Normal değerler:** 120/80 mmHg, EDV 123 mL, ESV 49 mL, EF %60, debi 5,31 L/dk; pulmoner arter 25/10, sol kulakçık 8,5, santral ven 3,0 mmHg.
- **Fizik yasaları:** dolaşımın Ohm yasası (ortalama basınç farkı / debi) girilen direnci 1,1000 olarak verir; diyastolde aort basıncının sönüm zamanı 1,395 s, RC = 1,375 s ile uyumlu. Sistol sonu noktalarına uyan doğrunun eğimi 3,00 ve kesimi 10,0 mL; girilen Ees ve V₀ ile aynı.
- **Fizyoloji:** kan hacmi 750'den 1050 mL'ye çıkınca EDV 113'ten 133'e, atım hacmi 67'den 80 mL'ye artar (Frank–Starling). Mitral yetersizliğinde toplam atım hacmi 76,5 = ileri 72,3 + geri 4,2 mL. Aort darlığında karıncık–aort tepe farkı 44 mmHg. Tam blokta karıncık 38 /dk ve debi 3,20 L/dk. Kalp hızı 50, 72, 110, 150, 200 /dk için debi 4,2, 5,3, 6,3, 6,6, 5,8 L/dk: önce artar, sonra düşer.
- **Elektrik:** Einthoven yasası 2 × 10⁻¹⁶ hassasiyetle sağlanır; −45° eksenli bir dipolden I ve aVF’den geri hesaplanan eksen −44,9°. PVC'yi çevreleyen iki sinüs atımı arası tam 2 × RR (telafi edici duraklama).
- **Ölçüm ve akış:** kusursuz bir kulakla Korotkoff ölçümü 2 mmHg/s'de 1,5, 10 mmHg/s'de 7,9 mmHg hata verir. Yarıçap %10 daralınca Poiseuille akışı 0,656 katına iner; 5 L/dk'da aortta 33 cm/s, kılcallarda 0,33 mm/s ortalama hız. 21 testin hepsi sayfanın içinden de çalıştırılabilir.

Kaynaklar: J. E. Hall ve M. E. Hall, *Guyton and Hall Textbook of Medical Physiology* (2020); H. Suga, K. Sagawa ve A. A. Shoukas, “Load independence of the instantaneous pressure–volume ratio of the canine left ventricle”, *Circ. Res.* 32, 314 (1973); N. Stergiopulos, J.-J. Meister ve N. Westerhof, “Determinants of stroke volume and systolic and diastolic aortic pressure”, *Am. J. Physiol.* 270, H2050 (1996); B. W. Smith ve ark., “Minimal haemodynamic system model including ventricular interaction and valve dynamics”, *Med. Eng. Phys.* 26, 131 (2004); P. E. McSharry ve ark., “A dynamical model for generating synthetic electrocardiogram signals”, *IEEE Trans. Biomed. Eng.* 50, 289 (2003); [2024 ESC hipertansiyon kılavuzu](https://doi.org/10.1093/eurheartj/ehae178); Ş. Şengül ve ark., PatenT2 çalışması, *J. Hypertens.* (2016); J. A. Goldbogen ve ark., [“Extreme bradycardia and tachycardia in the world's largest animal”](https://doi.org/10.1073/pnas.1914273116), *PNAS* (2019).

### Basitleştirmeler

Bölmeli (sıfır boyutlu) bir modeldir: basınç dalgasının yayılması ve yansıması, aort eğrisindeki dikrotik çentik yoktur; bu yüzden ortalama arter basıncı gerçekte olduğundan biraz yüksek çıkar (≈ 100 mmHg). Baroreseptör refleksi ve hormonlar modellenmez: kanamada ya da egzersizde kalp hızı ve damar direnci kendiliğinden değişmez, hasta düzeneklerinde elle verilmiştir. Kapaklar anında açılıp kapanan doğrusal dirençlerdir (gerçek darlıkta basınç farkı akışın karesiyle artar). Karıncıklar arasındaki septum etkileşimi ve perikard yoktur. EKG gerçek bir kalpten değil, dalgaların Gauss eğrileriyle temsil edildiği bir modelden üretilir; QT, Bazett ilişkisine göre kalp hızından türetilir. Normal değerler ve hayvan kalp hızları yaklaşıktır. Bu sayfa eğitim amaçlıdır; tıbbi tanı ya da tedavi için kullanılamaz.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
