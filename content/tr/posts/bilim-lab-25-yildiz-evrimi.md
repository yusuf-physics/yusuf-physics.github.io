---
title: "Bilim Lab 25 · Yıldız Evrimi ve HR Diyagramı: Bir Yıldızın Bütün Hayatı Tek Bir Çizgide"
date: 2026-12-19T14:30:00+03:00
summary: "0,1 ile 40 Güneş kütlesi arasında bir yıldız seç; doğuşundan beyaz cüce, nötron yıldızı ya da kara delik olarak sonuna kadar Hertzsprung–Russell diyagramında izle. Gerçek MESA modelleri (MIST), iç yapı, yıldız kümeleri ve gizemli bir kümenin yaşını tahmin etme oyunu."
tags: ["Bilim Lab", "Fizik", "Yıldız evrimi", "Simülasyon"]
category: "Uygulama"
math: true
---

Yıldızları yüzey sıcaklığına ve ışıtma gücüne göre bir diyagrama yerleştirince rastgele bir bulut değil, belirgin şeritler çıkar: yıldızların çoğu ana kolda durur, üstte devler, altta beyaz cüceler vardır. Bunun nedeni, her yıldızın hayatı boyunca bu diyagramda belirli bir yol izlemesidir ve yolu büyük ölçüde başlangıç kütlesi belirler. Bu simülasyonda bir kütle seçip o yolu baştan sona izleyebilir, sonra yüzlerce yıldızı birlikte yaşlandırıp bir yıldız kümesinin yaşını kendin ölçebilirsin.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/25/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/25.jpg" alt="Koyu zeminli HR diyagramı: üstte O'dan M'ye tayf sınıfları, çapraz kesikli sabit yarıçap çizgileri, gri sıfır yaş ana kolu ve Rigel, Betelgeuse, Sirius B, Proxima Centauri gibi bilinen yıldızlar; 1 Güneş kütleli yıldızın izi ana koldan kırmızı dev koluna çıkmış, yıldız turuncu bir nokta. Sağda yıldızın logaritmik boyutlu turuncu görünümü, helyum çekirdekli iç yapısı ve ışıtma gücü, yarıçap, sıcaklık okumaları" loading="lazy"><figcaption>Güneş kütleli yıldız 11,3 milyar yaşında kırmızı dev kolunda: 711 L☉, 72,6 R☉, 3497 K; çekirdek dejenere helyum, hidrojen kabukta yanıyor</figcaption></figure>
</div>

### Neler var

- **HR diyagramı:** sıcaklık sola doğru artar; tayf sınıfları, sabit yarıçap çizgileri, sıfır yaş ana kolu ve kaynaklı değerleriyle 12 gerçek yıldız (Güneş, Sirius A ve B, Vega, Rigel, Betelgeuse, Antares, Proxima Centauri…).
- **Tek yıldız:** 0,1–40 Güneş kütlesi. Hayashi ve Henyey izleri, ana kol, alt dev, kırmızı dev kolu, helyum parlaması, kırmızı kümelenme, mavi döngü, AGB ve termal atımlar, gezegenimsi bulutsu, beyaz cüce soğuması; ağır yıldızlarda üstdev, Wolf–Rayet, süpernova, nötron yıldızı ya da kara delik. Evre adımlarıyla ya da gerçek zamanla oynatılabilir.
- **Yıldızın kendisi:** kara cisim renginde, logaritmik boyutta görünüm (Güneş, Dünya ve 1 AU halkalarıyla) ve kütle koordinatında iç yapı: hidrojen zarf, helyum ve karbon–oksijen çekirdek, konvektif bölgeler, yanan kabuklar.
- **Grafikler:** ışıtma gücü, yarıçap ve sıcaklığın evrelere göre değişimi; Kippenhahn benzeri iç yapı diyagramı; merkez yoğunluğu–sıcaklığı düzlemi (dejenerelik ve tutuşma sınırları); ana kol ömrü–kütle ilişkisi; ömrün evrelere dağılımı.
- **Küme kipi:** Kroupa ya da Salpeter kütle fonksiyonuyla 300–3000 yıldız, izokron, ayrılma noktası, kütle dağılımı ve sayımlar. Hazır kümeler: Ülker, Hyadlar, M67, küresel küme. “Gizemli küme” ile yaşı bilmeden izokronu oturtup tahminini kontrol edebilirsin.
- CSV ve görüntü indirme.

### Model

Evrim izleri hesaplanmış gerçek yıldız modelleridir: MESA koduyla üretilen MIST v1.2 izleri (Choi vd. 2016), Güneş metal bolluğu. 35 iz sayfaya gömüldü; her iz eşdeğer evre noktalarına bölündüğü için ara kütleler aynı evre noktasında log M ile aradeğerlenir. Bir kümenin izokronu, her yıldız için aradeğerlenmiş yaş dizisinde istenen yaşın bulunmasıyla çizilir.

