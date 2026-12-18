---
title: "Trafik Bir Akışkan mıdır? Kartal–Gebze Koridorunun Akışkanlar Mekaniği Simülasyonu"
date: 2026-12-08
summary: "D-100, TEM, sahil yolu ve bağlantı yollarını LWR akışkan modeliyle simüle eden açık kaynak bir Python uygulaması: boğum noktaları, şok dalgaları, hayalet sıkışıklıklar ve çözüm senaryoları."
tags: ["Fizik", "Akışkanlar Mekaniği", "Simülasyon", "Trafik", "Yazılım"]
category: "Proje"
simulasyon: true
simImage: "/trafik/uzay_zaman_hiz.webp"
math: true
---

İstanbul'un doğu ucunda, Kartal ile Gebze arasında her sabah ve akşam aynı yerlerde aynı kuyruklar oluşuyor. Bu tekrar eden düzen bir soruyu akla getiriyor: Araçlar tek tek karar veren sürücülerden oluşsa da trafik, toplamda **bir akışkan gibi** davranıyor olabilir mi? Davranıyorsa, akışkanlar mekaniğinin araçlarıyla sıkışmanın nerede başladığını, nasıl yayıldığını ve nasıl çözülebileceğini hesaplayabiliriz.

Bunu sınamak için **D-100 (E-5)**, **TEM (O-4)**, **sahil yolu / Ankara Caddesi** ve bunları birbirine bağlayan beş tali yolu (Yakacık–Samandıra, Pendik–Kurtköy, Aydınlı–Orhanlı, Çayırova–Şekerpınar, Gebze bağlantısı) içeren bir yol ağı kurdum. Bu ağ üzerinde bütün bir günü simüle eden açık kaynak bir Python uygulaması yazdım.

<figure>
  <img src="/trafik/harita_zirve_hiz.webp" alt="Kartal–Gebze koridorunda sabah ve akşam zirve saat hız haritası" loading="lazy">
  <figcaption>Zirve saatlerde modelin hesapladığı ortalama hızlar. Üstte sabah İstanbul yönü, altta akşam Gebze yönü; ★ etkin boğum noktalarını gösteriyor.</figcaption>
</figure>

### Model: trafiğin süreklilik denklemi

Lighthill, Whitham (1955) ve Richards (1956) trafiği tek boyutlu, sıkıştırılabilir bir akışkan olarak ele aldı. Yoğunluk $\rho(x,t)$ [araç/km] ve akım $q$ [araç/saat] için araç korunumu şöyle yazılır:

$$
\frac{\partial \rho}{\partial t} + \frac{\partial q}{\partial x} = s(x,t) - e(x,t)
$$

Burada $s$ giriş rampalarından katılan, $e$ çıkış rampalarından ayrılan araçlardır. Denklemi kapatmak için bir "hal denklemi" gerekir: akım ile yoğunluk arasındaki **temel diyagram**. Üçgen biçimini kullandım:

$$
q = Q(\rho) = \min\big(v_f\,\rho,\; w\,(\rho_j - \rho)\big)
$$

Bu ifadede $v_f$ serbest akış hızı, $\rho_j$ tıkanıklık yoğunluğu, $w$ ise sıkışık trafikte bozulmaların **geriye** doğru yayılma hızıdır. Akışkanlar mekaniğiyle karşılıklar şöyle:

| Akışkanlar mekaniği | Trafik |
|---|---|
| kütle yoğunluğu, kütle akısı | $\rho$, $q=\rho v$ |
| ses (karakteristik) hızı | $c = dQ/d\rho$: serbest akışta $+v_f$, sıkışıkta $-w$ |
| şok dalgası | kuyruğun sonu |
| genleşme fanı | kuyruğun başı, araçların "açıldığı" yer |
| kısılmış lülenin boğazı | boğum noktası: akım kapasiteye kilitlenir |

Denklemi **Godunov sonlu-hacim şemasıyla** çözdüm; trafik literatüründe bu yönteme Hücre İletim Modeli (Daganzo 1994) deniyor. Yollar 250 m'lik 902 hücreye bölündü, zaman adımı 6 s (CFL koşulu $v_f\,\Delta t \le \Delta x$). Kavşaklarda araç birikmemesini ve sıranın korunmasını Tampère vd. (2011) düğüm modeli sağlıyor. Kuyruktan boşalan akımın serbest kapasiteden yaklaşık %8 düşük olması ("kapasite düşüşü") modele ayrıca eklendi; saf LWR modelinde bu etki yok, ama gözlemlerde var.

