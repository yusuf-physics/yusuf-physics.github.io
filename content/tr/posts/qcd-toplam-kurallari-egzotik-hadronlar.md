---
title: "Kuantum Renk Dinamiği Toplam Kuralları ve Egzotik Hadronlar"
date: 2026-12-06
summary: "SVZ toplam kurallarını sıfırdan kurup skaler [cq][c̄q̄] tetrakuarkın kütlesini sonuna kadar hesaplayan 44 sayfalık bir çalışma notu: türetme, Borel penceresi, belirsizlik bütçesi ve satır satır açıklanmış Python ve Mathematica kodu."
tags: ["Fizik", "QCD", "Toplam Kuralları", "Egzotik Hadronlar"]
category: "Çalışma notu"
pdf: "/QCD_Toplam_Kurallari_Egzotik_Hadronlar.pdf"
pdfPages: 44
math: true
---

QCD'nin Lagrangian'ı birkaç satırdır. Ama hadronların kütleleri bu Lagrangian'dan nasıl çıkar? Düşük enerjide bağlaşım güçlüdür ve pertürbasyon teorisi tek başına çalışmaz. Shifman, Vainshtein ve Zakharov'un 1979'daki fikri bu soruya analitik bir köprü kurar. Aynı korelasyon fonksiyonu bir yanda kuark-gluon dilinde, öbür yanda hadron dilinde yazılır ve ikisi bir dağılım bağıntısıyla eşitlenir. Bu çalışma notu o köprüyü sıfırdan kuruyor ve bir egzotik hadronun kütlesini gerçekten hesaplıyor.

### Notun yolu

- **Temeller:** Gell-Mann'dan asimptotik özgürlüğe kısa bir tarih; QCD Lagrangian'ı, renk cebiri, yoğuşmalı kuark propagatörü ve vakum yoğuşmaları
- **Yöntemler:** toplam kurallarının örgü QCD, ChPT, HQET/NRQCD, Dyson–Schwinger, AdS/QCD ve etkin alan teorileriyle karşılaştırması
- **Makine dairesi:** dağılım bağıntıları, operatör çarpım açılımı (OPE) ve toplam kuralı türleri: Borel, FESR, moment, Gauss, üç-nokta, ışık-konisi ve ortam içi
- **Tarif:** bir parçacığa sekiz adımda toplam kuralı uygulamak; $\rho$ mezonu ve $D$ mezonu üzerinde örnek
- **Egzotik hadronlar:** $X(3872)$, $Z_c(3900)$, $T_{cc}^+$, $P_c$ pentakuarkları, hibritler, glueball'lar ve Fierz dönüşümünün yorum sorunu

### Çözümlü örnek: skaler $[cq][\bar c\bar q]$ tetrakuark

Notun kalbi, $J^{PC}=0^{++}$ bir diquark-antidiquark durumunun spektral yoğunluğunun sıfırdan türetilmesi. Lider mertebede korelatör, bir diquark döngüsü ile bir antidiquark döngüsünün çarpımına ayrışıyor. Bu da spektral yoğunluğu iki döngünün faz uzayı **evrişimi** olarak yazmaya izin veriyor. Formül kütlesiz sınırda üç bağımsız yolla sınanıyor ve sonuçlar $10^{-8}$ düzeyinde çakışıyor. Borel penceresi analizinden sonuç

$$m_X = 3{,}85 \pm 0{,}08\ \text{GeV},\qquad \lambda_X = (2{,}16 \pm 0{,}33)\times 10^{-2}\ \text{GeV}^5$$

çıkıyor. Bu da $X(3915)$ ve $\chi_{c0}(3860)$ gibi $0^{++}$ adaylarının bölgesine düşüyor. Not yöntemin zayıf noktalarını da saklamıyor. Kuark yoğuşması baskın, Borel pencereleri dar ve kutup kütlesi kullanılınca pencere tamamen kayboluyor. Akımın iç yapı hakkında doğrudan bilgi vermediği de ayrıca tartışılıyor.

### Kod

Hesabın tamamı yaklaşık 30 saniyede çalışan, yalnızca NumPy gerektiren bir Python betiğiyle yapıldı. Not, betiği bölüm bölüm açıklıyor ve aynı hesabın Mathematica karşılığını da veriyor. Betiği buradan indirebilirsiniz: [qcd_tetrakuark_toplam_kurali.py](/qcd_tetrakuark_toplam_kurali.py).

> **Not:** Bu, notun gözden geçirilmiş sürümüdür. Matematik dizgisi ve tablolar yeniden düzenlendi. GMOR bağıntısı belgedeki $f_\pi\approx130$ MeV normalizasyonuna uygun hâle getirildi. Bütün sayılar koda yeniden çalıştırılarak denetlendi. Kaynakça ezberden derlenmiştir; bir kaynağı kullanmadan önce INSPIRE-HEP üzerinden doğrulayın. Mathematica kodu çalıştırılmamıştır, Python çıktısı referans alınmalıdır.
