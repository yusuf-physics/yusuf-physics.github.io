---
title: "Periyodik Tablo: Ayrıntılı Element Bilgileri ve DFT Pseudopotansiyelleri"
date: 2026-12-09T07:15:00+03:00
summary: "118 elementin fiziksel, atomik ve elektronik özellikleri, izotopları ve kristal yapıları; DFT hesapları için SSSP, PseudoDojo, pslibrary, SG15, GBRV ve VASP pseudopotansiyel tablolarına bağlantılar, Hubbard U ve POTCAR önerileri, hazır Quantum ESPRESSO ve VASP girdi şablonları. Tarayıcıda ve Android'de internetsiz çalışır."
tags: ["Kimya", "DFT", "Quantum ESPRESSO", "Uygulama", "Android"]
category: "Uygulama"
simulasyon: "arac"
---

Hesaplamalı yoğun madde çalışırken sürekli aynı şeylere bakıyorum: bir elementin elektron dizilimi, kristal yapısı ve örgü sabiti, hangi pseudopotansiyeli kullanacağım, VASP'ta hangi POTCAR'ın önerildiği, manyetik başlatmam gerekip gerekmediği, oksitlerde hangi U değerinin kullanıldığı… Bunları tek yerde toplayan, her elemente tıklayınca ayrıntılı bilgi veren bir periyodik tablo hazırladım.

<div class="app-actions">
<a class="pdf-card" href="/periyodik/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="5" height="5" rx="1"/><rect x="16" y="4" width="5" height="5" rx="1"/><rect x="3" y="11" width="5" height="5" rx="1"/><rect x="9.5" y="11" width="5" height="5" rx="1"/><rect x="16" y="11" width="5" height="5" rx="1"/><path d="M6 20h12"/></svg></span>
  <span class="pdf-text"><strong>Periyodik tabloyu aç</strong><small>Tarayıcıda çalışır · iPhone dahil her cihazda</small></span>
</a>
<a class="pdf-card" href="/periyodik/Periyodik-Tablo.apk" download>
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg></span>
  <span class="pdf-text"><strong>Android uygulamasını indir (APK)</strong><small>Sürüm 1.0 · 145 KB · Android 7.0 ve üzeri · internetsiz çalışır</small></span>
</a>
</div>

<div class="app-shots">
  <figure><img src="/periyodik/ekran/3-detay.jpg" alt="Demir (Fe) element kartı: Türkçe açıklama ve temel bilgiler" loading="lazy"><figcaption>Element kartı</figcaption></figure>
  <figure><img src="/periyodik/ekran/4-dft.jpg" alt="Demir için DFT sekmesi: POTCAR önerisi Fe_pv, Hubbard U 5,3 eV, başlangıç manyetik moment" loading="lazy"><figcaption>DFT sekmesi</figcaption></figure>
  <figure><img src="/periyodik/ekran/5-qe-girdi.jpg" alt="Demir için bcc yapıda hazır Quantum ESPRESSO pw.x girdisi" loading="lazy"><figcaption>QE girdi şablonu</figcaption></figure>
</div>

![Elektronegatifliğe göre renklendirilmiş periyodik tablo](/periyodik/ekran/2-isi-haritasi.jpg)

### Tablo

- **Renklendirme:** kategori, blok (s, p, d, f), kristal yapı ve DFT notları (manyetik / +U / f-elektron) ile; ya da ısı haritası olarak elektronegatiflik, atom kütlesi, yoğunluk, erime ve kaynama noktası, atom ve kovalent yarıçap, iyonlaşma enerjisi, elektron ilgisi, ısıl iletkenlik, yer kabuğundaki bolluk ve keşif yılı.
- **Sıcaklıkta faz:** Kaydırıcıyla 0–6000 K arasında bir sıcaklık seçin; hangi elementlerin katı, sıvı ya da gaz olduğu anında görünür.
- **Arama:** Türkçe ya da İngilizce ad, sembol, atom numarası veya kategoriyle ("demir", "Fe", "26", "soy gaz"). Enter ile ilk eşleşme açılır.
- **Liste görünümü:** Telefonda rahat kullanım için sıralanabilir liste.

### Element kartı

Bir elemente dokunun; altı sekmeli bir kart açılır. Oklarla (ya da telefonda sağa-sola kaydırarak) bir sonraki elemente geçilir; adres çubuğuna `#Fe` gibi bir bağlantıyla doğrudan bir element paylaşılabilir.

- **Genel:** Türkçe açıklama ve kullanım alanları; atom kütlesi (belirsizliğiyle), grup, periyot, blok, faz, görünüş, keşfeden, keşif yılı ve yeri, adın kökeni, CAS numarası, Goldschmidt sınıfı, Wikipedia özeti ve İngilizce ayrıntılı açıklama.
- **Özellikler:** Yoğunluk, erime/kaynama noktası (K ve °C), erime ve buharlaşma ısısı, özgül ve molar ısı, molar hacim, kristal yapı ve örgü sabiti, ısıl iletkenlik, elektriksel özdirenç, ses hızı, hacim ve Young modülü, Mohs sertliği, yer kabuğunda ve deniz suyunda bolluk.
- **Elektronik yapı:** Soy gaz gösterimi ve tam elektron dizilimi, Bohr modeli, Hund kuralına göre doldurulmuş değerlik orbital kutuları, tüm yükseltgenme basamakları (yaygın olanlar vurgulu), Pauling ve Allen elektronegatifliği, elektron ilgisi, ardışık iyonlaşma enerjileri grafiği, atom/kovalent/van der Waals/metalik yarıçaplar, polarizebilite.
- **İzotoplar:** Kararlı ve uzun ömürlü izotopların kütlesi, doğal bolluğu, yarı ömrü, nükleer spini, g-çarpanı ve kuadrupol momenti (NMR ve GIPAW hesapları için).
- **DFT · Pseudopotansiyel:** Aşağıda.
- **Bağlantılar:** Vikipedi (TR/EN), PubChem, Royal Society of Chemistry, WebElements, NIST atom spektrumları ve iyonlaşma enerjileri, Materials Project, mindat; tablodaki komşu elementler.

