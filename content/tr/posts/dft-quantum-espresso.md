---
title: "Yoğunluk Fonksiyonel Teorisi ve Quantum ESPRESSO: Teoriden Süperiletkenlik ve Magneto-İyonik Uygulamalara"
date: 2026-12-06
summary: "Kohn–Sham denklemlerinden elektron–fonon çiftlenimine, oksijen göçünden manyetik anizotropiye: makalelere dayalı, gerçekten çalıştırılmış girdi dosyaları ve Python kodlarıyla 144 sayfalık Türkçe uygulamalı bir DFT ders kitabı."
tags: ["Fizik", "DFT", "Quantum ESPRESSO", "Süperiletkenlik", "Magneto-İyonik"]
category: "Ders kitabı"
pdf: "/DFT_Quantum_ESPRESSO.pdf"
pdfPages: 144
math: true
---

Bir katının örgü sabiti, bant aralığı, manyetik momenti, fonon frekansları, hatta süperiletken geçiş sıcaklığı ilke olarak tek bir denklemin içinde saklıdır: elektronlar ve çekirdeklerden oluşan sistemin Schrödinger denklemi. Sorun, bu denklemin $3N_e$ boyutlu dalga fonksiyonunun pratikte hiçbir zaman saklanamayacak kadar büyük olmasıdır. Yoğunluk fonksiyonel teorisi (DFT) bu duvarı, dalga fonksiyonu yerine yalnızca üç boyutlu elektron yoğunluğu $n(\mathbf{r})$ ile çalışarak aşar.

Bu kitap, deneysel ya da kuramsal yoğun madde fiziğinde çalışan ve bir DFT koduyla ilk kez karşılaşan araştırmacılar için yazıldı. Özellikle **süperiletkenlik** ve **magneto-iyonik** sistemler üzerinde çalışmış, şimdi bu sistemleri ilk ilkelerden modellemek isteyen okur düşünülerek hazırlandı. Her yöntem orijinal makalesine dayanır ve her denklem, Quantum ESPRESSO'da karşılık geldiği girdi parametresiyle ilişkilendirilir.

### Üç kısım

**I. Teorik temeller.** Çok-cisim probleminden Born–Oppenheimer'a, Hohenberg–Kohn teoremlerinden Kohn–Sham yaklaşımına. LDA, GGA, meta-GGA, hibrit fonksiyoneller, DFT+$U$ ve van der Waals düzeltmeleri; düzlem dalgalar, psödopotansiyeller ve PAW; öz-uyumlu döngü, Hellmann–Feynman kuvvetleri, DFPT ile örgü dinamiği ve kolinear olmayan manyetizma ile spin–yörünge etkileşimi. Bu kısımda yaklaşık 70 satırlık bir Python programıyla **sıfırdan bir Kohn–Sham kodu** da yazılıyor: He ve Ne atomlarının LDA toplam enerjileri bu kodla hesaplanıyor.

**II. Quantum ESPRESSO uygulamada.** Kurulum ve paralel çalıştırma, satır satır açıklanmış bir `pw.x` girdisi, kesme enerjisi ve $\mathbf{k}$-noktası yakınsama testleri, bant yapısı ve durum yoğunluğu, yapı optimizasyonu ve esneklik sabitleri, `ph.x`, `q2r.x` ve `matdyn.x` ile fonon hesapları. Python ile otomasyon (ASE, pymatgen, AiiDA) ve ileri yöntemler: AFM-II CoO'da DFT+$U$, spin–yörünge çiftlenimi ve manyetik anizotropi, iyon göçü bariyerleri için NEB, Wannier fonksiyonları, Bader analizi ve Fermi yüzeyleri.

**III. Araştırma uygulamaları.** Elektron–fonon süperiletkenliği: BCS'den Migdal–Eliashberg teorisine, McMillan ve Allen–Dynes formüllerine, kitabın kendi Eliashberg çözücüsüne. Al, Nb, iki aralıklı süperiletken MgB$_2$ ve yüksek basınçlı hidrürler (H$_3$S, LaH$_{10}$) örnekleri. Magneto-iyonik sistemler: Co'dan CoO'ya oksidasyonun manyetik momente etkisi, Co(0001) yüzeyinde oksijen, hidrojen yüklemesi, Co/MgO arayüzünde manyetik anizotropi, elektrik alan altında levhalar ve göç bariyerleri. Son bölüm iki alanı birleştiriyor: **iyonik kapılama ile süperiletkenliği ayarlamak.**

### Gerçekten çalıştırılmış hesaplar

Kitaptaki tablo ve şekillerin hepsi, metinde verilen girdilerle Quantum ESPRESSO 7.6 ve Python'da gerçekten çalıştırıldı. Birkaç örnek:

- Si: $a_0 = 5{,}470$ Å, $B_0 = 88{,}6$ GPa ve PBE ile dolaylı bant aralığı $0{,}572$ eV
- Al: DFPT ile fonon dağılımı ve elektron–fonon çiftlenimi, $\lambda \approx 0{,}39$–$0{,}40$, $T_c \approx 1{,}1$–$1{,}3$ K
- bcc Fe ve hcp Co manyetik momentleri; Co(0001) levhasında yüzey ve iç katman momentleri
- AFM-II CoO'da $U$ arttıkça Co momentinin $2{,}38 \to 2{,}61\,\mu_B$ değişimi
- MgB$_2$'de $\sigma$ bantları ve 150 GPa altında H$_3$S

Yol boyunca karşılaşılan hatalar da (çöken bir elektron–fonon hesabı, yakınsamayan bir psödopotansiyel, yanlış bir bant yolu) saklanmadan anlatılıyor. Kitabın en önemli tek dersi de buradan çıkıyor: **hiçbir sayısal parametre körü körüne kopyalanmamalı**, her sistem kendi yakınsama testini ister.

Kitap; Nb'de basınç altında elektron–fonon çiftleniminden GdO$_x$ içinde proton ve oksijen göçüne uzanan **altı adım adım araştırma projesi**, bir hızlı başvuru kartı, birimler tablosu, kısa sözlük ve alıştırma ipuçlarıyla bitiyor.

> **Not:** Hesaplar 2 çekirdekli bir makinede, öğretici amaçla küçük tutulmuştur; yayın kalitesinde yakınsamış değerler değildir. Kaynakçadaki makaleler alanın iyi bilinen çalışmalarıdır, ancak DOI'ler kitap hazırlanırken bir kayıt sistemine karşı otomatik olarak doğrulanamamıştır. Bir atfı kendi çalışmanızda kullanmadan önce kontrol etmeniz önerilir.
