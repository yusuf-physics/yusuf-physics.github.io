# M2 — Analiz I: Limitin Hikâyesi (Tek Değişkenli Analiz) — plan

Başlangıç: 21 Aralık 2026 (zamanlanmış görev). Hedef: ≥ 200 A4 sayfa (11 pt). Kısım 0 (ortak/kuram-kurma*.tex) ≈ 40 s.,
ön kısım ≈ 7 s., 15 bölüm × ≈ 12–14 s., ekler + kaynakça ≈ 15 s. → ≈ 250–270 s.

## Ortak kurallar
- Biçim M1 ile aynı: `\chapter` + `\label{bNN:ch}`, epigraf, `hikaye`, `\section`'lar, tanım/teorem + **eksiksiz kanıt**,
  ≥4 `ornek`, `etki`/`felsefe`/`sasirtan`/`kuramnotu` kutuları, 1–2 TikZ/pgfplots şekli, `ozet`, `\alistirmalar` + 12–16 alıştırma
  (son 2–3 `\item\zor`), `bolumler/yanit-bNN.tex`. Başka bölüme `\ref` yok, düz metin ("Bölüm~6"). `\div` yok, ondalık `{,}`.
- M1'in Bölüm 10'u reel sayıları Dedekind kesitleri ve Cauchy dizileriyle **inşa etti**; M2 tam sıralı cisim aksiyomlarından başlar,
  inşayı yeniden yapmaz. Kısım 0 Weierstrass fonksiyonunu, Dirichlet fonksiyonunu ve Berkeley'i kısaca anlattı; M2 bunları
  derinleştirir, kısa göndermeyle.
- Mantıksal sıra: exp, log, sin, cos **Bölüm 14'te** kuvvet serileriyle kesin olarak kurulur; daha önceki bölümlerde bunların lise
  özellikleri "Bölüm 14'te kanıtlanacak" notuyla örneklerde kullanılabilir, ama hiçbir teoremin kanıtı bunlara dayanmaz.

## Bölümler
Kısım I — Sonsuz Süreçler
1. b01-tuketme — Zenon, Eudoxus, Arşimet: tüketme yöntemi. Zenon paradoksları; ölçülemezlik; Eudoxus orantı tanımı (Öğeler V, Tnm 5)
   ve Dedekind'e benzerliği; Öğeler X.1 (kanıt); XII.2 (çember alanları, çifte olmayana ergi); Arşimet parabol kesmesinin alanı (tam kanıt);
   π için 96-gen sınırları (yineleme); Yöntem el yazması (palimpsest); Oresme ve harmonik seri; Kerala okulu. Felsefe: potansiyel/edimsel sonsuz.
2. b02-reel-sayilar — Tam sıralı cisim aksiyomları; mutlak değer, üçgen eşitsizliği, Bernoulli eşitsizliği; sup/inf; tamlık; Arşimet özelliği;
   Q'nun yoğunluğu; n'inci kök varlığı; iç içe aralıklar; sayılamazlık; ondalık açılımlar, 0,999…=1; genişletilmiş reel doğru.
3. b03-diziler — ε–N; teklik, sınırlılık, limit kuralları, sıkıştırma; monoton yakınsaklık; e=lim(1+1/n)^n (J. Bernoulli 1683);
   Heron yinelemesi; altdiziler, Bolzano–Weierstrass; Cauchy ölçütü; limsup/liminf; Fibonacci ve altın oran.
