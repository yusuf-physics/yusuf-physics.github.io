---
title: "Her Hareket Bir Dönmedir: Öteleme ve Titreşimin Dönmeler Cinsinden Mekaniği"
date: 2026-12-06
summary: "Klasik mekanikteki öteleme, dönme ve titreşimin üçünün de dönme olarak yazılabileceği fikrini kinematik, Lagrange, Hamilton ve kuantum mekaniği düzeyinde kuran 24 sayfalık bir çalışma notu."
tags: ["Fizik", "Klasik Mekanik", "Kuantum Mekaniği", "Grup Teorisi"]
category: "Çalışma notu"
pdf: "/Her_Hareket_Bir_Donmedir.pdf"
pdfPages: 24
math: true
---

Klasik mekanikte hareket genellikle üç türe ayrılır: öteleme, dönme ve titreşim. Bu notun çıkış noktası, üçünün de yalnızca dönmeler cinsinden yazılabileceği fikri. Öteleme, yarıçapı sonsuza giden bir dönme olarak; titreşim ise uygun bir dönmenin görünüşü olarak düşünülebilir. Notta bu fikrin hangi anlamda kesin olarak doğru olduğunu ve nerede düzeltilmesi gerektiğini adım adım gösteriyorum.

Kısa cevap şu. Öteleme hem limit olarak hem de limitsiz biçimde bir dönmedir: iki zıt dönmenin bileşkesi tam bir ötelemedir. Titreşim ise "küçük yarıçaplı dönme" değildir. Ama eşit yarıçaplı iki ters dönmenin toplamıdır ve faz uzayında tam bir dönmedir.

### İçerik

- **Kinematik:** Yarıçapı sonsuza giden dönme ve üreteç limiti, iki zıt dönmenin bileşkesi (paralel park), uzayda vida hareketi ve iki yarım dönme, küre üzerinde hareket ve İnönü–Wigner kontraksiyonu, Tusi çifti ve dönme ile titreşim arasındaki $k = r_-/r_+$ sürekliliği.
- **Newton ve Lagrange dinamiği:** $L/R \to p$, $\tau/R \to F$ limitleri, çember üzerindeki serbestlik derecesinin doğruya açılması, Noether yükünün limiti, titreşimin eylem–açı Lagranjiyeni $I\dot\theta - \omega I$.
- **Hamilton dinamiği:** Poisson cebiri, osilatörün Hamiltonyeninin bir dönme üreteci olması ($H = \omega I$) ve iki boyutlu osilatörde dönme ile titreşimi aynı enerjide birbirine çeviren gizli $\mathrm{SU}(2)$ simetrisi.
- **Kuantum mekaniği:** Halka üzerinde parçacıktan düzlem dalgalarına geçiş ($\Delta p = \hbar/R \to 0$), dönme operatörünün öteleme operatörüne gitmesi, küre üzerinde Mehler–Heine limiti, faz uzayında kuantum dönmesi, koherent durumlar ve Schwinger küresi.
- **Uygulama:** Süperiletken rezonatörlerde IQ düzlemi, Kerr etkisi ve kübit kontrolünün Bloch küresindeki dönmeler olarak okunması.

Notun sonunda bütün sonuçları dört düzeyde toplayan bir tablo, fikrin sınırları ve açık sorular yer alıyor.

> **Yöntem notu:** Bu not bir yapay zekâ asistanı (Claude) yardımıyla hazırlanmıştır. Fikir bana ait; matematiksel geliştirme birlikte yapıldı. Metindeki her özdeşlik ve limit Python ile bağımsız olarak denetlendi: sembolik olanlar SymPy ile, sayısal olanlar NumPy ve SciPy ile. Denetimlerin listesi notun ekindedir. Bir hata görürseniz [e-posta](mailto:aktass.yumufus@gmail.com) ile bildirebilirsiniz.
