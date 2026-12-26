---
title: "Bilim Lab 50 · Sıralama ve Arama Algoritmaları: Bir Bilgisayar Kaç Adımda Düzene Sokar?"
date: 2026-12-27T00:50:00+03:00
summary: "On üç sıralama algoritmasını (kabarcık, kokteyl, tarak, seçmeli, eklemeli, Shell, birleştirmeli, hızlı, üç yollu hızlı, yığın, sayma, taban, Timsort) aynı dizide dört kulvarda yarıştır; her karşılaştırmayı, takası ve yazmayı say, kendi dizini fareyle çiz. Beş arama yöntemi ve sayı tutma oyunu, Big-O hesap makinesi, 13 × 9 turnuva matrisi, büyüme üssü tarayıcısı, hızlı sıralama dağılımı ve log₂ n! alt sınırını elle hissettiren terazi oyunu. 23 testle sınandı."
tags: ["Bilim Lab", "Bilgisayar", "Algoritmalar", "Simülasyon"]
category: "Uygulama"
math: true
---

Telefondaki rehber, bir arama motorunun sonuçları, bir borsadaki emir defteri: hepsinin arkasında sıralanmış listeler ve o listelerde arama yapan algoritmalar var. Bir algoritmanın hızı saniyeyle değil, yaptığı iş sayısıyla ölçülür: iki elemanı kaç kez karşılaştırdı, kaç kez yer değiştirdi? Bu laboratuvarda on üç sıralama algoritmasını aynı dizi üzerinde yan yana yarıştırıp her işlemi sayabilir, kendi dizini çizebilir, bin elemanlı bir listede bir sayıyı on adımda nasıl bulduğumuzu görebilir ve hiçbir karşılaştırmalı sıralamanın neden n log n'den hızlı olamayacağını bir terazide kendin deneyebilirsin.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/50/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/50.jpg" alt="Dört kulvarda aynı 64 elemanlık karışık dizi sıralanıyor: kabarcık sıralaması yüzde 13, eklemeli yüzde 17, birleştirmeli yüzde 61, hızlı sıralama yüzde 78 ilerlemiş. Çubuklar gri, karşılaştırılanlar sarı, yerine oturanlar yeşil; yan panelde kulvarların algoritma seçimi, 1.158 ters çift ve log₂ 64! = 296 alt sınırı" loading="lazy"><figcaption>“Klasik yarış”: 420 temel işlemden sonra hızlı sıralama dizinin çoğunu yerleştirmiş, kabarcık sıralaması yalnızca en büyük üç elemanı</figcaption></figure>
</div>

### Neler var

