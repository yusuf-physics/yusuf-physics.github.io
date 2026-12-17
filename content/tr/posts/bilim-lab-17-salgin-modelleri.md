---
title: "Bilim Lab 17 · Salgın Modelleri: Bir Hasta Kaç Kişiye Bulaştırır?"
date: 2026-12-18T00:52:00+03:00
summary: "600 kişilik bir toplulukta hastalık rastlantılarla yayılırken SEIR denklemleri aynı salgını çizer. R0, Rt, sürü bağışıklığı eşiği, aşı kapsamı, temas azaltma, son büyüklük ve tek vakadan sönme olasılığı; homojen karışım, rastgele, küçük dünya ve ölçeksiz temas ağları; kızamık, grip, COVID-19 ve Ebola senaryoları kaynaklarıyla."
tags: ["Bilim Lab", "Biyoloji", "Epidemiyoloji", "Simülasyon"]
category: "Uygulama"
math: true
---

Bir salgının kaderini tek bir sayı belirler: bir hastanın, herkesin duyarlı olduğu bir toplulukta ortalama kaç kişiye bulaştırdığı, yani R0. Birden büyükse vakalar katlanarak artar, birden küçükse zincir kopar. Bu simülasyonda aynı hastalığı iki yoldan izleyebilirsin: noktalardan oluşan bir toplulukta kişiden kişiye rastlantılarla yayılırken ve S, E, I, R bölmelerinin diferansiyel denklemleriyle. Aşı kapsamını, önlemleri ve kişiler arasındaki temas ağını değiştirip sürü bağışıklığının nerede başladığını görebilirsin.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/17/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/17.jpg" alt="Küçük dünya temas ağında 600 kişi: gri duyarlılar, mavi iyileşmişler, sarı halkalı kuluçkadakiler ve kırmızı bulaştırıcılar; bulaşma zincirleri kırmızı çizgilerle. Sağda gün 30, 59 bulaştırıcı kişi, R0 2,63, Rt 1,23, sürü bağışıklığı eşiği %61,9 ve ayar kaydırıcıları" loading="lazy"><figcaption>COVID-19 (2020) senaryosu, küçük dünya ağı, 30. gün: 333 kişi (%56) hastalandı, Rt 1,23'e indi; salgın komşuluklar boyunca dalga gibi ilerliyor</figcaption></figure>
</div>

### Neler var

- **Topluluk görünümü:** 600 kişi; duyarlı, kuluçkada, bulaştırıcı, iyileşmiş, aşılı ve ölen kişiler farklı renk ve biçimlerle. Her yeni vakanın kimden bulaştığı çizgiyle gösteriliyor.
- **Dört temas yapısı:** homojen karışım (herkes herkesle), rastgele ağ (Erdős–Rényi), küçük dünya (yerel komşuluklar ve birkaç uzak bağ), ölçeksiz ağ (Barabási–Albert; çok bağlantılı merkezler).
- **Ayarlar:** R0, gizlilik ve bulaştırıcılık süreleri, aşı kapsamı ve etkinliği, temas azaltma ve başladığı gün, ölüm oranı, ortalama temas sayısı, başlangıç vaka sayısı.
- **Sekiz hazır senaryo:** kızamık (aşısız ve %95 aşıyla), mevsimsel grip, 1918 grip pandemisi, COVID-19 (2020, önlemli ve önlemsiz), Omicron, Ebola (Batı Afrika 2014); değerler kaynaklarıyla bir tabloda.
- **Grafikler:** SEIR denklemi ile topluluğun bölmeleri üst üste, etkin üreme sayısı Rt, aşı kapsamına göre salgının son büyüklüğü ve sürü bağışıklığı eşiği.
- **Tek vaka deneyi:** topluluğu tek vakayla 300 kez başlatıp kaç zincirin kendiliğinden söndüğünü sayar; homojen karışımda kuram 1/R0.
- CSV ve görüntü indirme.

### Model

