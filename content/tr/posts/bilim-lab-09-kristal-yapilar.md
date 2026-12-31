---
title: "Bilim Lab 09 · Kristal Yapılar: Atomlar Nasıl İstiflenir?"
date: 2026-12-15T01:05:00+03:00
lastmod: 2027-01-01T01:45:00+03:00
summary: "Altmış bir gerçek kristali döndürülebilir 3B birim hücrede incele ya da kendi hücreni atom atom kur. Yoğunluk, doluluk, koordinasyon çokyüzlüleri, sekizyüzlü ve dörtyüzlü boşluklar, Miller düzlemleri ve kayma sistemleri. Altı araç: Scherrer genişlemeli X-ışını toz kırınımı ve bilinmeyen toz oyunu, düzlemdeki atom deseni, ABC istif dizileri ve SiC politipleri, yarıçap oranı kuralı, çelikte karbon, Vegard yasası. 18 testle sınandı."
tags: ["Bilim Lab", "Kimya", "Kristalografi", "X-ışını kırınımı", "Simülasyon"]
category: "Uygulama"
math: true
---

> **Güncelleme (1 Ocak 2027):** Simülasyon baştan genişletildi. Katalog 13 kristalden 14 yapı türünde 61 kristale çıktı (sfalerit yapılı yarı iletkenler, vürtzit, fluorit, rutil, perovskit, düzenli alaşım). Artık kendi birim hücreni atom atom kurabiliyor, yüzey ve hacim merkezlemeyle HMK’yi ve YMK’yi tek tıkla elde edebiliyorsun. Görünüme koordinasyon çokyüzlüleri, boşluklar, düzlem kümeleri ve doğrultu okları eklendi. Altı yeni araç (kırınımda Scherrer genişlemesi ve bilinmeyen toz oyunu, düzlem desenleri ve kayma sistemleri, istif dizileri, yarıçap oranı, boşluklar ve çelik, Vegard yasası), on beş hazır düzen, başvuru tabloları, paylaşım kodu ve geri alma da eklendi. Testler 18’e çıktı.

Bir tuz tanesi, bir bakır tel ya da bir elmas, aynı küçük atom kutusunun her yönde milyarlarca kez tekrarlanmasıdır. Bu laboratuvarda o kutuyu, yani birim hücreyi, elinde döndürebilir, kendin doldurabilir, düzlemlerle kesip X-ışını tutabilirsin. Atomların istiflenme biçiminin yoğunluğu ve sertliği nasıl belirlediğini, X-ışınlarının çizdiği parmak izine nasıl yansıdığını görürsün.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/09/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/09.jpg" alt="İki kat iki kat iki NaCl hücresi: küçük mor sodyum ve büyük yeşil klor iyonları; ortadaki sodyumların çevresinde yarı saydam mor sekizyüzlüler" loading="lazy"><figcaption>Kaya tuzu: her Na⁺ altı Cl⁻ ile bir sekizyüzlünün içinde</figcaption></figure>
</div>

### Neler var

- **61 kristal, 14 yapı türü:** HMK, YMK ve SPA metaller (östenit dahil), basit kübik polonyum, elmas, silisyum, germanyum, gri kalay ve grafit; kaya tuzu, CsCl, sfalerit (GaAs, InP, SiC, kübik BN…), vürtzit (ZnO, GaN, AlN, CdS), fluorit ve antifluorit (CaF₂, UO₂, CeO₂, Li₂O), rutil (TiO₂, SnO₂, MgF₂), kübik perovskit SrTiO₃ ve düzenli alaşım Cu₃Au.
- **Kendi kristalin:** kübik, tetragonal ya da hekzagonal hücre seç, istediğin elementi istediğin kesirli konuma ekle, taşı, sil; “yüzey merkezle” ve “hacim merkezle” bütün atomların kaydırılmış kopyalarını ekler. Katalogdaki bir kristali kopyalayıp değiştirebilirsin. Yoğunluk, koordinasyon ve kırınım deseni anında yeniden hesaplanır.
- **3B görünüm ve katmanlar:** sürükleyerek döndür, tekerlekle yakınlaştır, 1–4 hücre; hücre kenarları, bağlar, etiketler, koordinasyon çokyüzlüleri (TiO₆ sekizyüzlüleri, ZnO₄ dörtyüzlüleri…), sekizyüzlü ve dörtyüzlü boşluklar, ABC katmanları, düzlem kümesi ve doğrultu oku. Seçili atomun komşu kabukları ve bağ uzunlukları yan panelde.
- **On beş hazır düzen:** bakırın ABC katmanları, HMK demir, magnezyumun ABAB’si, polonyum, Bragg’ın NaCl’si, CsCl, elmasın dörtyüzlüleri, grafit, silisyum yongasının (100) düzlemi, fluorit, perovskit, rutil, vürtzit, östenitte karbon ve boş bir hücre.
- **Altı araç:** **X-ışını kırınımı** (altı tüp, Scherrer genişlemesi, iki kristali karşılaştırma, tepe tablosu ve “bilinmeyen toz” oyunu); **düzlemler ve kayma** (düzlemdeki atom deseni ve bir sonraki katman, düzlem ve doğrultu yoğunlukları, kayma sistemleri); **istif dizileri** (ABC dizisi yaz; Ramsdell ve Jagodzinski gösterimleri, altıgenlik, SiC politipleri); **yarıçap oranı** (dört çokyüzlünün kesitleri ve kuralın on beş bileşikte tutup tutmadığı); **boşluklar ve çelik** (on metalin boşluk yarıçapları, karbon, azot, bor ve hidrojenle karşılaştırma); **alaşımlar** (Vegard yasası, altlıkla örgü uyumsuzluğu ve kırınım tepesinin kayması).
- **Başvuru:** yedi kristal sistemi ve on dört Bravais kafesi, yapı türleri tablosu, 61 kristalin kataloğu (hesaplanan ve ölçülen yoğunluk), Shannon iyon yarıçapları, X-ışını tüpleri, sözlük, 1611’den 2019’a tarihçe, yedi yaygın yanlış, Türkiye’den kristaller (Tuz Gölü ve Çankırı tuzu, bor mineralleri, Milas diasporu) ve laboratuvar güvenliği.
- **Sekiz bölümlük teori**, sekiz “kendin dene” sorusu, paylaşım kodu, geri alma, CSV ve görüntü indirme.

