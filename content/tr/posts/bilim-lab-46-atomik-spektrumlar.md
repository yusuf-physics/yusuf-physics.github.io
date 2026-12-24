---
title: "Bilim Lab 46 · Atomik Spektrumlar: Her Elementin Işıktaki Parmak İzi"
date: 2026-12-25T01:10:00+03:00
summary: "NIST atom verileriyle 29 elementin salma ve soğurma tayfı: gaz tüpleri, alev testleri, Kirchhoff deneyi, Güneş ve yıldızlar. Saha ve Boltzmann dengesi, Voigt çizgi profili, ışınım aktarımı ve CIE renk. Hidrojen atomu (Bohr, Dirac ince yapısı, döteryum), Grotrian diyagramları, eğri büyümesi, yıldız sınıfları, ızgara ve prizma tasarımı, Doppler kayması ve gizemli örnek oyunu. 24 testle sınandı."
tags: ["Bilim Lab", "Kimya", "Fizik", "Spektroskopi", "Simülasyon"]
category: "Uygulama"
math: true
---

Bir sodyum lambasının ışığını prizmadan geçirince tek bir sarı çizgi görürsün; cıva lambası mor, mavi ve yeşil çizgiler verir; Güneş'in sürekli tayfı ise yüzlerce karanlık çizgiyle kesilir. Her element yalnızca kendi dalga boylarında ışık yayar ve soğurur. Kirchhoff ve Bunsen 1860'ta bu “barkodlarla” sezyumu ve rubidyumu buldular, 1868'de helyum Dünya'da bulunmadan önce Güneş'in tayfında görüldü. Bu laboratuvarda çizgileri NIST'in gerçek atom verilerinden hesaplıyoruz: element ekleyebilir, sıcaklığı, yoğunluğu ve hızı değiştirebilir, gazı sıcak bir ışığın önüne koyabilir ve çizgilerin neden parlak ya da karanlık, ince ya da kalın göründüğünü adım adım izleyebilirsin.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/46/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/46.jpg" alt="Güneş tayfı: üstte 380–700 nm arası renkli tayf şeridi ve karanlık çizgiler, altında şiddet–dalga boyu grafiği; Fraunhofer harfleri K, H, h, G, F, b, E, D, C ve çizgi etiketleri; yan panelde seçilen sodyum D₂ çizgisinin geçiş bilgileri ve Güneş bileşimindeki elementler" loading="lazy"><figcaption>“Güneş” hazırı: 4700 K'lik çizgi katmanı 5772 K'lik sürekli tayfın önünde; seçilen Na 588,995 nm çizgisinin optik kalınlığı yaklaşık 10 000, ortası doymuş</figcaption></figure>
</div>

### Neler var