Denklemler SEIR modeli; ölümler (D) ve aşıyla bağışık olanlar (V) ayrı bölmelerde, önlem β'yı (1 − c) ile çarpıyor:

$$\frac{dS}{dt} = -\beta\frac{SI}{N},\quad \frac{dE}{dt} = \beta\frac{SI}{N} - \sigma E,\quad \frac{dI}{dt} = \sigma E - \gamma I,\quad \frac{dR}{dt} = \gamma I$$

Burada $R_0 = \beta/\gamma$, $1/\sigma$ gizlilik ve $1/\gamma$ bulaştırıcılık süresi. Etkin üreme sayısı $R_t = R_0 (1-c) S/N$; sürü bağışıklığı eşiği $1 - 1/R_0$. Salgının son büyüklüğü $z = 1 - e^{-R_0 z}$ denkleminden, erken büyüme hızı $(r+\sigma)(r+\gamma) = R_0\sigma\gamma$ denkleminden çıkar. Denklemler dördüncü mertebe Runge–Kutta ile çözülüyor.

Topluluktaki kişiler 0,1 günlük adımlarla güncelleniyor. Ağlarda bir hastanın bir komşusuna bulaştırma olasılığı $T = R_0/\langle k\rangle$; ağdaki gerçek R0 ise $T(\langle k^2\rangle - \langle k\rangle)/\langle k\rangle$ olur. Bu yüzden ortalama temas sayısı aynı kalsa bile çok bağlantılı merkezleri olan ağlarda R0 büyür.

### Doğrulama

- **Son büyüklük:** R0 = 2,5 için denklemin sonucu ile $z = 1 - e^{-R_0 z}$ beş basamakta aynı (0,89264). Gizlilik süresi sonucu değiştirmiyor (R0 = 1,5: 0,58281); %40 kapsam ve %90 etkinlikle 0,49507.
- **Korunum:** 500 gün boyunca S + E + I + R + D + V, nüfusun 10⁻¹⁴'ü içinde sabit.
- **Tepe:** SIR'de en yüksek I/N 0,2335; analitik $1 - (1 + \ln R_0)/R_0$ ile aynı.
- **Büyüme hızı:** R0 = 2,8, 5 + 7 gün için r = 0,11285 /gün, analitik kökle beş basamakta aynı; ikiye katlanma 6,14 gün.
- **Sürü bağışıklığı:** R0 = 3 (eşik %66,7) iken %70 kapsamda vaka sayısı hiç artmıyor, %60'ta salgın çıkıyor.
- **RK4:** adımı yarıya indirince hata 15,5 kat küçülüyor (dördüncü mertebe: 16).
- **Sönme olasılığı:** tek vakayla 1500 denemede R0 = 2 için 0,489 ± 0,013, R0 = 3 için 0,337 ± 0,012 (kuram 1/R0: 0,500 ve 0,333).
- **Topluluk ve denklem:** 4000 kişilik homojen toplulukta son büyüklük 0,893, denklemle aynı. Rastgele ağda ölçülen ortalama ikincil vaka sayısı 2,07 ± 0,08 (kuram 2,00); aynı T ile ölçeksiz ağda kuramsal R0 4,94.

### Basitleştirmeler

Herkes aynı (yaş grubu, hane, okul ya da iş yeri yapısı yok), bağışıklık ömür boyu, doğum ve göç yok, mevsimsellik yok; aşı salgından önce bir kez yapılıyor, önlem başladıktan sonra hiç kalkmıyor. Senaryolardaki R0 değerleri yayımlanmış derlemelerin merkezi değerleri; gizlilik ve bulaştırıcılık süreleri, toplamları ölçülmüş seri aralığına yakın olacak biçimde sayfanın kendi seçimi (COVID-19 ve Omicron için kuşak süresi kaynaktan kontrol edilmedi). Ölüm oranı yalnızca Ebola senaryosunda kaynaklı. Ağlarda göstergeler homojen yaklaşımla hesaplanıyor. Bu bir eğitim modelidir; gerçek salgınları tahmin etmek için kullanılamaz.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
