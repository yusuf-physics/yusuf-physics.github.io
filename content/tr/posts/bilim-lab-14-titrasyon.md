---
title: "Bilim Lab 14 · Asit–Baz Titrasyonu: Tek Damla pH'ı Nasıl Zıplatır?"
date: 2026-12-17T00:55:00+03:00
lastmod: 2026-12-28T01:55:00+03:00
summary: "Beherine 47 maddeden istediğini koy, büretten damla damla ekle: pH ve iletkenlik eğrisi canlı çizilsin, erlenin rengi 13 indikatörle değişsin. 16 senaryo (sirke, kola, Warder, glisin, mor lahana), Gran ve türev yöntemleri, etkinlik ve sıcaklık düzeltmesi, tampon tasarlayıcı, indikatör hata matrisi ve bilinmeyen numune. 24 testle sınandı."
tags: ["Bilim Lab", "Kimya", "Asit–baz", "Simülasyon"]
category: "Uygulama"
math: true
---

> **Güncelleme (28 Aralık 2026):** Simülasyon baştan genişletildi. Beher artık serbest: 47 maddelik raftan (güçlü ve zayıf asitler, bazlar, tuzlar, amino asit, birincil standartlar) istediğini istediğin derişimde karıştırabilirsin; çözücü 30 asit–baz sistemini aynı anda kesin yük denkliğiyle çözüyor. Titrant 1’den 10’a, indikatör 6’dan 13’e (mor lahana suyu ve evrensel indikatör dahil), hazır senaryo 0’dan 16’ya çıktı. Etkinlik düzeltmesi (Davies), 0–80 °C sıcaklık (pK<sub>w</sub>), iletkenlik ölçümü, büretteki NaOH’ın karbonat kirliliği ve pH metre gürültüsü eklendi. Grafiklere Gran yöntemi, iletkenlik eğrisi ve tür dağılımı geldi. Beş araç var: tür dağılımı, tampon tasarlayıcı, indikatör hata matrisi, bilinmeyen numune ve dokuz hesap makinesi. Malzeme rafı, indikatör tablosu, güvenlik bölümü, zaman çizelgesi, sık yapılan yanlışlar, “Kendin dene” soruları, olay günlüğü, paylaşım kodu, geri alma ve CSV/PNG indirme de eklendi. Doğrulama testleri 14’ten 24’e çıktı.

Bir asidin üzerine büretten damla damla baz eklenir. pH uzun süre neredeyse hiç değişmez; sonra tek bir damla onu birkaç birim zıplatır ve indikatör rengini değiştirir. O damla, çözeltide ne kadar asit olduğunu söyler. Bu simülasyonda titrasyonu kendin yapabilir, indikatör seçip hatasını ölçebilir ve tamponların pH'ı nasıl koruduğunu görebilirsin.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/14/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/14.jpg" alt="Solda büret ve pembeye dönmüş erlen, ortada pH metre; sağda sirkedeki asetik asidin NaOH ile titrasyon eğrisi, fenolftalein aralığı, eşdeğerlik çizgisi ve uç nokta işareti" loading="lazy"><figcaption>Sirke analizi: fenolftalein 21,25 mL’de pembeleşti, eşdeğerlik 21,25 mL</figcaption></figure>
</div>

### Neler var

- **Laboratuvar:** musluğu aç (eğri dikleştikçe akış kendiliğinden yavaşlar), damla damla ya da mililitre mililitre ekle, eğriye tıklayarak istediğin hacme git. Erlenin rengi indikatörün gerçek renkleriyle değişir; istersen renk dönünce musluk kapanır. pH metre aynı anda iletkenliği de gösterir.
- **Serbest beher:** 47 madde. HCl, HNO₃, HClO₄, H₂SO₄; asetik, formik, laktik, benzoik, kloroasetik, oksalik, malonik, süksinik, tartarik, maleik, ftalik, fosforik, sitrik, askorbik, borik asit, aspirin, fenol, HCN, HOCl; NaOH, KOH, Ba(OH)₂, amonyak, metilamin, piridin, anilin, etilendiamin, Tris; glisin; NaCl, sodyum asetat, NH₄Cl, Na₂CO₃, NaHCO₃, fosfat tuzları, KHP, boraks, NaOCl. İstediğin kadarını karıştır.
- **On titrant:** NaOH, KOH, Ba(OH)₂, HCl, HNO₃, HClO₄, H₂SO₄, amonyak, asetik asit, Na₂CO₃.
- **On üç indikatör:** timol mavisi (iki aralık), metil oranj, bromfenol mavisi, bromkrezol yeşili, metil kırmızısı, bromtimol mavisi, fenol kırmızısı, fenolftalein, timolftalein, alizarin sarısı, mor lahana suyu, evrensel indikatör.
- **16 senaryo:** güçlü–güçlü, sirke analizi, limon suyu (sitrik asit), kolada fosforik asit, çamaşır sodası, NaOH + Na₂CO₃ (Warder yöntemi), amonyak, glisin, HCl + asetik asit karışımı, borik asit, zayıf–zayıf, maden suyunda bikarbonat, KHP ile NaOH ayarlama, aspirin tableti, karbonat hatası, mor lahana.
- **Koşullar:** Davies denklemiyle etkinlik düzeltmesi, 0–80 °C (pK<sub>w</sub> 14,94’ten 12,6’ya), titranttaki karbonat kirliliği, pH metre gürültüsü, damla hacmi.
- **Grafikler:** birinci ve ikinci türev, Gran doğruları (sıçramadan önce ve sonra), iletkenlik titrasyonu, tür dağılımı, tampon kapasitesi. Erlende o anda bulunan her türün derişimi, iyonik şiddet ve γ.
- **Araçlar:** tür dağılımı (α ve log c diyagramı, 30 sistem); tampon tasarlayıcı (hedef pH, derişim ve hacimden tarif, kapasite eğrisi, kanın bikarbonat tamponu ve asidoz/alkaloz tanısı); indikatör hata matrisi (14 titrasyon × 11 indikatör, hücreye tıklayınca açılır); bilinmeyen numune (gizli asidi ve derişimini ölçümlerden bul); dokuz hesap makinesi (zayıf asit pH’si, Henderson–Hasselbalch, seyreltme, KHP standardizasyonu, sirke asitliği, pH–[H⁺], sıcaklık, etkinlik, titrasyon hatası).
- **Başvuru ve güvenlik:** tıklanınca laboratuvara yüklenen madde rafı, indikatör renk tablosu, birincil standartlar, titrasyon teknikleri, 1664’ten bugüne zaman çizelgesi, sık yapılan yanlışlar; GHS işaretleri, asla yapılmayacaklar ve kaza durumunda ilk yardım.
- **Teori:** 11 bölüm; sekiz “Kendin dene” sorusu. Olay günlüğü, paylaşım kodu, geri alma, CSV ve PNG indirme.

