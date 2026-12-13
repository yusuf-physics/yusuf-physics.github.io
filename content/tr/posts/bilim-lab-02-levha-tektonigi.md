---
title: "Bilim Lab 02 · Levha Tektoniği: Kıtalar Yılda Birkaç Santimetre Yol Alıyor"
date: 2026-12-12T09:00:00+03:00
summary: "Gerçek levha sınırı verisiyle (Bird 2003, 52 levha) döndürülebilir bir küre. Zamanı ±250 milyon yıl oynat, Atlantik'in açılışını, Hindistan'ın Asya'ya çarpışını ve Anadolu'nun batıya kaçışını izle. Hesaplanan dönme kutupları NNR-NUVEL-1A modeliyle uyuşuyor."
tags: ["Bilim Lab", "Jeoloji", "Levha Tektoniği", "Simülasyon"]
category: "Uygulama"
---

Yer kabuğu, yılda birkaç santimetre hızla hareket eden levhalara bölünmüş. Bu simülasyon, levhaların bugünkü gerçek hızlarını dönen bir küre üzerinde gösteriyor ve zamanı ileri geri oynatmanı sağlıyor.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/02/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/02.jpg" alt="Döndürülebilir küre üzerinde levha sınırları ve hız okları" loading="lazy"><figcaption>Levha sınırları ve hızlar</figcaption></figure>
</div>

### Neler var

- **Gerçek veri:** 52 levha ve 5824 sınır parçası (Bird 2003, PB2002). Sınırlar türüne göre ayrılmış: ıraksak (okyanus ortası sırtı, rift), yakınsak (dalma-batma, çarpışma) ve transform fay.
- **Zamanda yolculuk:** −250 ile +250 milyon yıl arası. Atlantik açılırken bugünden sonra oluşan yeni okyanus kabuğu ayrı renkte gösterilir.
- **Beş referans çerçevesi:** net dönmesiz, Avrasya, Afrika, Kuzey Amerika ya da Pasifik sabit.
- **Küreye dokun:** Dokunulan noktanın levhası, hızı, yönü, Euler kutbu ve en yakın sınırı. Örneğin Anadolu, Avrasya'ya göre yılda yaklaşık 17–21 mm batıya hareket ediyor.
- **Görünümler:** Anadolu ve Ege, Atlantik, Hindistan–Asya, San Andreas, Ateş Çemberi.
- **Wegener kıyı uyumu:** Afrika ile Güney Amerika kıyılarını birleştiren sürgü.
- **Grafikler:** şehirler arası uzaklığın zamanla değişimi, en hızlı levhalar ve sınır türlerine göre toplam uzunluk.

### Yöntem ve doğrulama

Her levhanın Euler dönme vektörü, sınır hızlarına en küçük kareler yöntemiyle oturtuldu; ortalama sapma 0,28 mm/yıl. Sonuçlar şöyle karşılaştırıldı:

- büyük levhaların kutupları NNR-NUVEL-1A ile 0,008–0,015 °/My içinde;
- Orta Atlantik açılması 22,6 mm/yıl;
- San Andreas Fayı 45,7 mm/yıl;
- Afrika–Güney Amerika kıyı uyumu Bullard'ın (1965) sonucuyla 1–2° içinde.

### Sınırlama

Geçmiş levha konumları (Pangea'nın gerçek dağılışı) modelde yok. Zaman ekseni "bugünkü hızlar hiç değişmeseydi ne olurdu" sorusunu yanıtlar; uzak zamanlarda sayfa bunu açıkça belirtir.

Veri: [PB2002, Bird 2003](https://github.com/fraxen/tectonicplates) (ODC-BY) ve Natural Earth. Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