### DFT sekmesi

Her element için:

- **Değerlik dizilimi** ve metalik olup olmadığı (smearing gerekip gerekmediği).
- **VASP POTCAR önerisi:** Materials Project'in kullandığı POTCAR (ör. `Fe_pv`) ile PBE.54 ve PBE.64 temel setlerindeki seçimler; `_pv`, `_sv`, `_d`, `_3` gibi soneklerin anlamı.
- **Hubbard U:** Materials Project'in oksit ve florürlerde kullandığı U değerleri (Co, Cr, Fe, Mn, Mo, Ni, V, W), QE 7.1+ `HUBBARD` sözdizimiyle.
- **Başlangıç manyetik momenti** (MAGMOM) ve manyetik sistemler için notlar.
- **Hesap notları:** f-elektronları (f-çekirdekte pseudopotansiyel, DFT+U), ağır elementlerde spin-yörünge ve tam göreli pseudopotansiyeller, van der Waals düzeltmesi gereken katmanlı/moleküler katılar, yarı-çekirdek durumları gereken alkali ve erken geçiş metalleri, hafif atomlarda sıfır nokta enerjisi.
- **Pseudopotansiyel kütüphanelerine bağlantılar:** [SSSP Efficiency](https://www.materialscloud.org/discover/sssp/table/efficiency) ve [Precision](https://www.materialscloud.org/discover/sssp/table/precision) (Materials Cloud), [PseudoDojo](https://www.pseudo-dojo.org/), [Quantum ESPRESSO pseudopotansiyel tablosu](https://pseudopotentials.quantum-espresso.org/legacy_tables), [pslibrary](https://github.com/dalcorso/pslibrary), [SG15 ONCV](http://www.quantum-simulation.org/potentials/sg15_oncv/), [GBRV](https://www.physics.rutgers.edu/gbrv/), [ABINIT JTH PAW](https://www.abinit.org/psp-tables), [CP2K GTH](https://github.com/cp2k/cp2k-data), [VASP PAW listesi](https://www.vasp.at/wiki/index.php/Available_PAW_potentials) ve doğrulama için [NIST atom referans verileri](https://www.nist.gov/pml/atomic-reference-data-electronic-structure-calculations). Her bağlantının yanında kütüphanenin türü (norm-korumalı, ultrasoft, PAW), hangi kodlarla kullanıldığı ve ne zaman tercih edileceği yazıyor.
- **Yapı veritabanları:** O elementin Materials Project, OQMD ve Crystallography Open Database kayıtları.
- **Hazır girdiler:** bcc, fcc, sc, elmas ve hcp yapılı elementler için deneysel örgü sabitiyle `vc-relax` yapan bir Quantum ESPRESSO `pw.x` girdisi ile VASP POSCAR ve INCAR (MP ayarlarına dayalı); tek dokunuşla kopyalanır.

Kesme enerjileri (ecutwfc/ecutrho) pseudopotansiyel dosyasına özgü olduğu için şablonda bilerek genel bir değerle bırakıldı; doğru değeri indirdiğiniz dosyanın SSSP ya da PseudoDojo tablosundan alıp yakınsama testi yapmak gerekir.

### Kurulum (Android)

1. Yukarıdaki düğmeyle APK dosyasını indirin ve dosyaya dokunun.
2. Telefon "bilinmeyen uygulamalara izin ver" diye sorarsa, dosyayı açtığınız uygulama için izin verin.
3. Play Koruma "tanınmayan uygulama" uyarısı gösterirse "Yine de yükle"yi seçin; uygulama Play Store'dan gelmediği için bu uyarı normaldir.

Uygulama yalnızca dış bağlantıları açmak için internet kullanır; tablo ve tüm element bilgileri telefonda durur. Tarayıcı sürümü de bir kez açıldıktan sonra çevrimdışı çalışır ve Chrome/Edge'de "Uygulamayı kur" ile ana ekrana eklenebilir.

### Kaynaklar

- Element özellikleri, izotoplar, yükseltgenme basamakları, kristal yapı ve örgü sabitleri: [mendeleev](https://github.com/lmmentel/mendeleev) (MIT).
- Materials Project VASP ayarları (POTCAR seçimi, Hubbard U, MAGMOM), özdirenç ve mekanik özellikler: [pymatgen](https://pymatgen.org) (MIT).
- Tablo yerleşimi, kategori, görünüş ve Wikipedia özetleri: [Periodic-Table-JSON](https://github.com/Bowserinator/Periodic-Table-JSON) (CC BY-SA 3.0).
- Türkçe adlar ve açıklamalar bu uygulama için yazıldı.

Kaynak kodu ve veri üretme betiği [GitHub'da](https://github.com/yusuf-physics/yusuf-physics.github.io/tree/main/static/periyodik) duruyor.
