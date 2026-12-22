---
title: "Bilim Lab 42 · Ay Evreleri, Tutulmalar ve Mevsimler: Güneş, Dünya ve Ay'ın Geometrisi"
date: 2026-12-23T01:00:00+03:00
summary: "Güneş'in ve Ay'ın gerçek konumlarını saniye hassasiyetle hesaplayan bir gökyüzü laboratuvarı: Ay'ın evreleri, gölgesinin Dünya'da izlediği yol, Türkiye'den geçen tutulmalar, Saros döngüsü, mevsimler ve gün uzunluğu. Eksen eğikliğini ya da Ay'ın yörüngesini değiştirip başka bir Dünya'yı dene."
tags: ["Bilim Lab", "Astronomi", "Tutulma", "Simülasyon"]
category: "Uygulama"
math: true
---

Ay'ın evreleri, Güneş ve Ay tutulmaları ve mevsimler aynı geometriden doğar: eğik bir eksen, birbirine 5 derece eğik iki yörünge düzlemi ve bu düzlemlerin kesiştiği düğüm çizgisi. Bu laboratuvar Güneş'in ve Ay'ın konumlarını gökbilimcilerin kullandığı kuramlarla hesaplar ve NASA'nın tutulma kataloğuyla sınar. Böylece 1999 Elazığ tutulmasının saniyesini, bu akşam hilalin İstanbul'dan nasıl göründüğünü ya da Thales tutulmasının gölgesinin Anadolu'da nereye düştüğünü görebilirsin. Sonra ekseni yatırıp, Ay'ın yörüngesini düzleştirip ya da Ay'ı uzaklaştırıp başka bir Dünya'da neler olacağını deneyebilirsin.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/42/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/42.jpg" alt="29 Mart 2006 tam güneş tutulması Manavgat'tan: siyah Ay diski Güneş'i tamamen örtmüş, çevresinde korona; yanda Dünya'nın gölgesi ve yan panelde Ay'ın yaşı, uzaklığı ve gün doğumu–batımı saatleri" loading="lazy"><figcaption>29 Mart 2006, 13:57, Manavgat: tam evre 3 dakika 44 saniye sürüyor</figcaption></figure>
</div>

### Neler var

