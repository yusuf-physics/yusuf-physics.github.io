---
title: "Bilim Lab 62 · Bağışıklık Sistemi: Dokuda Savaş, Antikorlar, Aşılar ve Sürü Bağışıklığı"
date: 2027-01-02T00:50:00+03:00
summary: "Mikroskop altındaki bir doku parçasına bakteri ve virüs ekle; makrofajların alarmını, kemokin eğimini tırmanan nötrofilleri, interferonun komşu hücreleri korumasını, NK ve T hücrelerini izle. On iki hazır düzen (küçük kesik, nötropeni, antibiyotik, direnç evrimi, grip virüsü, aşılı kişi…) ve altı araç: gönüllü verisine uydurulmuş grip modeli, aşı takvimi ve antikor düzeyleri, sürü bağışıklığı, antikor bağlanması ve afinite olgunlaşması, V(D)J çeşitliliği, kendini sınama. 20 testle sınandı."
tags: ["Bilim Lab", "Biyoloji", "Bağışıklık", "Simülasyon"]
category: "Uygulama"
math: true
---

Bir kesikten giren bakteriler kırk dakikada bir ikiye bölünür. Vücut buna katman katman yanıt verir: önce her mikroba saldıran hızlı hücreler, günler sonra tek bir düşmana özel antikorlar ve T hücreleri. Aşı bu ikinci yanıtı önceden prova ettirir. Bu laboratuvarda bir doku parçasına mikrop ekliyor, savunmayı hücre hücre izliyor, sonra araçlarla vücut ölçeğine (virüs yükü, antikor düzeyleri) ve topluluk ölçeğine (sürü bağışıklığı) çıkıyorsun.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/62/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · kurulum gerekmez</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/62.jpg" alt="Doku laboratuvarında karışık enfeksiyonun 75. dakikası: üst kenardaki kılcal damardan gelen mavi nötrofiller izleriyle birlikte soldaki bakteri kümesine doğru ilerliyor; sağda virüsle enfekte turuncu hücreler ve interferonla korunan açık yeşil hücreler, aralarında mor makrofajlar ve yeşil bir NK hücresi" loading="lazy"><figcaption>Karışık enfeksiyon: nötrofiller kemokin eğimini izleyerek bakterilere koşuyor, sağda interferon virüsün yayılmasını frenliyor</figcaption></figure>
</div>

### Neler var

- **Doku laboratuvarı:** 0,8 × 0,48 mm’lik bir epitel parçası. Fareyle bakteri kümesi, virüs damlası, nötrofil, makrofaj, NK ya da T hücresi ekle; silgiyle sil. Bir hücreyi seçince türü, yaşı, yuttuğu bakteri sayısı ve hızı görünür; takip et, kopyala ya da sil. Geri al ve hepsini temizle.
- **Canlı süreçler:** kemokin, virüs ve interferon dokuda yayılır ve bozunur. Bağışıklık hücreleri kalıcı rastgele yürüyüşle dolaşır ve kemokin eğimini tırmanır. Nötrofiller kemokin damara ulaşınca kandan gelir, doyunca ölür. Enfekte hücreler gizli evreden sonra virüs üretir. İnterferon alan komşular korumaya geçer. Antibiyotik duyarlı bakterileri öldürür, dirençli mutantlar ise seçilir. Antikor bakterileri işaretler (opsonizasyon) ve virüsü nötralize eder.
- **Katmanlar ve özet:** kemokin, virüs, interferon, hücre izleri, etiketler ve ölçek çubuğu açılıp kapanır. Sayılar zamanla logaritmik grafikte izlenir; ikinci grafik bakteri–nötrofil ya da enfekte hücre–öldürücü hücre faz çizgesidir. Olay günlüğü ve canlı özet de var.
- **On iki hazır düzen:** küçük kesik, nötropeni, antibiyotik, direnç evrimi, aşılı kişide opsonizasyon, grip virüsü, interferon yok, aşılı kişide virüs, NK hücreleri, kemotaksis, rastgele yürüyüş ve karışık enfeksiyon.
- **Altı araç:**
  - **Vücutta enfeksiyon:** Baccam ve arkadaşlarının gönüllü verisine uydurulan grip modeli. İnterferon, T hücreleri ve antikor, aşılı başlangıç, hücre yenilenmesi ve zamanı ayarlanabilen antiviral ilaç eklenebilir. Gönüllü verisi grafikte gösterilir.
  - **Aşı takvimi:** dört aşı türü. Grafiğe tıklayarak doz eklenir. IgM, IgG ve hafıza hücreleri çizilir; koruyucu düzeyin üstünde geçen gün sayılır.
  - **Sürü bağışıklığı:** 3600 kişilik toplulukta Reed–Frost salgını. On hastalığın R₀ aralıkları; kapsama, etkinlik ve SIR son büyüklük eğrisi.
  - **Antikor ve afinite:** tek kollu ve iki kollu bağlanma eğrileri; germinal merkezde kuşak kuşak afinite olgunlaşması.
  - **Çeşitlilik hesabı:** IMGT gen sayılarıyla V(D)J birleşimleri ve klonal çoğalma.
  - **Kendini sına:** sekiz soru.