- **Tayf ölçer:** renkli tayf şeridi ve kalibre şiddet grafiği (doğrusal, logaritmik, normalize). Sürükleyerek yakınlaştırma; bir çizgiye tıklayınca hangi atomun hangi iki düzeyi arasında oluştuğu, A katsayısı, osilatör şiddeti, optik kalınlığı ve eşdeğer genişliği. Katmanlar: çizgi etiketleri, elementlerin referans cetveli, kara cisim eğrisi, göz duyarlılığı, Fraunhofer harfleri.
- **Kaynaklar ve denetimler:** gaz tüpü, alev, sıcak cisim önünde gaz ve yıldız. Periyodik tablodan 29 element (döteryum dahil) eklenip karıştırılır. Sıcaklık, ayrı elektron (uyarılma) sıcaklığı, kolon yoğunluğu, elektron yoğunluğu, bakış doğrultusundaki hız, türbülans, çarpışma sıklığı, arka plan sıcaklığı ve tayf ölçerin çözünürlüğü ayarlanır. Sıcaklık, hız (çift yıldız), yoğunluk ve elektron yoğunluğu taraması oynatılabilir.
- **13 hazır durum:** sodyum ve cıva lambaları, neon tabela, hidrojen tüpü, alev testleri, sezyumun keşfi (1860), Kirchhoff deneyi (1859), Güneş, Vega, Betelgeuse, Hα ince yapısı, döteryum (Urey 1932) ve helyumun keşfi (1868).
- **Grafikler:** gözün gördüğü renk (CIE 1931 diyagramı), seçili elementin iyonlaşma kesirleri (Saha) ve seçili çizginin gerçek ve tayf ölçerde görünen profili.
- **Gizemli örnek:** rastgele 2–4 elementten oluşan bir gaz; çizgileri referans cetveliyle karşılaştırıp içindekileri bul.
- **Araçlar:** hidrojen benzeri atomlar (H, D, T, He⁺, Li²⁺, pozitronyum, müonyum; diziler, Dirac ince yapısı); 12 atomun NIST düzeyleriyle Grotrian diyagramı ve sıcaklığa göre düzey nüfusları; eğri büyümesi ve çizgi profili; Saha–Boltzmann ile yıldız sınıfları ve O'dan M'ye tayf şeritleri; kırınım ağı ve prizma tasarımı (ayırma gücü); Doppler kayması (Jüpiter'in Güneş'e etkisinden 3C 273 kuasarına).
- **Başvuru:** sıralanabilen element kataloğu (iyonlaşma enerjisi, güçlü çizgiler, alev rengi, Güneş bolluğu), Fraunhofer çizgileri, gündelik ışık kaynakları, birim dönüştürücü, sabitler, tarihçe, sık yapılan yanlışlar ve güvenlik rehberi. 11 bölümlük teori, 9 “Kendin dene” sorusu, paylaşım kodu, CSV ve görüntü indirme.

### Model

Gaz, sıcaklığı düzgün tek bir katmandır. Arkadan gelen ışık $I_0$ ve gazın optik kalınlığı $\tau(\lambda)$ ile ışınım aktarımı Kirchhoff'un üç yasasını birlikte verir:

$$I(\lambda) = I_0(\lambda)\,e^{-\tau(\lambda)} + B_\lambda(T)\left(1-e^{-\tau(\lambda)}\right).$$

İyon kesirleri Saha denkleminden, düzey nüfusları Boltzmann dağılımından bulunur; bölüşüm fonksiyonları NIST düzeylerinden 1500–50 000 K arasında tablolandı:

$$\frac{N_{i+1}n_e}{N_i} = 2\frac{U_{i+1}}{U_i}\left(\frac{2\pi m_e kT}{h^2}\right)^{3/2}e^{-\chi/kT},\qquad \frac{N_i}{N}=\frac{g_i e^{-E_i/kT}}{U(T)}.$$

Her çizginin optik kalınlığı osilatör şiddetiyle orantılıdır, $\tau(\lambda) = N_i \dfrac{\pi e^2}{4\pi\varepsilon_0 m_e c}\,f\,\dfrac{\lambda^2}{c}\,\phi(\lambda)\,(1-e^{-hc/\lambda kT})$. Profil $\phi$, Doppler (Gauss) ve doğal ile çarpışma (Lorentz) genişliklerinin katlaması olan Voigt fonksiyonudur ve Humlíček (1982) algoritmasıyla hesaplanır. Hidrojen çizgilerine Parigger ve arkadaşlarının (2019) ölçümlerinden Stark genişlemesi eklenir. Örtüşen çizgiler ince bir ızgarada birlikte çözülür, sonra tayf ölçerin Gauss biçimli ayırma gücüyle katlanır. Hidrojen benzeri atomlarda Dirac formülü ve indirgenmiş kütle kullanılır:

$$E_{nj} = \mu c^2\left\{\left[1+\left(\frac{Z\alpha}{n-\delta}\right)^2\right]^{-1/2}-1\right\},\qquad \delta = j+\tfrac12-\sqrt{(j+\tfrac12)^2-Z^2\alpha^2}.$$

### Doğrulama

