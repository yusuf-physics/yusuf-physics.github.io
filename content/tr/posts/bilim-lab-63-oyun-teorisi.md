---
title: "Bilim Lab 63 · Oyun Teorisi: Mahkûm İkilemi, Nash Dengesi ve İşbirliğinin Evrimi"
date: 2027-01-02T01:10:00+03:00
summary: "Stratejileri bir tahtaya diz, her kuşak oyuncular en başarılı komşularını taklit etsin: Nowak–May kaleydoskobu, uzamsal kaos, kısasa kısas kümelerinin hainleri istilası. On iki hazır düzen, on beş strateji ve altı araç: Axelrod usulü turnuva, tur tur maç izleyici, 2 × 2 oyun çözücü, replikatör dinamiği, bellek-1 stratejiler ve Press–Dyson şantajı, Moran süreci. 19 testle sınandı."
tags: ["Bilim Lab", "Matematik", "Oyun teorisi", "Simülasyon"]
category: "Uygulama"
math: true
---

İki suç ortağı ayrı odalarda sorgulanıyor. Karşı taraf ne yaparsa yapsın ötekini ele vermek daha kârlı, ama ikisi de bunu yaparsa ikisi de kaybeder. Bu mahkûm ikilemidir: bireysel akıl ortak felakete götürür. Yine de hayvanlar, şirketler ve komşular sık sık işbirliği yapar. Bu laboratuvar nedenini üç mekanizmayla gösteriyor: tekrar (bugünkü ihanet yarın cezalandırılır), komşuluk (işbirlikçiler kümelenip birbirini korur) ve bağışlama (gürültülü dünyada hatayı affeden kazanır).

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/63/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · kurulum gerekmez</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/63.jpg" alt="99 × 99 oyunculu kare tahta, 62. kuşak: ortadaki tek bir hainden büyüyen, dört katlı simetriye sahip kırmızı, mavi, sarı ve yeşil dantel gibi bir desen; sağda ayartı kaydırıcısı, ödeme tablosu ve evrim kuralı seçenekleri" loading="lazy"><figcaption>Nowak–May kaleydoskobu: işbirlikçilerle dolu tahtanın ortasına konan tek bir hainden, hiçbir rastlantı olmadan büyüyen simetrik desen</figcaption></figure>
</div>

### Neler var

- **Uzamsal oyun laboratuvarı:** 21 × 21’den 121 × 121’e kadar bir tahta. Her oyuncu komşularıyla oynar, sonra ya en başarılı komşusunu taklit eder (Nowak–May) ya da rastgele bir komşuyu kazanç farkına bağlı bir olasılıkla taklit eder (Fermi kuralı). Sekiz ya da dört komşu, kendisiyle oyun, mutasyon.
- **Dört oyun:** tek seferlik mahkûm ikilemi (ayartı b), kar yığını, geyik avı ve tekrarlı mahkûm ikilemi (tur sayısı, gürültü, T R P S ödemeleri ayarlı).
- **On beş strateji:** hep işbirliği, hep ihanet, kısasa kısas, iki kısasa bir kısas, şüpheci kısasa kısas, kin tutan, kazan-kal kaybet-değiş, cömert kısasa kısas, rastgele, Joss, dönüşümlü, yoklayıcı, yumuşak ve sert çoğunluk, Press–Dyson şantajcısı.
- **Fareyle:** strateji boya (tek hücre, 3 × 3, daire), oyuncu seç: puanı, komşuları, en başarılı komşusu ve sonraki kuşakta ne olacağı görünür. Geri al, tek renge boya, rastgele doldur.
- **Katmanlar ve özet:** Nowak–May’in dört rengi (yeni hain sarı, yeni işbirlikçi yeşil), kazanç haritası, ızgara, komşuluk. Strateji payları ve ortalama kazanç / işbirliği oranı / değişim grafikleri, olay günlüğü.
- **On iki hazır düzen:** kaleydoskop, uzamsal kaos, donmuş kümeler, hainler kazanır, kısasa kısas, küme istilası, gürültülü dünya, savaş ve barış, bütün katalog, kar yığını, geyik avı, rastlantılı taklit.
- **Altı araç:**
  - **Turnuva:** seçtiğin stratejilerle Axelrod usulü herkes-herkesle turnuva, renkli kazanç matrisi, sıralama ve Axelrod’un “ekolojik” benzetimi.
  - **Maç izleyici:** iki strateji, tur tur hamleler ve gürültünün çevirdiği hamleler.
  - **2 × 2 oyun çözücü:** sekiz hazır oyun ya da kendi ödemelerin; en iyi yanıt eğrileri, saf ve karma Nash dengeleri, baskın stratejiler, Pareto-verimli sonuçlar, kazanç uzayı, tıklanan noktadan iki topluluklu replikatör yörüngesi.
  - **Replikatör dinamiği:** üçgen üzerinde akış; taş-kâğıt-makas, sönümlü taş-kâğıt-makas, ALLC–ALLD–TFT, şahin–güvercin–misillemeci; ESS köşeleri ve iç denge.
  - **Bellek-1 ve şantaj:** dört olasılıkla herhangi bir bellek-1 stratejisi; katalog rakiplerine ve 300 rastgele rakibe karşı uzun dönem kazançlar; şantajcı ve cömert sıfır belirleyicili strateji üreteci.
  - **Moran süreci:** sonlu toplulukta tek mutantın sabitlenme olasılığı, benzetim ve formül; ALLD topluluğunda tek TFT.