- **Başvuru:** bağışıklık hücreleri, antikor sınıfları, aşı türleri, hastalıkların R₀ değerleri ve sürü bağışıklığı eşikleri, sözlük, İstanbul’daki çiçek aşılamasından (1717) mRNA aşılarına tarihçe, altı yaygın yanlış ve gündelik hayatta bağışıklık (alerji, organ nakli, HIV, antibiyotik direnci).
- Sekiz bölümlük teori ve “Simülasyonun içi” bölümü, sekiz “kendin dene” sorusu, paylaşım kodu (deneyi aynı tohumla baştan oynatır), CSV ve görüntü indirme.

### Model

**Doku.** Kemokin $C$, virüs $V$ ve interferon $I$ 20 µm’lik ızgarada yayılır ve bozunur:

$$\frac{\partial C}{\partial t} = D\,\nabla^2 C - k\,C + \text{kaynaklar}.$$

Hücrelerin yönü her adımda rastgele döner. Kemokin eğimi yürüyüşü kaynağa doğru büker. Bakteri her 30 saniyelik adımda $\ln 2\,\Delta t/T_\text{bölünme}$ olasılıkla bölünür.

**Vücut içi grip modeli** (hedef hücre $T$, enfekte hücre $I$, virüs $V$):

$$\dot T = -\beta T V,\quad \dot I = \beta T V - \delta I,\quad \dot V = pI - cV,\qquad R_0 = \frac{\beta p T_0}{c\,\delta}.$$

**Sürü bağışıklığı:** eşik $1 - 1/R_0$; etkinliği $E$ olan aşıyla gereken kapsama $(1-1/R_0)/E$. Salgının son büyüklüğü $z = s_0\,(1 - e^{-R_0 z})$ denkleminden bulunur; $s_0$ duyarlı kesirdir.

### Doğrulama

- **Baccam parametreleri** (β = 2,7 × 10⁻⁵, p = 1,2 × 10⁻², c = 3, δ = 4 gün⁻¹, T₀ = 4 × 10⁸) ile $R_0 = 10{,}8$. Makalede bireysel R₀’ların geometrik ortalaması 11,1’dir. Virüs 2,3. günde tepe yapıyor; gönüllü verisinin ortalaması 2. ve 3. günlerde en yüksek.
- **Son büyüklük:** kalan hedef hücre kesri benzetimde ve kesin çözümde $2{,}04\times10^{-5}$. **Erken büyüme hızı:** benzetim 7,89, analitik 7,90 gün⁻¹.
- **Antiviral:** 1. günde başlanınca virüs yükü alanı 3. günde başlamaya göre yaklaşık 5000 kat küçük.
- **Aşı:** IgM tepesi 7,6. günde, IgG 14,8. günde. İkinci dozdan sonra IgG tepesi yaklaşık 9 kat daha yüksek ve daha erken. IgG’nin görünür yarı ömrü 40 gün; serbest IgG’nin 21 gününden uzun, çünkü uzun ömürlü plazma hücreleri üretmeye devam ediyor.
- **Sürü bağışıklığı:** kızamık (R₀ 12–18) için eşik %91,7–94,4. R₀ = 2,5’te SIR son büyüklüğü 0,8926; 20 Reed–Frost benzetiminin ortalaması 0,894.
- **Afinite olgunlaşması:** 25 kuşakta ortalama log₁₀ Kd −6,0’dan −9,5’e iniyor. **V(D)J:** 57 · 23 · 6 ağır × (41 · 5 + 34 · 5) hafif = 2 949 750 eşleşme. **Klonal çoğalma:** 8 saatte bir bölünen tek hücre bir haftada 2²¹ = 2 097 152 hücre oluyor.
- **Hücre yürüyüşü:** 1500 hücrenin 20 saatteki ortalama kare yer değiştirmesi kalıcı rastgele yürüyüş formülünden %1 sapıyor. **Kemokin yayılması:** kütle korunuyor, yayılma 4Dt’den %3 sapıyor. **Bakteri çoğalması:** bağışıklık yokken 2 saatte 40 bakteriden 262 oluyor; beklenen 320.

20 testin tamamı sayfanın içinden de çalıştırılabilir.

Kaynaklar:
- P. Baccam ve ark., *J. Virol.* 80, 7590 (2006).
- I. J. Amanna, N. E. Carlson, M. K. Slifka, *N. Engl. J. Med.* 357, 1903 (2007).
- W. D. Morell, W. D. Terry, T. A. Waldmann, *J. Clin. Invest.* 49, 673 (1970).
- F. M. Guerra ve ark., *Lancet Infect. Dis.* 17, e420 (2017).
- IMGT insan immünoglobulin gen tabloları.
- K. Murphy, C. Weaver, *Janeway’s Immunobiology* (2016).
- R. M. Anderson, R. M. May, *Infectious Diseases of Humans* (1991).

### Basitleştirmeler

Doku iki boyutludur ve çok küçüktür. Hücreler birbirini itmez; damar tek bir kenarla temsil edilir. Lenf düğümünde olanlar gösterilmez: T hücrelerinin ve antikorun gelişi bir gecikmeyle eklenir ve bu gecikme gösterim için saatlere kısaltılmıştır (gerçekte birincil yanıt 5–7 gün sürer). Doku laboratuvarının parametreleri niteliksel davranış için seçilmiştir. Vücut içi modelde yalnızca virüs ve hedef hücre parametreleri ölçüme dayanır; T hücresi ve antikor denklemleri niteliksel. Aşı modeli görüngüseldir ve bağıl birim kullanır. Sürü bağışıklığı aracı herkesin herkesle eşit olasılıkla karşılaştığını varsayar. Sayfa bir öğrenme aracıdır; tanı ya da tedavi için kullanılmaz.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