<figure>
  <img src="/trafik/temel_diyagram.webp" alt="D-100 ve TEM için akım–yoğunluk diyagramı" loading="lazy">
  <figcaption>Trafiğin hal denklemi. Sol kol serbest akış, sağ kol sıkışık akış; noktalar simülasyondaki 1 dakikalık ortalamalar.</figcaption>
</figure>

### Trafik gerçekten akışkan mı?

**Kısmen evet.** Yüzlerce metre ve birkaç dakikalık ölçekte trafik, korunum yasasına uyan bir akışkan gibi davranıyor.

- **Şok dalgaları:** Kuyruk sonlarının hızını simülasyonda doğrudan ölçtüm ve şokun iki yanındaki durumlardan Rankine–Hugoniot bağıntısıyla hesapladım:
  $$s = \frac{q_2 - q_1}{\rho_2 - \rho_1}$$
  On karşılaştırmada ortalama fark **0,8 km/h** çıktı. Yani bir kuyruğun ne hızla uzayacağı ve ne hızla eriyeceği, şok kuramıyla nicel olarak öngörülebiliyor.
- **Geriye yürüyen dalgalar:** Sıkışık trafikte bilgi akışa ters yönde, saatte 5–15 km hızla ilerliyor. Aşağıdaki diyagramda kırmızı bölgelerin eğik kenarları bu dalgalardır.

<figure>
  <img src="/trafik/uzay_zaman_hiz.webp" alt="D-100 ve TEM'in iki yönü için uzay–zaman hız diyagramı" loading="lazy">
  <figcaption>Uzay–zaman hız alanı (05:00–23:00). Kırmızı bölgelerin geriye eğilen kenarları şok dalgalarıdır; kesikli çizgiler boğum noktalarını gösteriyor.</figcaption>
</figure>

Ancak trafik klasik bir akışkan değil:

- **Basınç yönlü:** Sürücü yalnızca önüne bakıyor. Bilgi hiçbir zaman araçtan hızlı ileri gidemiyor; normal bir akışkanda ise basınç her yöne etki eder.
- **Parçacık sayısı az:** Bir yol kesitinde yüzlerce araç var, bir gazda ise ~10²³ molekül. Bu yüzden dalgalanmalar büyük.
- **Viskozite yerine tepki süresi var:** Bu da homojen akışı kararsız hâle getirebiliyor.

Bu son noktayı göstermek için Sugiyama vd.'nin (2008) ünlü deneyini Bando optimal hız modeliyle tekrarladım. Engelsiz, 800 m'lik bir çemberde 40 araç sürülüyor ve hiçbir sebep yokken kendiliğinden bir **hayalet sıkışıklık** oluşuyor. Bu sıkışıklık saatte **10,3 km** hızla geriye yürüyor. Yoğunluğu değiştirince sistem, sıvı–gaz geçişindeki gibi iki "faza" ayrışıyor: serbest akış ve durmuş kuyruk. İki fazı birleştiren doğrunun eğimi (−10,2 km/h), doğrudan ölçülen dalga hızıyla örtüşüyor.

<figure>
  <img src="/trafik/halka_hayalet_sikisiklik.webp" alt="Halka deneyinde hayalet sıkışıklık ve faz ayrışması" loading="lazy">
  <figcaption>Solda engelsiz halkada kendiliğinden oluşan ve geriye yürüyen sıkışıklıklar; sağda kararsız bölgede akışın iki faza ayrışması.</figcaption>
</figure>

### Boğum noktaları

Etkin boğum, hemen gerisinde kuyruk, hemen önünde serbest akış olan noktadır. Model beş boğum buldu:

| # | Yer | Zaman | Neden | En uzun kuyruk |
|---|---|---|---|---|
| B1 | D-100 Tuzla İçmeler, Gebze yönü | 17:20–21:49 | 4 şeritten 3'e düşüş | 15,8 km |
| B2 | TEM Kurtköy, Gebze yönü | 17:21–21:33 | 4 şeritten 3'e düşüş | 8,3 km |
| B3 | TEM Şekerpınar, İstanbul yönü | 07:14–12:00 | 4 şeritten 3'e düşüş | 5,8 km |
| B4 | D-100 Tuzla Şifa, İstanbul yönü | 07:17–12:01 | katılım ve şerit değiştirme (örgülenme) | 13,5 km |
| B5 | D-100 Çayırova, İstanbul yönü | 10:25–11:52 | rampa katılımı | 9,9 km |