- **Başvuru:** strateji kataloğu, simetrik 2 × 2 oyunlar, formüller, sözlük, 1713’ten 2020’ye tarihçe, altı yaygın yanlış ve dokuz gündelik örnek (silahlanma, fiyat savaşı, ortak kaynaklar, aşı, vampir yarasalar, iklim, trafik, açık artırma, kanser).
- Sekiz bölümlük teori, sekiz “kendin dene” sorusu, paylaşım kodu (tahtanın o anki hâliyle), CSV ve görüntü indirme.

### Model

Tek seferlik mahkûm ikileminde $T > R > P > S$ olduğundan ihanet baskındır. Tekrarlı oyunda bellek-1 stratejileri (önceki turun sonucuna göre işbirliği olasılıkları $p_{CC}, p_{CD}, p_{DC}, p_{DD}$) bir Markov zinciri kurar; maç kazançları kesin olarak hesaplanır. Nüfus düzeyinde replikatör denklemi

$$\dot x_i = x_i\left[(Ax)_i - x^{\mathsf T}Ax\right],$$

sonlu toplulukta Moran sabitlenme olasılığı

$$\rho = \frac{1 - 1/r}{1 - r^{-N}}.$$

Press–Dyson şantajcısı her rakibe karşı $s_X - P = \chi\,(s_Y - P)$ bağıntısını dayatır.

### Doğrulama

- Kısasa kısas – hep ihanet, 200 tur: 199 – 204 puan (elle hesap). Kısasa kısas kendisiyle: 600. Kazan-kal hep ihanete karşı C, D, C, D… oynar.
- Markov zinciriyle hesaplanan uzun dönem kazanç (WSLS – TFT, %5 gürültü, 2,25 / 2,25) ile 10 × 20 000 turluk benzetim 0,003 içinde.
- Şantajcı (χ = 3): 200 rastgele bellek-1 rakibin hepsinde $(s_X - P) - 3(s_Y - P)$ sıfır (en büyük sapma 10⁻¹⁴).
- Nash dengeleri: mahkûm ikileminde yalnız (D, D); yazı-turada yalnız (½, ½); cinsiyetler savaşında iki saf + (2/3, 1/3).
- Replikatör: şahin–güvercinde şahin payı V/C = 0,5; taş-kâğıt-makasta x·y·z 30 birim süre boyunca 10⁻⁴ içinde korunuyor; geyik avında eşik 0,75 (0,74’ten başlayan sıfıra, 0,76’dan başlayan bire gidiyor).
- Moran: r = 1,1, N = 20 için 20 000 denemede 0,105, formül 0,107; nötr mutant 1/N.
- Uzamsal oyun: kaleydoskop 4 katlı simetrisini koruyor; b = 1,05’te tek hain hiç yayılamıyor. Rastgele başlangıçla 1,8 < b < 2 aralığında işbirlikçilerin payı %30 çevresinde dalgalanıyor (Nowak ve May 1992).

Testlerin tamamı sayfanın içinden de çalıştırılabilir.

Kaynaklar: J. F. Nash, *PNAS* 36, 48 (1950); J. Maynard Smith ve G. R. Price, *Nature* 246, 15 (1973); R. Axelrod, *J. Conflict Resolut.* 24, 3 ve 379 (1980); R. Axelrod ve W. D. Hamilton, *Science* 211, 1390 (1981); M. A. Nowak ve R. M. May, *Nature* 359, 826 (1992); M. Nowak ve K. Sigmund, *Nature* 364, 56 (1993); W. H. Press ve F. J. Dyson, *PNAS* 109, 10409 (2012); M. A. Nowak, *Evolutionary Dynamics* (2006).

### Basitleştirmeler

Tahtadaki oyuncular akıl yürütmez, yalnızca taklit eder; bütün oyuncular aynı anda güncellenir. Bellek-1 olmayan stratejilerin kazançları birkaç maçın ortalamasıdır. Axelrod turnuvalarındaki programların çoğu burada yok; “Axelrod’a benzer alan” yalnızca ruhunu taşır, sonuçlarını yinelemez. Replikatör denklemi sonsuz büyük, iyi karışmış bir topluluk varsayar.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
