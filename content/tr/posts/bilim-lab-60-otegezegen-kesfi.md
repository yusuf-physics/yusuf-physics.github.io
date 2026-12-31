---
title: "Bilim Lab 60 · Ötegezegen Keşfi: Transit, Dikine Hız ve Görünmeyen Dünyaları Bulmak"
date: 2027-01-01T00:55:00+03:00
summary: "Kendi gezegen sistemini kur, bir gözlem aracı seç, gezegenlerin kendini ele verip vermediğini izle. Transit ışık eğrisi (kenar kararması, ikincil tutulma), dikine hız ve astrometri canlı ölçülür; sinyal/gürültü 7,1’i geçince gezegen “bulunur”. TRAPPIST-1, 51 Pegasi b, HD 209458 b, HD 80606 b, Proxima b, K2-18 b, 55 Cancri ve Türkiye’deki T100 teleskobuyla bir transit. BLS transit avı, Lomb–Scargle periyodogramı, NASA Ötegezegen Arşivi’nden 6429 gerçek gezegenin diyagramları, yaşanabilir bölge ve keşif tarihi. 17 testle sınandı."
tags: ["Bilim Lab", "Astronomi", "Simülasyon"]
category: "Uygulama"
math: true
---

Bilinen altı binden fazla ötegezegenin neredeyse hiçbiri görülmedi. Hepsi yıldızlarına yaptıkları küçük etkilerden çıkarıldı. Önünden geçen gezegen yıldızın ışığını binde birkaç keser, dolanan gezegen yıldızı saniyede birkaç metre çekiştirir ve bu çekiştirme tayf çizgilerini kaydırır. Jüpiter Güneş’i 12,5 m/s sallar, Dünya yalnızca 9 cm/s. Bu laboratuvarda bir gezegen sistemi kuruyorsun, ona Kepler’i, TESS’i, HARPS’ı ya da Antalya’daki T100’ü çeviriyorsun ve gezegenlerin hangi yöntemle, kaç günde bulunabildiğini izliyorsun.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/60/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · kurulum gerekmez</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/60.jpg" alt="TRAPPIST-1 sistemi yukarıdan: turuncu kırmızı cücenin çevresinde yedi gezegenin yörüngeleri ve yeşil yaşanabilir bölge halkası; sağ üstte yıldızın Dünya’dan görünüşü, altta ışık eğrisinde transit çukurları" loading="lazy"><figcaption>TRAPPIST-1’in yedi gezegeni ve onları ele veren transit çukurları</figcaption></figure>
</div>

### Neler var

- **Sistem görünümü:** yörünge düzlemine yukarıdan bakış; Dünya’nın yönü aşağıda. Yaşanabilir bölge (dar ve iyimser sınırlar), kar çizgisi, yıldızın kütle merkezi çevresindeki salınımı, logaritmik ölçek ve köşede yıldızın Dünya’dan görünüşü: kenarı kararmış, sıcaklığına göre renklenmiş diskin önünden geçen gezegenler.
- **Gezegenini kur:** kütle, yarıçap, dönem, dışmerkezlik, periastron açısı, eğim, transit zamanı ve yansıtma oranı. Fareyle gezegeni sürükleyip yörüngesini değiştirir, boş yere tıklayıp yeni gezegen eklersin. On altı gerçek yıldız ya da kendi yıldızın.
- **Gözlem araçları:** Kepler, TESS, T100 (TÜBİTAK Ulusal Gözlemevi; yalnız gece, gecelerin %70’i açık), ELODIE (1995), HARPS, ESPRESSO, Gaia ve hepsi birden; gürültü ve ölçüm aralığı elle de ayarlanır.
- **Canlı veri:** ışık eğrisi, dikine hız, katlanmış transit yakın planı ve yıldızın gökteki salınımı zamanla birikir. Tespit tablosu her gezegenin her yöntemdeki sinyal/gürültüsünü gösterir; 7,1’i geçen ✓ alır.
- **On iki hazır düzen:** Güneş Sistemi (10 parsekten), 51 Pegasi b, HD 209458 b, TRAPPIST-1, Proxima Centauri, HD 80606 b, Kepler-186, sıcak Jüpiterin evre eğrisi ve ikincil tutulması, K2-18 b, 55 Cancri, T100 ile HD 189733 b ve boş sistem. Parametreler NASA Ötegezegen Arşivi’nden.
- **Altı araç:** **transit avı** (kutu biçimli en küçük kareler, BLS: periyodogram, katlanmış eğri, bulunanı çıkarıp yeniden arama); **dikine hız periyodogramı** (genelleştirilmiş Lomb–Scargle, yanlış alarm olasılığı, $M\sin i$, sinyal çıkarma); **bilinen gezegenler** (6429 gezegenin kütle–dönem, yarıçap–dönem, yarıçap–ışınım, kütle–yarıçap ve uzaklık–yıl diyagramları, yöntem süzgeci, seçili aracın algılama sınırı); **yaşanabilir bölge** (sıcaklık–ışınım diyagramı ve en yakın Dünya boyutlu adaylar); **keşif tarihi** (yöntemlere göre yıllık ve birikimli); **hesap makinesi** (bir gezegenin dört yöntemdeki sinyalini araçların sınırlarıyla karşılaştırır).
- **Başvuru:** sekiz keşif yöntemi ve arşivdeki sayıları, on dört ünlü gezegen, en yakın gezegenli yıldızlar, araçların hassasiyetleri, sözlük, 1952’den 2025’e tarihçe, altı yaygın yanlış ve Türkiye’den ötegezegen gözlemleri.
- **Sekiz bölümlük teori**, sekiz “kendin dene” sorusu, paylaşım kodu, geri alma, CSV ve görüntü indirme.