### Yöntem ve doğrulama

Her eklemede yaklaşık formül yerine kesin yük denkliği çözülüyor; beherdeki ve büretteki bütün türler, seyrelme ve (açıksa) etkinlik katsayıları hesaba katılıyor:

$$[\mathrm{H^+}] - \frac{K_w}{[\mathrm{H^+}]} + [\mathrm{Na^+}] - [\mathrm{Cl^-}] + C\sum_i \alpha_i z_i = 0$$

- **Güçlü asit:** 0,1 M HCl’nin pH’si 1,000; eşdeğerlikte 6,997 (pK<sub>w</sub>/2); 25 mL fazla bazda 12,518.
- **Zayıf asit:** 0,1 M asetik asit pH 2,881; yarı eşdeğerlikte pH − pKa = 0,0005; eşdeğerlikte 8,725; eğimin en büyük olduğu yer 24,995 mL (eşdeğerlik 25,000).
- **Fosforik asit:** 25 ve 50 mL’de sıçrama, 75 mL’de yok; 37,5 mL’de pH 7,198 (pKa₂).
- **Zayıf baz:** amonyak + HCl eşdeğerliği pH 5,273.
- **Warder yöntemi:** eşdeğerlikler 25,00 ve 37,50 mL; fenolftalein 24,98, metil oranj 37,58 mL’de dönüyor.
- **Glisin:** izoelektrik pH 6,082 (beklenen ½(pKa₁ + pKa₂) = 6,06); glisin hidroklorürün eşdeğerlikleri 12,50 ve 25,00 mL.
- **Tampon kapasitesi** pH = pKa’da 0,0576 mol/L (2,303 C/4); yük denkliği artığı 4,5 × 10⁻¹⁸.
- **Etkinlik:** 0,1 M HCl’de pH 1,108 (ölçülen ortalama etkinlik katsayısından 1,099).
- **Suyun iyonlaşması:** pK<sub>w</sub> 0, 37 ve 100 °C’de 14,94; 13,62; 12,26 (Bandura ve Lvov 2006 ile aynı).
- **İletkenlik:** 0,001 M HCl 426,1 µS/cm; iletkenlik titrasyonunun en düşük noktası 10,00 mL (eşdeğerlik).
- **Gran yöntemi:** 15–24 mL arasındaki 19 noktadan 25,001 mL.
- **Karbonat hatası:** NaOH’ın %2’si karbonat olunca fenolftaleinle %2,05, metil oranjla −%0,35 hata.
- **İndikatör seçimi:** asetik asitte fenolftalein −%0,02, metil oranj −%91 hata.
- **Tampon tasarımı:** pH 5,00 asetat tamponu için 0,06368 mol/L NaOH (Henderson–Hasselbalch 0,06369). **Kan:** HCO₃⁻ 24 mM, PCO₂ 40 mmHg → pH 7,391.

Testlerin tamamı sayfadaki Doğrulama bölümünde tarayıcıda yeniden çalıştırılabilir.

### Basitleştirmeler

Etkinlik düzeltmesi isteğe bağlı ve Davies denklemiyle yapılıyor; iyonik şiddet 0,5 M’ı aşınca güvenilirliği azalır. pKa değerleri 25 °C’deki tablo değerleri; sıcaklık yalnız pK<sub>w</sub>’yi değiştiriyor. Karbonatlı çözeltilerde CO₂’nin havaya kaçışı ve indikatörün kendi asitliği ihmal edildi. İletkenlik sonsuz seyreltik iyon iletkenliklerinden toplanıyor, derişik çözeltide gerçek değer daha düşüktür. Ba(OH)₂ ile sülfat çökmesi ve metal–ligand kompleksleri hesaba katılmıyor. İndikatör renkleri temsili; geçiş aralıkları kaynaklar arasında ±0,2 farklı olabilir.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