Diyagramın temeli Stefan–Boltzmann yasasıdır; aynı yarıçaplı yıldızlar bu yüzden düz çizgiler üzerinde durur:

$$L = 4\pi R^2 \sigma T_e^4$$

Ana kolda ışıtma gücü kütleyle çok hızlı artar, bu yüzden ömür kısalır:

$$L \propto M^{3{,}5\text{–}4},\qquad t_\mathrm{AK} \propto \frac{M}{L} \propto M^{-2{,}5}$$

İz bittikten sonrası sayfanın eklemesi: beyaz cüceler Mestel yasasıyla soğutulur ($t \approx 10^8/A\,(M/L)^{5/7}$ yıl), yarıçap Nauenberg kütle–yarıçap bağıntısına yaklaşır. Beyaz cücenin üst sınırı Chandrasekhar kütlesidir:

$$M_\mathrm{Ch} = \frac{\sqrt{3\pi}}{2}\,\omega_3\,\frac{(\hbar c/G)^{3/2}}{(\mu_e m_u)^2} \approx 1{,}46\ M_\odot$$

### Doğrulama

- **Güneş:** 1 M☉ modeli 4,57 milyar yaşında L = 1,11 L☉, R = 1,02 R☉, T = 5848 K veriyor. %10'luk fark beklenen bir şey: bu ızgaranın başlangıç metal bolluğu 0,0142, Güneş'e ayarlı MIST modelininki 0,0150.
- **Veri sıkıştırma:** sayfadaki seyreltilmiş iz ile tam MIST izi arasında Güneş'in L'sinde %0,01, T'sinde 0,2 K fark.
- **Stefan–Boltzmann:** IAU nominal L☉, R☉ ve σ'dan T☉ = 5772,0 K; ham MIST satırlarında L, R ve T tutarlı (|Δ log R| < 0,0001).
- **Ana kol ömrü:** 1 M☉ için 9,88 milyar yıl (Hurley vd. 2000 formülü 9,99; Geneva modelleri 8,5–8,8); 15 M☉ için 12,7 milyon yıl (Hurley 13,1; Ekström vd. 2012: dönmesiz 11,0, dönen 13,4). 1–10 M☉ arasında ömür–kütle eğimi −2,59, kütle–ışıtma eğimi 3,88.
- **Sıfır yaş ana kolu:** MIST ile Tout vd. (1996) formülleri 0,5–20 M☉ arasında L'de %3–10, R'de %4 içinde uyumlu.
- **Fizik sabitleri:** Chandrasekhar kütlesi 1,456 M☉; Sirius B'nin Nauenberg yarıçapı 0,00776 R☉ (ölçülen 0,0081); Güneş'in Kelvin–Helmholtz süresi 31 milyon yıl (modelde ana kola varış 42 milyon yıl); dinamik süre 26,5 dakika; Wien tepesi 502 nm.
- **Renk:** 3000, 6500 ve 15 000 K kara cisimlerin CIE xy renk koordinatları Kim vd. (2002) Planck eğrisi yaklaşımıyla 0,001 içinde aynı.
- **Beyaz cüce kütleleri:** 1, 2, 3 ve 5 M☉ yıldızlardan 0,54, 0,59, 0,66 ve 0,90 M☉; gözlemsel bağıntı (Cummings vd. 2018) 0,57, 0,65, 0,75 ve 1,01 veriyor. MIST'in AGB rüzgârı büyük kütlelerde biraz küçük beyaz cüce üretiyor.
- **Kümeler:** ana koldan ayrılma kütlesi Ülker (115 milyon yıl) için 4,8, Hyadlar (625 milyon yıl) için 2,5, M67 (4 milyar yıl) için 1,28 M☉. Kroupa örneklemesinde 8 M☉ üstü yıldız payı %0,652 (analitik %0,647).

### Basitleştirmeler

Yalnızca tek yıldızlar var; çift yıldızlarda kütle aktarımı ve birleşme yok. Tek bir metal bolluğu kullanılıyor; metalce fakir küresel kümeler de Güneş bileşimiyle çiziliyor. Kümelerde gözlem hatası, uzaklık ve toz yok. İç yapı paneli yarıçapı değil kütleyi gösterir; konvektif zarf MIST verisinde olmadığı için yüzey sıcaklığından yaklaşık çizilir. Ağır yıldızların izi karbon yanmasının sonunda biter; neon, oksijen ve silisyum yanması ile süpernovadan sonra kalan cismin türü (8–20 M☉ nötron yıldızı, 25 M☉ üstü kara delik) kaba bir kurala göre seçilir. Termal atımlı AGB evresi seyreltme yüzünden düzensiz görünür.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
