---
title: "Bilim Lab 02 · Levha Tektoniği: Kıtalar Yılda Birkaç Santimetre Yol Alıyor"
date: 2026-12-12T09:00:00+03:00
lastmod: 2026-12-25T02:20:00+03:00
summary: "Gerçek levha sınırı verisiyle (Bird 2003, 52 levha) döndürülebilir bir küre. Zamanı −100 ile +250 milyon yıl arasında oynat, Atlantik'in açılışını, Hindistan'ın Asya'ya çarpışını ve Anadolu'nun batıya kaçışını izle. Hesaplanan dönme kutupları NNR-NUVEL-1A modeliyle uyuşuyor."
tags: ["Bilim Lab", "Jeoloji", "Levha Tektoniği", "Simülasyon"]
category: "Uygulama"
---

> **Güncelleme (25 Aralık 2026):** Simülasyon genişletildi. Sıcak noktalara göre referans çerçevesi (Gripp ve Gordon 2002) ve 16 sıcak noktanın izleri, büyük depremler ve volkanlar katmanları, sekiz yeni görünüm eklendi. Dört yeni araç var: göreli hız hesaplayıcı, okyanus tabanının derinliği, ısı akısı ve manyetik şeritleri, Hawaii–İmparator zinciri ve deprem büyüklüğü ile kayma birikimi. Ayrıca 52 levhanın sıralanabilen kataloğu, deprem ve volkan tabloları, tarihçe, sık yapılan yanlışlar, olay günlüğü ve paylaşım kodu da eklendi. Doğrulama testleri 8’den 15’e çıktı.

Yer kabuğu, yılda birkaç santimetre hızla hareket eden levhalara bölünmüş. Bu simülasyon, levhaların bugünkü gerçek hızlarını dönen bir küre üzerinde gösteriyor ve zamanı ileri geri oynatmanı sağlıyor.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/02/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/02.jpg" alt="Pasifik'e bakan küre: levha sınırları, sıcak noktalara göre hız okları, Hawaii ve Güney Pasifik sıcak noktalarının turuncu izleri, büyük depremler kırmızı halkalar, volkanlar üçgenler; yan panelde Pasifik levhasının hızı 96,5 mm/yıl kuzeybatı" loading="lazy"><figcaption>“Sıcak nokta izleri” görünümü: sorguçlar sabit, Pasifik levhası yılda yaklaşık 10 cm kuzeybatıya gidiyor; turuncu çizgiler son 30 milyon yılın izleri</figcaption></figure>
</div>

### Neler var

- **Gerçek veri:** 52 levha ve 5824 sınır parçası (Bird 2003, PB2002). Sınırlar türüne göre ayrılmış: ıraksak (okyanus ortası sırtı, rift), yakınsak (dalma-batma, çarpışma) ve transform fay.
- **Zamanda yolculuk:** −100 ile +250 milyon yıl arası. Atlantik açılırken bugünden sonra oluşan yeni okyanus kabuğu ayrı renkte gösterilir.
- **Altı referans çerçevesi:** net dönmesiz, Avrasya, Afrika, Kuzey Amerika, Pasifik ya da sıcak noktalar sabit.
- **Katmanlar:** levha sınırları, hız okları, levha renkleri, şehirler, 33 büyük deprem, 30 volkan, 16 sıcak nokta ve zamanla uzayan izleri.
- **Küreye dokun:** Dokunulan noktanın levhası, hızı, yönü, Euler kutbu, en yakın sınırı, yakındaki büyük deprem ve volkan.
- **17 görünüm:** Anadolu ve Ege, Türkiye depremleri, Atlantik, Hindistan–Asya, San Andreas, Ateş Çemberi, Japonya, And Dağları, Doğu Afrika riftı, Kızıldeniz ve Afar, İzlanda, sıcak nokta izleri, Hawaii +30 My ve zaman yolculukları.
- **Araçlar:** iki levha ve bir nokta için göreli hız, yön ve Euler kutbu; okyanus tabanının yaşa göre derinliği (yarı uzay ve GDH1), ısı akısı, litosfer kalınlığı ve GTS2012 kutup ters dönmeleriyle manyetik şeritler; Hawaii–İmparator zinciri, ölçülmüş yaşlar ve 47 milyon yıllık dirsek; fay boyutlarından moment büyüklüğü ve yedi fayda kaymanın birikme süresi.
- **Wegener kıyı uyumu:** Afrika ile Güney Amerika kıyılarını birleştiren sürgü.
- **Grafikler ve başvuru:** şehirler arası uzaklığın zamanla değişimi, en hızlı levhalar, sınır türlerine göre toplam uzunluk; sıralanabilen levha kataloğu, deprem ve volkan tabloları, sayılarla levhalar, tarihçe, sık yapılan yanlışlar. Olay günlüğü, paylaşım kodu, CSV ve görüntü indirme.

### Yöntem ve doğrulama

Her levhanın Euler dönme vektörü, sınır hızlarına en küçük kareler yöntemiyle oturtuldu; ortalama sapma 0,28 mm/yıl. Sonuçlar şöyle karşılaştırıldı:

- büyük levhaların kutupları NNR-NUVEL-1A ile 0,008–0,015 °/My içinde;
- Orta Atlantik açılması 22,6 mm/yıl;
- San Andreas Fayı 45,7 mm/yıl;
- Afrika–Güney Amerika kıyı uyumu Bullard'ın (1965) sonucuyla 1–2° içinde;
- sıcak nokta çerçevesinde Hawaii üstündeki Pasifik hızı 104 mm/yıl, 300° (Gripp ve Gordon 2002: ≈ 100 mm/yıl); Kauaʻi'nin model yaşı 5,1 My, ölçülen 5,1 My;
- 64 My yaşlı okyanus tabanı 5,30 km derinde (Parsons ve Sclater 1977), 100 My'de ısı akısı 54 mW/m² (Stein ve Stein 1992);
- 1999 Gölcük için 145 km × 20 km × 3,5 m kayma Mw 7,59 veriyor (USGS 7,6).

### Sınırlama

Geçmiş levha konumları (Pangea'nın gerçek dağılışı) modelde yok. Zaman ekseni "bugünkü hızlar hiç değişmeseydi ne olurdu" sorusunu yanıtlar; uzak zamanlarda sayfa bunu açıkça belirtir.

Veri: [PB2002, Bird 2003](https://github.com/fraxen/tectonicplates) (ODC-BY) ve Natural Earth; sıcak nokta çerçevesi [Gripp ve Gordon 2002](https://earthweb.ess.washington.edu/brown/downloads/ESS403/PapersWithInformation/PlatePoles/Grippplatemodel.pdf); depremler [USGS](https://earthquake.usgs.gov/earthquakes/search/); volkanlar [Smithsonian GVP](https://volcano.si.edu/). Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