### Model

**Yörüngeler.** Her gezegen yıldızın çevresinde Kepler yörüngesinde dolanır; $M = E - e\sin E$ Newton yöntemiyle çözülür. Gezegenler birbirini çekmez.

**Dikine hız.** Yıldızın bakış doğrultusundaki hızı

$$v = K\left[\cos(\omega+f) + e\cos\omega\right],\qquad K = \left(\frac{2\pi G}{P}\right)^{1/3}\frac{m\sin i}{(M_\star+m)^{2/3}}\frac{1}{\sqrt{1-e^2}} .$$

**Transit.** Gezegen yıldız diskinin önündeyken kesilen ışık, karesel kenar kararmalı ($I(\mu) = 1-u_1(1-\mu)-u_2(1-\mu)^2$) diskin örtülen kısmı üzerinden sayısal integralle hesaplanır. Gezegen yıldızın arkasındayken Lambert evre fonksiyonuyla yansıttığı ışık kaybolur (ikincil tutulma).

**Tespit.** Transit için $\mathrm{S/G} = \delta\sqrt{N_\text{iç}}/\sigma$ (en az iki transit gerekir), dikine hız ve astrometri için $\mathrm{S/G} = K\sqrt{N/2}/\sigma$; Kepler görevinin eşiği olan 7,1 kullanılır.

**Yaşanabilir bölge.** Kopparapu ve arkadaşlarının (2014) $S_\text{eff}(T)$ polinomları: kaçak sera ve en büyük sera sınırları (dar), son Venüs ve erken Mars (iyimser).

### Doğrulama

- **Kepler denklemi:** artık $9\times10^{-16}$; Dünya’nın dönemi 365,26 gün, Jüpiter’inki 11,87 yıl.
- **Dikine hız:** Jüpiter’in Güneş’e etkisi 12,47 m/s, Dünya’nınki 8,9 cm/s; 51 Peg b için ölçülen $K = 55{,}9$ m/s’den $M\sin i = 0{,}465\,M_♃$ (arşiv 0,46).
- **Transit:** Dünya–Güneş transiti 84 ppm derinlik, 13,1 saat süre, %0,47 olasılık; Jüpiter’in derinliği %1,06. Sayısal integral kesin geometrik formülden $2\times10^{-4}$ içinde ayrılıyor; kenar kararmasının merkez parlaklığı kesin değerle aynı.
- **HD 80606 b** ($e=0{,}93$): bir yörünge boyunca enerji $6\times10^{-5}$, açısal momentum $2\times10^{-6}$ korunuyor.
- **BLS:** gürültülü yapay veride HD 209458 b’nin dönemini 3,5214 gün buluyor (gerçek 3,5247). **Lomb–Scargle:** 40 düzensiz gecelik, 13 m/s gürültülü 51 Peg benzeri veride 4,233 gün ve $K = 58$ m/s (gerçek 4,231 gün, 55,9 m/s).
- **Yaşanabilir bölge:** Güneş için 0,950–1,676 AU (Kopparapu 2014: 0,95–1,67); Dünya’nın denge sıcaklığı 254 K, TRAPPIST-1 e’ninki 250 K.
- **TRAPPIST-1:** Kepler’in üçüncü yasasıyla hesaplanan uzaklıklar arşivden %0,04 içinde; komşu dönem oranları 8:5, 5:3, 3:2, 3:2, 4:3, 3:2’ye %1,5 içinde yakın.
- **Katalog:** 6429 gezegenin 4796’sı transitle, 1173’ü dikine hızla bulunmuş; kısa dönemli transit gezegenlerinin en kalabalık yarıçapı 2,5 $R_⊕$ (alt-Neptünler).

17 testin tamamı sayfanın içinden de çalıştırılabilir.

Kaynaklar: NASA Exoplanet Archive, Planetary Systems Composite Parameters (erişim Aralık 2026); M. Mayor, D. Queloz, *Nature* 378, 355 (1995); D. Charbonneau ve ark., *ApJ* 529, L45 (2000); K. Mandel, E. Agol, *ApJ* 580, L171 (2002); G. Kovács, S. Zucker, T. Mazeh, *A&A* 391, 369 (2002); M. Zechmeister, M. Kürster, *A&A* 496, 577 (2009); J. N. Winn, “Transits and Occultations” (*Exoplanets*, 2010); R. K. Kopparapu ve ark., *ApJ* 787, L29 (2014); M. Gillon ve ark., *Nature* 542, 456 (2017); B. J. Fulton ve ark., *AJ* 154, 109 (2017); Ö. Baştürk ve ark., arXiv:1508.04500 ve arXiv:2203.00299.

### Basitleştirmeler

Gezegenler birbirini çekmez, bu yüzden transit zamanlarında sapma (TTV) oluşmaz. Gürültü beyaz ve Gauss dağılımlıdır; yıldız lekeleri, titreşimler ve aletin yavaş kayması yoktur. Tespit ölçütü basit bir sinyal/gürültü eşiğidir; gerçek keşiflerde yanlış alarmları ayıklamak için çok daha fazla denetim yapılır. İkincil tutulmada yalnız yansıyan ışık var, gezegenin ısıl ışıması yok. Yaşanabilir bölge 2600–7200 K için tanımlıdır; daha soğuk yıldızlarda yaklaşık değer verilir. Katalogdaki kütleler ve yarıçaplar arşivin bileşik değerleridir; ölçülmemiş olanlar boş bırakıldı.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