4. b04-seriler — kısmi toplamlar; geometrik; harmonik (Oresme); Cauchy yoğunlaştırma, p-serileri; karşılaştırma, oran, kök testleri;
   Leibniz (alterne); mutlak/koşullu; Riemann yeniden düzenleme teoremi (tam kanıt) ve Dirichlet 1837; Cauchy çarpımı (Mertens);
   Grandi serisi; Basel probleminin hikâyesi (kesin kanıt Bölüm 12'de).
Kısım II — Limit ve Süreklilik
5. b05-fonksiyon-limit — fonksiyon kavramının evrimi (Leibniz, J. Bernoulli 1718, Euler 1748, titreşen tel tartışması, Fourier, Dirichlet 1837);
   ε–δ limit; dizisel karakterizasyon; tek yanlı limitler; sonsuzda limit; limit kuralları; Dirichlet ve Thomae fonksiyonları.
6. b06-sureklilik — Bolzano 1817; süreklilik tanımları; ara değer teoremi (sup kanıtı); sabit nokta; uç değer teoremi; düzgün süreklilik
   ve Heine 1872; monoton fonksiyonların süreksizlikleri sayılabilir; ters fonksiyonun sürekliliği; Thomae irrasyonellerde süreklidir;
   yalnız rasyonellerde sürekli fonksiyon yoktur (Baire, derinlik).
Kısım III — Türev
7. b07-turev — Fermat (yeterlilik), Barrow, Newton (akışlar, 1665–66, De analysi 1669), Leibniz (1684 Nova methodus, 1675 ∫), öncelik kavgası
   (Commercium Epistolicum 1712), Berkeley 1734; türev tanımı; türevli ⇒ sürekli; kurallar (çarpım, bölüm, zincir: Carathéodory
   biçimiyle tam kanıt, ters fonksiyon); Leibniz kuralı; x²sin(1/x).
8. b08-ortalama-deger — Fermat iç uç değer; Rolle 1691 (ve Rolle'ün hesaba muhalefeti); Lagrange OD teoremi; Cauchy OD teoremi;
   monotonluk; Darboux 1875; L'Hôpital kuralı (0/0 ve ∞/∞, tam kanıt) ve L'Hôpital–Bernoulli anlaşması; konveksite, AO–GO;
   Newton yönteminin karesel yakınsaması.
9. b09-taylor — Gregory, Newton, Taylor 1715, Maclaurin 1742, Lagrange 1797 programı; Taylor teoremi (Lagrange ve Peano kalanları);
   Cauchy 1823: e^{-1/x²}; yüksek türev testi; e'nin irrasyonelliği (Fourier); sayısal yaklaşımlar.
Kısım IV — İntegral
10. b10-riemann-integrali — Cavalieri, Fermat'nın geometrik bölüntüsüyle ∫x^n; Riemann 1854; Darboux 1875 toplamları; incelme lemması,
    Riemann ölçütü; monoton ve sürekli fonksiyonların integrallenebilirliği; özellikler; Dirichlet (değil), Thomae (evet).
11. b11-temel-teorem — Barrow 1670; Newton ve Leibniz; temel teoremin iki parçası (tam kanıt); integraller için OD teoremi; yerine koyma,
    kısmi integrasyon; Taylor'ın integral kalanı; Wallis çarpımı (1656) ve ∞ işareti.
12. b12-genellestirilmis-integral — genelleştirilmiş integraller; integral testi; ∫sin x/x; Gamma (Euler–Goldbach 1729–30);
    Stirling formülü (tam kanıt); Basel problemi: Euler 1735 ve kesin kanıt (kotanjant toplamı).
Kısım V — Fonksiyon Dizileri ve Sınırlar
13. b13-duzgun-yakinsaklik — Cauchy 1821 toplam teoremi ve Abel 1826 karşı örneği; noktasal/düzgün; Seidel ve Stokes 1847; Weierstrass
    M-testi; limitin sürekliliği, terim terim integral ve türev teoremleri (tam kanıt); Dini teoremi.
14. b14-kuvvet-serileri — yakınsaklık yarıçapı (Cauchy–Hadamard); terim terim türev; Abel teoremi (1826) ve ln 2, π/4 (Madhava–Gregory–Leibniz);
    exp, log, sin, cos ve π'nin kesin inşası; Euler formülü; π'nin irrasyonelliği (Niven 1947).
15. b15-canavarlar — hiçbir yerde türevlenemeyen sürekli fonksiyon (Weierstrass 1872; Takagi–van der Waerden ile tam kanıt); Hermite ve Poincaré;
    Weierstrass yaklaşım teoremi (1885) ve Bernstein polinomlarıyla tam kanıt (1912); Peano eğrisi (1890); Volterra; Riemann integralinin
    sınırları ve Lebesgue'e bakış; Robinson'un standart dışı analizi (1961) ve sonsuz küçüklerin dönüşü.

Ekler: A. Formül ve teorem özeti; B. Kronoloji; C. Kim kimdir?; D. Seçilmiş yanıtlar (Kısım 0 + 15 bölüm). Kaynakça + Kısım 0 kaynakları.
