---
title: "Adım Adım Mathematica: Matematik ve Fizik Uygulamaları"
date: 2026-11-30
summary: "Wolfram Mathematica'yı fizik problemleri üzerinden, yalnızca yaparak öğrenmek için kolaydan zora 50 uygulama ve 4 bitirme projesi içeren bir çalışma kitabı."
tags: ["Fizik", "Mathematica", "Hesaplamalı Fizik"]
category: "Çalışma kitabı"
pdf: "/Adim_Adim_Mathematica.pdf"
pdfPages: 94
---

Bu kitap, Wolfram Mathematica'yı uzun teori anlatımları yerine doğrudan fizik ve matematik problemleri çözerek öğrenmek isteyenler için hazırlanmış bir uygulama kitabıdır. Serbest düşmeden kuantum kuyusuna, Kepler yasalarından Lorenz kaosuna uzanan 50 uygulama, kolaydan zora sıralanmış altı seviyede ilerler. Her uygulama bir öncekinin üzerine kurulur; okuyucu kitabın sonunda kendi diferansiyel denklem çözücüsünü yazabilecek, simülasyon kurabilecek ve deney verisinden fiziksel bir sabit ölçebilecek düzeye gelir.

### Bir uygulamanın yapısı

- **Kısaca fizik:** Kullanılacak formül ve kavramın birkaç satırlık özeti.
- **Numaralı adımlar:** Her adımda yazılacak kod ve Mathematica'nın vermesi beklenen sonuç.
- **Kontrol noktası:** Sonucun fiziksel olarak anlamlı olup olmadığını sınamak için kısa bir denetim.
- **Kendin dene:** Konuyu pekiştiren 2–3 görev; çözümleri kitabın sonundaki ekte.

### Seviyeler

1. **Isınma (1–8):** Birimlerle hesap, serbest düşme, Ohm yasası, kuvvet vektörleri, eğik düzlem, karbon-14 ile yaş tayini, enerji korunumu, gerçek gezegen verileriyle Kepler'in üçüncü yasası.
2. **Görselleştirme (9–18):** Eğik atış, yay–kütle sistemi, vuru ve duran dalgalar, Doppler etkisi, mercekler, dipol alanı ve eşpotansiyel eğriler, konik yörüngeler, Lissajous eğrileri.
3. **Cebir ve analiz (19–27):** Kirchhoff yasaları, türevle hız ve ivme, Fermat ilkesinden Snell yasası, kaçış hızı, kütle merkezi ve eylemsizlik momenti, kara cisim ışıması, seri yaklaşımları.
4. **Diferansiyel denklemler (28–37):** Newton soğuma yasası, bozunma zinciri, paraşütçü, roket, sönümlü ve zorlanmış salınım, doğrusal olmayan sarkaç ve faz portresi, RC devresi, hava dirençli atış, gezegen yörüngesi simülasyonu.
5. **İleri uygulamalar (38–50):** Euler yöntemi, rastgele yürüyüş, Monte Carlo, ısı ve dalga denklemleri, sonsuz kuyu, harmonik osilatör ve çift kuyu, Fourier analizi ve Gibbs olayı, FFT, Lorenz sistemi, bağlaşık osilatörler, çift yarık, hidrojen tayfı.
6. **Bitirme projeleri (51–54):** Çift sarkaçta kaos, Newton'un top güllesi ve uydu yörüngeleri, manyetik alanda yüklü parçacık, sarkaç verisiyle yerçekimi ivmesinin ölçümü.

### Kimler için?

Mathematica'yı ilk kez kullanacak ya da temel komutları bilip fizik problemlerine uygulamak isteyen lise son sınıf, üniversite ve yüksek lisans öğrencileri için uygundur. Lise düzeyinde fizik ve temel türev–integral bilgisi yeterlidir; ileri seviyelerdeki konular gerektiğinde kısaca hatırlatılır.

### Kullanım notları

- Kitap Mathematica 15 esas alınarak hazırlanmıştır; komutların büyük çoğunluğu önceki sürümlerde de çalışır.
- Her uygulamaya yeni bir not defterinde ya da önce `` Clear["Global`*"] `` komutunu çalıştırarak başlamak, önceki tanımların yeni hesaplara karışmasını önler.
- Bazı sembolik sonuçlar ekranda kitaptakinden farklı ama eşdeğer bir biçimde görünebilir; grafikler ise ekranda elde edilecek görüntünün yaklaşık çizimleridir.

> **Yöntem notu:** Kitap bir yapay zekâ asistanı (Claude) yardımıyla hazırlanmıştır. Kitaptaki "beklenen sonuç" çıktıları ve grafikler doğrudan Mathematica'dan alınmamıştır. Aynı hesaplar Python (NumPy, SciPy, SymPy) ile bağımsız olarak yapılmış, sembolik sonuçların bir kısmı da açık kaynaklı Wolfram Dili yorumlayıcısı Mathics ile karşılaştırılmıştır. Ekranınızda kitaptakinden gerçekten farklı bir sonuç görürseniz [e-posta](mailto:aktass.yumufus@gmail.com) ile bildirebilirsiniz.