- **Hidrojen:** Hα 3d₅/₂ → 2p₃/₂ bileşeni havada 656,2852 nm, NIST ile aynı; Hβ 486,1361 nm (NIST 486,1362); Balmer sınırı 364,60 nm; döteryum kayması 0,179 nm (Urey 1932); He⁺ 4 → 3 çizgisi 468,58 nm; pozitronyum 1S–2S 243,0 nm.
- **Atom verisi:** hava düzeltmesiyle Na D₂ 588,9951 nm (NIST 588,9950); A katsayısından hesaplanan f(D₂) = 0,641 (NIST 0,640).
- **Işınım:** Wien sabiti 2,8978 mm K; Stefan–Boltzmann oranı 1,0000; optik kalın gazda çizgi merkezi B(T)'ye tam eşit; gaz ile arka plan aynı sıcaklıktayken çizgiler kayboluyor; ince gazın yaydığı toplam enerji Σ S·B ile %0,04 içinde aynı.
- **Çizgi profili:** Voigt fonksiyonu sayısal katlamayla 5 basamak aynı; eğri büyümesi zayıf çizgide W = S, sönüm bölgesinde √(2SΓ) sınırına iniyor.
- **Saha ve yıldızlar:** P_e = 20 N/m²'de hidrojenin yarısı 9556 K'de iyonlaşıyor (ders kitabı ≈ 9600 K); Balmer çizgileri en güçlü 9875 K'de (A0 yıldızları, [Rochester ders notu](https://astro.pas.rochester.edu/~forrest/A241/handout06.pdf) ≈ 9500 K). Güneş hazırında eşdeğer genişlikler Na D₂ 0,084, Hβ 0,36, Mg b₁ 0,14 nm; gözlenen değerler 0,075, 0,37 ve 0,16 nm.
- **Renk ve optik:** eşit enerjili tayf (0,333; 0,333); sodyum alevi (0,570; 0,429), 589 nm tayf rengi (0,569; 0,430). Na D ikilisi için gereken R = 987; N-BK7 camında n_d = 1,5168 (SCHOTT). Hα'da 30 km/s'lik Doppler kayması 0,0657 nm. 24 testin hepsi sayfanın içinden de çalıştırılabilir.

Kaynaklar: [NIST Atomik Spektrum Veri Tabanı](https://physics.nist.gov/PhysRefData/ASD/lines_form.html), Güneş bileşimi için [Asplund ve ark. 2009](https://arxiv.org/abs/0909.0948), CIE 1931 renk eşleme fonksiyonları ([colour-science](https://github.com/colour-science/colour)), Stark genişliği için [Harilal ve ark. derlemesi](https://arxiv.org/abs/2201.08783).

### Basitleştirmeler

Gaz tek sıcaklıklı, düzgün bir katmandır ve yerel ısıl denge varsayılır. Gaz tüplerinde nüfuslar gerçekte Boltzmann'a uymaz; burada ayrı bir elektron (uyarılma) sıcaklığıyla yaklaşıklanır. Yıldızlar ve Güneş için bu, Schuster–Schwarzschild'in “ters çevirme katmanı” modelidir: tayf nitel olarak doğrudur ama eşdeğer genişlikler gerçek bir atmosfer modelinden hesaplanmadığı için birkaç kat sapabilir. Moleküller (alevlerde CaOH, SrOH, BaOH; Güneş'te CH; Dünya atmosferinde O₂; soğuk yıldızlarda TiO) ve H⁻ sürekli soğurması yoktur. Bu yüzden kalsiyum ve stronsiyum alevleri gerçekteki tuğla kırmızısı yerine atom çizgilerinin mor ve mavi rengini verir. Yalnızca izinli çizgiler vardır: kutup ışığının yeşil oksijen çizgisi gibi yasak çizgiler yoktur. Her türün yalnızca en güçlü 8–75 çizgisi (toplam yaklaşık 1840) tutuldu. Hidrojenin Stark profili Lorentz biçimiyle yaklaşıklanır.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