Her boğumda trafiğin açıldığı nokta, boğazın hemen önü. B4'teki durum özellikle öğretici: gelen akım nominal kapasitenin altında olduğu hâlde kuyruk saatlerce sürüyor. Bunun nedeni, kuyruk bir kez oluşunca boğazın daha az araç geçirmesi. Yani sıkışıklığı başlatan akım ile sürdüren akım farklı; bu bir **histerezis** etkisi. Pratik sonucu açık: tıkanmayı önlemek, oluştuktan sonra çözmekten çok daha kolay.

### Çözüm senaryoları

Aynı günü sekiz farklı önlemle yeniden simüle ettim. Tablodaki değerler, günlük toplam gecikmedeki değişimi gösteriyor.

<figure>
  <img src="/trafik/senaryolar.webp" alt="Çözüm senaryolarının toplam gecikme ve ortalama hız karşılaştırması" loading="lazy">
  <figcaption>Senaryoların günlük toplam gecikme ve ağ ortalama hızı üzerindeki etkisi.</figcaption>
</figure>

| Senaryo | Gecikmedeki değişim |
|---|---|
| Kontrol + talep önlemleri birlikte (ek şerit yok) | −%80 |
| Boğumlarda ek şerit | −%63 |
| Zirve talebin %12'sinin raylı sisteme geçmesi | −%58 |
| Mesai başlangıçlarının 06:30–09:30 arasına yayılması | −%42 |
| Zirvede ağır taşıt yönetimi | −%39 |
| Değişken hız sınırı | −%7 |
| Anlık rota bilgilendirme (D-100 ↔ TEM) | −%2 |
| Rampa trafik ışıkları (ALINEA) | −%2 |

Sonuçlardan çıkan dersler:

- **Talebi azaltan önlemler en güçlü kaldıraç.** Kuyruktaki gecikme, talebin kapasiteyi aşan kısmına doğrusal değil, kabaca **karesel** bağlı. Bu yüzden zirveden alınan küçük bir pay, kuyruğu orantısız biçimde kısaltıyor.
- **Ek şerit dikkatle planlanmalı.** Boğazı genişletmek o noktadaki kuyruğu çözüyor, ama darboğaz bir sonraki şerit düşüşüne **göç ediyor**: en uzun kuyruk 15,8 km'den 18,8 km'ye çıktı. Akışkan diliyle, lülenin boğazını büyütmek kısılmayı bir sonraki daralmaya taşıyor.
- **Değişken hız sınırının kazancı sınırlı ama gerçek.** Boğaza giren akışı kapasitenin hemen altında tutarak boğazın tıkanmasını önlüyor ve kapasite düşüşüyle kaybedilen payı geri kazanıyor.
- **Rampa ışıkları ve rota bilgilendirme bu koridorda az etkili.** Boğumların çoğu rampalardan değil ana yolun kendisinden besleniyor. D-100 ile TEM de zirvede aynı anda dolu olduğu için aralarında aktarılacak boş kapasite yok.

### Sınırlamalar

Kavşak konumları OpenStreetMap haritasından okunmuş yaklaşık değerler (±300 m). Şerit sayıları, kapasiteler ve günlük talep ise tahmini; talebi, koridorda bilinen günlük sıkışıklık düzenini yeniden üretecek şekilde ayarladım. Bu yüzden mutlak sayılara değil, **boğumların konumlarına ve senaryolar arasındaki farklara** bakmak gerekiyor. Modeli gerçek ölçümlerle kalibre etmek için İBB Açık Veri Portalı'ndaki saatlik hız verileri ve KGM trafik sayımları doğrudan koda işlenebilir. Uygulama ayrıca OpenStreetMap'ten gerçek yol çizgilerini ve şerit etiketlerini indiren bir komutla birlikte geliyor.

### Kurulum

Python 3.10+ ile çalışır; yalnızca `numpy` ve `matplotlib` gerekir:

```bash
git clone https://github.com/yusuf-physics/yusuf-physics.github.io
cd yusuf-physics.github.io/trafik-akiskan
pip install -r requirements.txt
python run.py              # tam gün simülasyonu, boğumlar, senaryolar, grafikler ve rapor (~2,5 dk)
python run.py harita       # OpenStreetMap'ten gerçek yol geometrisini indir
python run.py halka        # hayalet sıkışıklık deneyi
```

Kaynak kod, ayrıntılı rapor ve testler: [github.com/yusuf-physics/yusuf-physics.github.io/tree/main/trafik-akiskan](https://github.com/yusuf-physics/yusuf-physics.github.io/tree/main/trafik-akiskan)