### Model

Her kristal hücre vektörleri ve atomların kesirli konumlarıyla tanımlı; vürtzit ve rutilde iç parametre $u$ da var. Yoğunluk ve doluluk

$$\rho = \frac{\sum M_j}{N_A V},\qquad \varphi = \frac{\sum \tfrac{4}{3}\pi r_j^3}{V}$$

ile, düzlem aralığı ters örgüden ($d_{hkl} = 1/|\mathbf G_{hkl}|$) hesaplanıyor. Kırınım tepeleri Bragg yasası $n\lambda = 2d\sin\theta$ ve yapı faktörü $F_{hkl}=\sum_j f_j\,e^{2\pi i(hx_j+ky_j+lz_j)}$ ile, tepe genişliği Scherrer bağıntısı $\beta = 0{,}9\lambda/(L\cos\theta)$ ile bulunuyor. Boşluk yarıçapları, boşluk noktasından en yakın atom yüzeyine olan uzaklık olarak sayısal hesaplanıyor.

### Doğrulama

- **Doluluk:** basit kübik, HMK, YMK ve elmas için 0,5236 / 0,6802 / 0,7405 / 0,3401 (π/6, √3π/8, π/(3√2), √3π/16). İdeal c/a’lı SPA 0,7405 ve 12 komşu veriyor.
- **Koordinasyon:** on yapıda ders kitabı değerleri (6, 8, 12, 6, 8, 4, 4, 3, 4, 6); fluoritte Ca 8 ve F 4, perovskitte Ti–O 6 ve Sr–O 12.
- **Yoğunluk:** yalnız kafes sabitinden hesaplanan yoğunluk, ölçülmüş 61 değerin hepsiyle %2 içinde; en büyük fark kalsiyumda (%1,6). Demirin kafes sabiti ve yoğunluğundan Avogadro sayısı 6,0223×10²³.
- **Kırınım (Cu Kα):** Cu(111) 43,32°, Cu(200) 50,45°, Fe(110) 44,67°, Si(111) 28,44°, NaCl(200) 31,70°, grafit(002) 26,55°, ZnO(101) 36,25°, TiO₂(110) 27,44°; standart kartlarla 0,02° içinde. YMK(100), HMK(111) ve elmas(200) sönüyor; CsCl(100) için $|F| = 36$, CaF₂(200) için $|F| = 8$ elektron.
- **Geometri:** ideal vürtzitte dört eşit bağ ve 109,47°; rutilde 4 × 1,948 + 2 × 1,980 Å Ti–O bağı (ölçülen 1,949 ve 1,980). Yarıçap oranı sınırları 0,155 / 0,225 / 0,414 / 0,732; boşluklar YMK’de 0,414 r ve 0,225 r, HMK’de 0,155 r ve 0,291 r.
- **İstif, düzlem, alaşım:** ABC, AB, ABAC, ABCB ve ABCACB dizilerinin altıgenliği %0 / %100 / %50 / %50 / %33 ve hepsinin doluluğu 0,7405. YMK’de (111), (100), (110) yoğunlukları $4/\sqrt3$, 2, $\sqrt2$ atom/a². Scherrer profili 20 nm’lik taneleri geri veriyor. Vegard yasası InP’ye uyumlu InGaAs için x = 0,532 buluyor (bilinen 0,53).

18 testin tamamı sayfanın içinden de çalıştırılabilir.

Kaynaklar: R. W. G. Wyckoff, *Crystal Structures* (1963–1964); *CRC Handbook of Chemistry and Physics*; American Mineralogist Crystal Structure Database; R. D. Shannon, *Acta Cryst.* A32, 751 (1976); B. Cordero ve ark., *Dalton Trans.* 2832 (2008); ICDD toz kırınım kartları; W. L. Bragg, *Proc. R. Soc. A* 89, 248 (1913); L. Vegard, *Z. Phys.* 5, 17 (1921); L. Pauling, *J. Am. Chem. Soc.* 51, 1010 (1929); T. C. Hales ve ark., *Forum Math. Pi* 5, e2 (2017).

### Basitleştirmeler

Atomlar sert küreler; metallerde ve kovalent kristallerde yarıçap en yakın komşu uzaklığının yarısı, iyonik kristallerde Shannon iyon yarıçapları. Atom saçılma çarpanı nitel bir yaklaşım olduğu için tepe yerleri kesin, şiddetler yaklaşıktır; Kα₂ çizgisi, soğurma ve tercihli yönelim yok. Kristaller kusursuz; kafes sabitleri oda sıcaklığında (östenit 1000 °C’de). Yarıçap oranı kuralı iyonları sert küre sayar ve bu yüzden bazı bileşiklerde şaşar; araç bunu gösterir.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
