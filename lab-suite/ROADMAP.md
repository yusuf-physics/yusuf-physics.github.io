# LabSuite — Eksikler (önem sırasına göre) ve durum

Öncelik ölçütü: (1) birçok cihazı birden etkileyen altyapı, (2) kullanıcının istediği cihazlardaki eksik ölçümler,
(3) laboratuvarda sık kullanılan yeni cihazlar, (4) destek/çevre cihazları.

## A. Altyapı (en önemli)
1. ✅ İç içe parametre döngüleri (ör. her T için her açıda R(B)) — `Step.loops`
2. ✅ 2B harita (raster) ölçüm altyapısı + ısı haritası grafiği — `Measurement.y / sweep_y`
3. ✅ Gerçek donanım sürücü şablonlarının genişletilmesi (elektromıknatıs + gaussmetre ile R(B), lock-in ölçümleri)

## B. 2B haritalar (mevcut cihazlarda)
4. ✅ AFM topografi görüntüsü + KPFM + iletken AFM (c-AFM)
5. ✅ MFM 2B domen görüntüsü
6. ✅ Konfokal PL/Raman haritası (attoDRY konfokal çubuğu, Raman)
7. ✅ Kerr mikroskobu domen görüntüsü
8. ✅ XRD ters uzay haritası (RSM) ve kutup şekli
9. ✅ SEM görüntüsü (SE/BSE) ve EDX element haritası

## C. İstenen cihazlarda eksik ölçümler
10. ✅ attoDRY2100 RF çubuğu: FMR ve rezonatör ölçümü
11. ✅ Transport: van der Pauw, termal transport (Seebeck/ANE/spin Seebeck), USMR, 1/f gürültü
12. ✅ Dilution fridge: Hahn eko (T2E), tek atış okuma doğruluğu, Josephson anahtarlama histogramı, rezonatör f(T) (kinetik endüktans)
13. ✅ PPMS: termal transport (TTO), He-3 opsiyonu (0.35 K)
14. ✅ MOKE: vektör MOKE, Kerr spektroskopisi
15. ✅ VSM: IRM/DCD remanans eğrileri ve Henkel grafiği
16. ✅ VNA: zaman alanı (TDR), sabit alanda frekans taramalı FMR
17. ✅ ESR: darbeli ESR (Hahn eko T2, inversion recovery T1), g-tensörü açı bağımlılığı
18. ✅ XPS: derinlik profili, açı çözümlü XPS (ARXPS), UPS / iş fonksiyonu
19. ✅ XRD: GIXRD
20. ✅ Lazer: PDH frekans kilitleme hata sinyali, darbe otokorelasyonu
21. ✅ Litografi: geliştirme süresi testi, EBL dikiş/hizalama testi, Heidelberg gri-ton kalibrasyonu
22. ✅ Büyütme: co-sputter bileşim kalibrasyonu, çok katmanlı yığın reçetesi

## D. Yeni cihazlar
23. ✅ Optik mikroskop (2B malzeme optik kontrastı ile katman sayısı)
24. ✅ Ticari Hall ölçüm sistemi (van der Pauw + Hall, sıcaklık taraması)
25. ✅ UV-Vis-NIR spektrofotometre (Tauc grafiği) ve FTIR
26. ✅ FIB (odaklanmış iyon demeti: kesit, TEM lamel)
27. ✅ TEM (SAED kırınım halkaları, EELS)
28. ✅ 2B malzeme transfer istasyonu
29. ✅ Islak kimya tezgâhı (ıslak aşındırma + lift-off)
30. ✅ Plazma asher (rezist kaldırma)
31. ✅ Kritik nokta kurutucu (CPD)
32. ✅ RGA (artık gaz analizörü)
33. ✅ He sızıntı dedektörü
34. ✅ Glovebox (O2/H2O, rejenerasyon)
35. ✅ Temiz oda partikül sayacı (ISO 14644-1)

## F. Temel cihazlar — 2. tur (önem sırasına göre)
36. ✅ Rezist işleme: HMDS astarı, kaplama sonrası pişirme (soft bake / PEB / hard bake), geliştiriciler, sökücüler (remover)
37. ✅ Oksidasyon odası: tünel bariyeri için doğal/plazma oksidasyon (AlOx, MgO) + termal SiO2 fırını (Deal–Grove)
38. ✅ O2 plazma temizleyici (yüzey temizliği, hidrofilikleştirme, hidrofobik geri dönüş)
39. ✅ Vakum sistemi: pompalar ve vakum ölçerler (pompalama eğrisi, basınç artış testi, ölçer gaz düzeltmesi)
40. ✅ Sıcaklık kontrolcüsü + akışlı kriyostat (LN2/LHe): PID ayarı, soğuma, termometre kalibrasyonu
41. ✅ Osiloskop + fonksiyon/sinyal jeneratörü (örnekleme, bant genişliği, FFT)
42. ✅ RF spektrum analizörü (RBW, gürültü tabanı, harmonikler)
43. ✅ Gaussmetre / mıknatıs kalibrasyonu (B–I eğrisi, kalıntı alan, homojenlik)
44. ✅ Temas açısı goniometresi (Young, Owens–Wendt yüzey enerjisi)
45. ✅ Lazer ışın profilleyici + güç ölçer (bıçak kenarı, M²)
46. ✅ SEM numune kaplayıcı (Au/Pd, karbon)

## E. Kalan (en düşük öncelik / sonraki aşama)
- Soğutma suyu chiller'ı, DI su sistemi, N2/basınçlı hava hatları, hassas terazi (altyapı — ölçüm arayüzü gerektirmez)
- EBSD, nano-SIMS, APT, Mössbauer, nötron/senkrotron (laboratuvar dışı)
- Gerçek cihazlarla sürücülerin doğrulanması (cihaz başında yapılmalı)
- Web/mobil önizleme sürümü