- **Yarış pisti:** bir ile dört kulvar, her birinde seçtiğin algoritma; hepsi aynı diziyi sıralar ve her karede aynı sayıda temel işlem ilerler. Her kulvarda karşılaştırma, takas ve yazma sayaçları, ilerleme çizgisi ve bitiş sırası. Hızlı sıralamada pivot kuralı (rastgele, üçün ortancası, son eleman), taban sıralamasında taban (2, 4, 10, 16) seçilebilir.
- **Serbest kurulum:** dokuz girdi türü (rastgele, neredeyse sıralı, ters, sıralı, az farklı değer, dağ, testere dişi, çan eğrisi, kümeler), 8–512 eleman, tohum; “Diziyi çiz” ile çubukları fareyle kendin çiz. Bir çubuğa tıkla: o eleman her kulvarda izlenir (şu anki yeri, kaç kez karşılaştırıldığı ve taşındığı). Geri alma, paylaşım kodu, olay günlüğü.
- **Görünümler ve katmanlar:** çubuk, nokta, renk şeridi ve kararlılığı gösteren “kimlik rengi”; karşılaştırma vurgusu, etkin aralık, yerine oturanlar, pivot, yazma ısı haritası ve isteğe bağlı ses.
- **On iki hazır düzenek:** klasik yarış, üç yavaş sıralama, n log n üçlüsü, neredeyse sıralı veri, kötü pivot, tekrarlı anahtarlar, karşılaştırmasız sıralama, Shell ve tarak, kaplumbağa ve tavşan, kararlılık, Timsort koşuları, dağ.
- **Canlı grafikler:** her kulvarda sıralılık (giderilen ters çift oranı) ve işlem sayısı; seçili algoritmaların n = 8–2048 için ölçülen büyümesi (log-log, n²/4, n log₂ n ve n çizgileriyle); işlem dökümü.
- **Araçlar:** beş arama yöntemi (doğrusal, ikili, sıçramalı, ara değerleme, üstel) adım adım ve üç veri dağılımında, ortalama ve en kötü yoklama tablosu, 1–1.000.000 aralığında sayı tutma oyunu; dokuz büyüme sınıfını gerçek süreye çeviren Big-O hesap makinesi; 13 algoritma × 9 girdinin turnuva matrisi; n = 8–8192 için büyüme üssü ölçümü ve 400 çalıştırmalık hızlı sıralama dağılımı; gizli ağırlıklı kutuları terazide tartıp diziyorsun, her tartımdan sonra kalan olası sıralama sayısı gösteriliyor.
- **Başvuru:** on üç algoritmanın künyesi (en iyi, ortalama, en kötü durum, bellek, kararlılık, n = 1000'de ölçülen işlemler; satıra tıklayınca kulvara yüklenir), Python, Java, V8, C++ ve Rust'ın gerçekte kullandığı yöntemler, 1890'dan 2021'e tarihçe, sayıların büyüklüğü tablosu, altı yaygın yanlış.
- **On bölümlük teori** (maliyet modeli, O/Ω/Θ, ters çiftler, böl ve yönet, hızlı sıralamanın olasılığı, yığın, karar ağacı alt sınırı, karşılaştırmasız sıralama, arama, Timsort ve önbellek) ve “Simülasyonun içi”; sekiz soruluk “Kendin dene”; CSV ve görüntü indirme.

### Model

Her algoritma diziye yalnızca bir “izleyici” nesnesi üzerinden dokunur. İzleyici her karşılaştırmayı, takası ve yazmayı sayar ve oynatılmak üzere kaydeder; elemanlara başlangıçta verilen kimlikler kararlılığı denetlemeye yarar. Oynatıcı her karede bütün kulvarlarda aynı sayıda sayılan işlemi uygular; sıralılık her karede ters çift sayısının birleştirme tabanlı O(n log n) sayımıyla hesaplanır.

Rastgele pivotlu hızlı sıralamanın beklenen karşılaştırma sayısı

$$E[C] = 2(n+1)H_n - 4n \approx 1{,}39\, n \log_2 n,$$

karşılaştırmalı her sıralamanın alt sınırı ise karar ağacından gelir:

$$h \ge \log_2 n! \approx n\log_2 n - 1{,}443\,n.$$

Shell sıralamasında Ciura (2001) aralıkları, Timsort'ta minrun, doğal koşular, ikili ekleme ve ikili birleştirme kullanılır.

### Doğrulama

- **Doğruluk:** 13 algoritma × 5 girdi türü × 7 boy (0'dan 100'e) × 3 tohum = 1.365 sıralamanın hepsi doğru; kararlı çıkanlar tam olarak kabarcık, kokteyl, eklemeli, birleştirmeli, sayma, taban ve Timsort.
- **Kesin sayımlar:** ters sıralı 200 elemanda kabarcık ve eklemeli 19.900 = n(n − 1)/2, sıralı dizide eklemeli 199 = n − 1 karşılaştırma; seçmeli her girdide 19.900. 500 elemanlı rastgele dizide kabarcığın takas sayısı ve eklemelinin kaydırma sayısı, ters çift sayısına (65.883) tam eşit.
- **Ortalama durum:** n = 1000'de 200 rastgele denemede hızlı sıralama ortalama 11.016 karşılaştırma yapar, kuram 10.986 (%0,3 fark). Birleştirmeli 8.694 ile log₂ 1000! = 8.529 alt sınırı ve 8.977 en kötü durum sınırı arasında. Yığın sıralaması 1,69 n log₂ n.
- **Uç durumlar:** sıralı 1000 elemanda son eleman pivotu 499.500 = n(n − 1)/2, üçün ortancası 9.451 karşılaştırma. Dört farklı değerli 1000 elemanda iki yollu hızlı sıralama 127.092, üç yollu 3.744. Timsort sıralı ve ters sıralı dizide 999. Sayma sıralaması 0 karşılaştırma ve 1.000 yazma, taban 10 sıralaması 4.000 yazma.
- **Büyüme üssü:** n = 128–2048 aralığında log-log eğim eklemelide 2,00, birleştirmelide 1,19 (n log n eğrisinin aynı aralıktaki eğimi 1,16), Shell'de 1,22.
- **Arama:** 1000 elemanda ikili arama en çok 10 = ⌊log₂ n⌋ + 1 yoklama, ortalama 8,99 (kuram ≈ 8,97); ara değerleme düzgün veride 1,50, üstel dağılmış veride 121,9 yoklama (ikilinin 13 katı); beş yöntemin hepsi doğru sonuç verir. 23 testin hepsi sayfanın içinden de çalıştırılabilir.

Kaynaklar: D. E. Knuth, *The Art of Computer Programming*, Cilt 3 (1998); R. Sedgewick ve K. Wayne, *Algorithms* (2011); T. H. Cormen ve ark., *Introduction to Algorithms* (2009); C. A. R. Hoare, “Quicksort” (1962); J. W. J. Williams, “Heapsort” (1964); M. Ciura, “Best increments for the average case of Shellsort” (2001); O. Astrachan, [Bubble sort: an archaeological algorithmic analysis](https://users.cs.duke.edu/~ola/papers/bubble.pdf) (2003); J. I. Munro ve S. Wild, [Nearly-optimal mergesorts](https://arxiv.org/abs/1805.04154) (2018) ve [Python'daki uygulaması](https://www.python.org/pipermail/python-checkins/2021-September/172195.html); [V8'in kararlı sıralaması](https://v8.dev/features/stable-sort); Rust standart kütüphanesi ([driftsort](https://doc.rust-lang.org/src/core/slice/sort/stable/mod.rs.html), [ipnsort](https://doc.rust-lang.org/stable/src/core/slice/sort/unstable/mod.rs.html)).

### Basitleştirmeler

Maliyet yalnız işlem sayısıyla ölçülür; önbellek, dallanma tahmini ve bellek ayırma gibi donanım etkileri hesaba katılmaz, bu yüzden “toplam işlem” sıralaması gerçek süre sıralamasıyla birebir aynı olmayabilir. Yardımcı diziye kopyalamalar yazma olarak sayılmaz. Timsort yalın hâliyledir (dörtnala kip ve yığın kuralları yok); hızlı sıralama Lomuto bölmesiyle yazıldı, kütüphanelerdeki introsort, pdqsort ya da çift pivotlu sürümler değil. Ciura aralıklarıyla Shell sıralamasının en kötü durumu bilinmiyor. Değerler 1 ile n arası tamsayılardır; sayma ve taban sıralaması bu varsayıma dayanır.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
