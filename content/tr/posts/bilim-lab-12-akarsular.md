---
title: "Bilim Lab 12 · Akarsular ve Erozyon: Vadiler, Menderesler, Tortu"
date: 2026-12-16T01:05:00+03:00
summary: "Tektonik yükselmenin kaldırdığı araziyi akarsuların milyonlarca yılda oymasını izle: dallanan akarsu ağı, drenaj havzaları, iç bükey nehir profili. Kıvrılıp mendere gölleri bırakan bir nehir ve hangi tanenin hangi hızda taşındığını gösteren tortu diyagramı."
tags: ["Bilim Lab", "Coğrafya", "Jeomorfoloji", "Akarsu", "Simülasyon"]
category: "Uygulama"
math: true
---

Yağmur suyu yokuş aşağı akar, birleşir ve aktığı yeri aşındırır. Dağları yükselten tektonik kuvvetlerle onları oyan akarsular arasındaki bu yarış, milyonlarca yılda dallanan vadileri, iç bükey nehir profillerini ve kıvrıla kıvrıla yer değiştiren menderesleri yaratır. Bu simülasyonda üçünü de birkaç basit kuraldan doğarken izleyebilirsin.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/12/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/12.jpg" alt="Gölgeli kabartma haritası: yükselen arazide dallanan mavi akarsu ağı ve kırmızıyla seçilmiş, denize akan ana akarsu" loading="lazy"><figcaption>1 milyon yıl sonra: akarsu ağı yaylayı geriye doğru oyuyor</figcaption></figure>
</div>

### Neler var

- **Yer şekli modeli:** 64 × 40 km'lik bir arazi her yıl yükselir, akarsular onu aşındırır. Dallanan ağ, vadiler ve sırtlar kendiliğinden ortaya çıkar. Yükselme, kayanın aşınabilirliği, yağış, iç bükeylik ve yamaç kayması ayarlanabilir.
- **Katmanlar:** gölgeli kabartma, drenaj havzaları ve aşınma hızı. Denizin tek kenarda olduğu ya da her yönde olduğu (ada) iki düzen.
- **Akarsu seçme:** haritada bir noktaya tıkla; oradan denize akan su yolu seçilir.
- **Grafikler:** seçili akarsuyun boyuna profili ve kararlı durumda beklenen profil, eğim–alan ilişkisi, Strahler dereceleri ve çatallanma oranı.
- **Menderesler:** neredeyse düz bir kanal kıvrılır, kıvrımlar aşağı akıma göç eder, boyunları kopunca mendere gölleri kalır. Kıvrımlılık ve kıvrım dalga boyu ölçülür.
- **Tortu taşınması:** tane boyu ve akıntı hızına göre bir tanenin tabanda mı kalacağı, sürükleneceği mi yoksa askıda mı taşınacağı; Hjulström diyagramının fiziğe dayalı bir biçimi.

### Yöntem ve doğrulama

Arazi, akarsu güç yasası ve yamaç difüzyonuyla değişiyor:

$$\frac{\partial z}{\partial t} = U - K A^m S^n + D\nabla^2 z$$

Akarsu terimi Braun ve Willett'in (2013) örtük yöntemiyle çözülüyor.

- **Kararlı profil:** tek boyutlu bir akarsuda sayısal profil, analitik çözümle aynı (sapma %0,01'in altında).
- **Eğim–alan yasası:** iki boyutlu arazi kararlı duruma ulaşınca akarsu hücrelerinde ölçülen üs −0,499 (beklenen −θ = −0,5). Diklik indeksi log k = 1,999 (beklenen log(U/K) = 2).
- **Kararlı durum:** ortalama aşınma hızı yükselmeye eşit (oran 1,000).
- **Akarsu ağı:** Horton çatallanma oranı 4,25 (doğal ağlarda 3–5). Hack üssü 0,64 (Hack'in 1957'de ölçtüğü 0,6).
- **Menderes:** kıvrımlılık 1,01'den 2,74'e çıkıyor ve mendere gölleri oluşuyor. Kıvrım dalga boyu kanal genişliğinin yaklaşık 10 katı (doğada 10–14).
- **Tortu:** Shields eşiği 1 mm kumda 0,031, 10 mm çakılda 0,056. 1 mm kum 1 m derin suda 0,46 m/s'de harekete geçiyor; Hjulström diyagramıyla aynı mertebe.

### Basitleştirmeler

Yağış ve kaya her yerde aynı alındı. Aşınan malzemenin yeniden birikmesi, heyelanlar ve buzullar modelde yok; göller anında tortuyla dolmuş sayılıyor. Ağ 500 metrelik hücrelerle çözülüyor, yani tek tek dereleri değil genel deseni gösteriyor. Menderes modelinin zamanı boyutsuz ve gerçek bir nehre ayarlanmadı. İnce tanelerdeki yapışkanlık eşiği yaklaşık çizildi.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