- **Dört görünüm:** uzaydan Dünya–Ay sistemi (döndürülebilir 3B sahne, düğüm çizgisi, gölge konileri, Ay'ı ya da Dünya'yı yörüngesinde sürükleyerek zamanı ilerletme, Güneş çevresinde Dünya ve mevsim noktaları); gözlemcinin gökyüzü (ufuk, Güneş, aydınlık kenarı doğru yöne bakan Ay, ekliptik, gök ekvatoru, günlük yollar, parlak yıldızlar, alacakaranlık renkleri); dünya haritası (gece ve alacakaranlık bölgeleri, Güneş'in ve Ay'ın tepede olduğu noktalar, tutulma gölgesinin büyüklük haritası, tam ya da halkalı tutulma yolu ve sınırları, Türkiye sınırı); tutulma yakın planı (gözlemcinin gördüğü Güneş ve Ay ile Dünya'nın gölgesinde ilerleyen Ay).
- **Zaman:** saat, gün ve hız düğmeleri; sonraki ya da önceki yeni aya, dolunaya, dördüne, Güneş ve Ay tutulmasına, buradan görülen tutulmaya, ekinoks ve gündönümüne, yerberiye, düğüm geçişine, gün doğumuna ve batımına atlama; Türkiye saati, UT ya da yerel güneş saati.
- **Gözlemciler:** 38 şehirlik katalog, haritaya tıklayarak en çok 10 gözlemci; her biri için gün doğumu–batımı, alacakaranlıklar, Ay'ın doğuşu ve batışı, öğle yüksekliği ve yerel tutulma koşulları (temas anları, büyüklük, örtme oranı, tam evrenin süresi).
- **Model Dünya:** eksen eğikliği (0–90°), Dünya yörüngesinin dışmerkezliği, günberinin yönü, Ay yörüngesinin eğikliği, uzaklığı ve dışmerkezliği; düğümlerin ve yerberinin dönüşünü durdurma.
- **18 hazır senaryo:** 1999 Elazığ, 2006 Manavgat, 2027 Luksor, 2026 İspanya–İzlanda, 2024 Kuzey Amerika, 2023 halkalı tutulma, 7 Eylül 2025 ve 3 Mart 2026 ay tutulmaları, gündönümleri ve ekinoks, süper ay, yeni hilal, MÖ 585 Thales tutulması, eğiksiz Dünya, Uranüs gibi yatık Dünya ve eğik olmayan bir Ay yörüngesi.
- **Araçlar:** 200 yıla kadar tutulma bulucu (türe ve gözlemciye göre süzme, gamma–yıl grafiğinde Saros dizileri); enlem ve güne göre güneşlenme haritası ve Milankoviç ayarları; aylık Ay takvimi, yerberi ve yeröte, yeni hilalin Yallop ölçütüyle görülebilirliği; Güneş'in ve Ay'ın yıl boyu görünür boyları ve gölge konisinin boyu.
- **Başvuru:** gerçek değerler, beş farklı ay türü ve döngüler, 1900–2100 arasında Türkiye'den geçen 11 merkezî tutulma, Thales'ten Eddington'a tarihçe, sık yapılan yanlışlar, tutulmaya güvenle bakma rehberi (ISO 12312-2) ve formül kartı. Teori, 8 “Kendin dene” sorusu, olay günlüğü, geri alma, paylaşım kodu, CSV ve görüntü indirme.

### Model

Güneş'in konumu VSOP87 kuramının kısaltılmış serisiyle, Ay'ınki ELP-2000/82'nin 120 terimlik sürümüyle (Meeus, *Astronomical Algorithms*) hesaplanır; nütasyon, ışık sapması, Dünya'nın basıklığı, Ay paralaksı ve atmosferik kırılma hesaba katılır. Ay'ın aydınlanan kısmı Güneş–Ay–Dünya açısından bulunur:

$$k = \frac{1+\cos i}{2}$$

Güneş tutulmaları, Güneş–Ay doğrultusuna dik temel düzlemde (Bessel yöntemi) çözülür. Ay'ın bu düzlemdeki konumu $(x, y)$, yarıgölge ve tam gölge konilerinin yarıçapları $L_1$, $L_2$ ve gözlemcinin düzlemdeki konumu $(\xi, \eta)$ ise yerel büyüklük

$$m = \frac{L_1 - \sqrt{(x-\xi)^2 + (y-\eta)^2}}{L_1 + L_2}$$

olur. Ay tutulmalarında Dünya'nın gölgesi NASA kataloğundaki Danjon yöntemiyle, atmosfer için %1 büyütülerek hesaplanır. Günlük güneşlenme $Q = (S_0/\pi)(a/r)^2(H_0\sin\varphi\sin\delta + \cos\varphi\cos\delta\sin H_0)$ ile bulunur. Saatler ile düzgün akan zaman arasındaki fark ΔT, Espenak–Meeus polinomları ve 1955–2024 gözlemleriyle verilir.

### Doğrulama

- **Meeus'un çözülmüş örnekleri:** Güneş'in boylamı 0,13″, Ay'ınki 0,001″ ve uzaklığı 0,02 km farkla; yıldız zamanı ve aydınlanma oranı tam.
- **2026 takvimi:** 50 Ay evresinin zamanı ABD Deniz Rasathanesi'nin listesiyle ortalama 0,4 dakika, ekinoks ve gündönümleri en çok 0,5 dakika farklı. İstanbul'da gün doğumu ve batımı 0,5 dakikanın altında tutuyor.
- **NASA tutulma kataloğu, 1901–2100:** 452 Güneş tutulmasının hepsi bulunuyor; türlerin ve Saros numaralarının hepsi doğru, fazladan tutulma yok. En büyük tutulma anı ortalama 6 saniye, gamma 0,0003, büyüklük 0,003 farkla. 457 Ay tutulmasından 456'sı bulunuyor, en büyük an farkı 15 saniye.
- **Tam evre süreleri:** 1999, 2006, 2023, 2024, 2026 ve 2027 tutulmalarında en uzun süre NASA'yla en çok 0,6 saniye farklı. MÖ 585 Thales tutulmasının gamma ve büyüklük değerleri NASA'yla aynı.
- **Analitik sınamalar:** eğiksiz Dünya'da gün uzunluğu 12,22 saat (formül 12,22); Saros'u oluşturan üç dönem 6585,32, 6585,36 ve 6585,54 gün.

### Basitleştirmeler

Seriler kısaltılmıştır; bu, tutulma anlarında birkaç saniyelik, tutulma yolunun sınırlarında birkaç kilometrelik farka karşılık gelir. Ay'ın kenarındaki dağlar hesaba katılmaz. Yarıgölgeye zar zor değen bir Ay tutulması (2027 Temmuz) eşik altında kalır; 2015 Nisan tutulması NASA'da kıl payı tam, burada kıl payı parçalı çıkar. ΔT, 2050'den sonrası ve 1600 öncesi için tahminidir. Model Dünya'da Güneş ve Ay basit Kepler yörüngelerindedir; Ay'ın gerçek hareketindeki birkaç derecelik düzensizlikler yoktur.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
