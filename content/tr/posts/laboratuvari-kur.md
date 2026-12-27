---
title: "Laboratuvarı Kur"
date: 2026-12-27T15:30:00+03:00
summary: "Bir fizik laboratuvarını sıfırdan kurduğun 3 boyutlu oyun: 67 cihazı parça parça birleştir, kablola, ölç, boz ve onar. Elektronik tarafında tek transistörden çalışan bir bilgisayara, radara ve uyduya ilerle."
tags: ["Deneysel Fizik", "Elektronik", "Kuantum Metroloji", "Oyun"]
category: "Oyun"
oyun: true
oyunLink: "/cihaz-lab/"
oyunGorsel: "/onceki/ekran/cihaz-lab.jpg"
oyunSayilar:
  - {sayi: "67", ad: "cihaz"}
  - {sayi: "202", ad: "ölçüm ve süreç"}
  - {sayi: "25", ad: "devre projesi"}
  - {sayi: "10", ad: "sistem kartı"}
  - {sayi: "50", ad: "bağıntı"}
  - {sayi: "30", ad: "görev"}
bolumler:
  - ad: "Cihaz atölyesi"
    link: "/cihaz-lab/#atolye"
    gorsel: "/onceki/ekran/cihaz-lab-mbe.jpg"
    metin: "LabSuite’teki 67 cihazı parça parça kur, vidasını sık, doğru kabloyu seç, 202 ölçümden birini al."
  - ad: "Arıza avı"
    link: "/cihaz-lab/#ariza-avi"
    gorsel: "/onceki/ekran/cihaz-lab-ariza.jpg"
    metin: "Meslektaşın cihazı bozuk bıraktı. Eğriye bak, sinyal yolunu düşün, süre bitmeden arızayı bul."
  - ad: "Serbest tezgah"
    link: "/cihaz-lab/#tezgah"
    gorsel: "/onceki/ekran/cihaz-lab-tezgah.jpg"
    metin: "57 parçayla kendi deneyini tasarla: Rabi salınımı, ST-FMR, zaman çözümlü MOKE, NV elmas, tek foton."
  - ad: "Devre tezgahı"
    link: "/cihaz-lab/#devre"
    gorsel: "/onceki/ekran/cihaz-lab-devre.jpg"
    metin: "LED’den başla; transistörden kapıya, SRAM hücresine ve kendi lock-in yükselticine ulaş."
  - ad: "Sistem kartı"
    link: "/cihaz-lab/#kart"
    gorsel: "/onceki/ekran/cihaz-lab-kart.jpg"
    metin: "Programını yazdığın 8 bitlik bilgisayar, telefon, otomobil radarı, küp uydu, EKG ve drone."
  - ad: "Bağıntılar"
    link: "/cihaz-lab/#bagintilar"
    gorsel: "/onceki/ekran/cihaz-lab-baginti.jpg"
    metin: "Bragg’dan transmona 50 bağıntı. Sürgüyü oynat, sonucu ve eğriyi anında gör."
  - ad: "Görevler ve bilgi turu"
    link: "/cihaz-lab/#gorevler"
    gorsel: "/onceki/ekran/cihaz-lab-gorev.jpg"
    metin: "Puan topla, unvan atla; parça ve arıza tablolarından on soruluk tura gir."
---

Laboratuvardaki cihazların içinde ne var, parçalar neden o sırayla takılır, biri eksik ya da gevşek kalırsa ölçüm nasıl bozulur? Bu oyunda cihazı kendin kurar, vidasını sıkar, kablosunu seçer ve ölçümü başlatırsın.

<div class="app-actions">
<a class="pdf-card" href="/cihaz-lab/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M8 15h8"/></svg></span>
  <span class="pdf-text"><strong>Oyunu aç</strong><small>Tarayıcıda çalışır · Telefon ve bilgisayar</small></span>
</a>
</div>
<div class="app-shots">
  <figure><img src="/onceki/ekran/cihaz-lab.jpg" alt="MOKE manyetometresi ve histerezis döngüsü" loading="lazy"><figcaption>MOKE manyetometresi ve histerezis döngüsü</figcaption></figure>
  <figure><img src="/onceki/ekran/cihaz-lab-tezgah.jpg" alt="Serbest tezgah: Rabi salınımı" loading="lazy"><figcaption>Serbest tezgah: Rabi salınımı</figcaption></figure>
  <figure><img src="/onceki/ekran/cihaz-lab-devre.jpg" alt="Altı transistörlü SRAM hücresi" loading="lazy"><figcaption>Altı transistörlü SRAM hücresi</figcaption></figure>
</div>

### LabSuite ile bağı

Oyundaki 67 cihaz, laboratuvar için yazdığım [LabSuite](/posts/labsuite/) arayüzünden geliyor. Parçaların görevleri, kullanım kılavuzları, arıza tabloları ve güvenlik notları oradan alındı. Ölçüm eğrileri de LabSuite’in fizik modelleriyle hesaplandı: ayarı değiştirdiğinde eğri, modelin söylediği gibi değişir. Bir parçayı söktüğünde ya da gevşek bıraktığında oyun bu eğriyi bozar.

### Neler var

- **Cihaz atölyesi:** Seyreltmeli buzdolabı, PPMS, MOKE, VNA, MBE, sputter, SEM, TEM, XPS, XRD, EBL ve ötekiler. Her birinde 3 boyutlu parçalar, tork ayarı, on altı tür kablo ve LabSuite ölçümleri.
- **Arıza avı:** Gizli arızalı cihaz, sınırlı süre. Sinyalin nasıl bozulduğu, nereye bakacağını söyler. Her gün herkese aynı “günün arızası” çıkar.
- **Serbest tezgah:** Oyunun tanıdığı 20 deney; sinyal gerçekten ulaşıyorsa sonuç eğrisi çıkar.
- **Devre tezgahı:** Gerçek zamanlı devre çözücü, üç kanallı osiloskop, spektrum ve Bode ölçümü. Bileşenler yanar, sigorta atar.
- **Sistem kartı:** Her hattın konnektörü, düzeyi ve tasarım uyarısı yazar. Yanlış gerilim çipi yakar.
- **Bağıntılar:** Kriyojenikten litografiye 50 hesaplayıcı.

### Sınırları

Benzetimler sadeleştirilmiştir: eğilimler ve büyüklük mertebeleri gerçekçidir, ayrıntılar idealdir. Bilgiler eğitim amaçlıdır; gerçek cihazda üreticinin kılavuzu ve laboratuvarın kuralları geçerlidir. İlerleme yalnız kullandığın tarayıcıda saklanır.

3B çizim [three.js](https://threejs.org) (MIT lisansı) ile yapılır. Bu oyun yapay zekâ (Claude) yardımıyla hazırlanmıştır.
