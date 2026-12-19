---
title: "Bilim Lab 29 · Buzul Çağları: Gökyüzündeki Saat"
date: 2026-12-20T01:05:00+03:00
summary: "Dünya'nın yörüngesi yavaşça biçim değiştirir, ekseni salınır ve döner; kuzeyde yazlar serinleyince buz örtüleri büyür. Milankovitch döngülerini gerçek yörünge çözümüyle hesapla, 2 milyon yıllık deniz tabanı ve Antarktika buz çekirdeği kayıtlarıyla karşılaştır."
tags: ["Bilim Lab", "İklim", "Buzul çağları", "Simülasyon"]
category: "Uygulama"
math: true
---

Son 2,6 milyon yılda Kuzey Amerika ve Avrupa'yı kilometrelerce kalınlıkta buz örtüleri defalarca kapladı ve geri çekildi. Bu döngülerin saati gökyüzündedir: Dünya'nın yörüngesinin basıklığı (eksantrisite), ekseninin eğikliği ve ekseninin dönüşü (presesyon) on binlerce yılda değişir. Toplam güneş ışığı neredeyse aynı kalır ama mevsimlere ve enlemlere dağılımı değişir; kuzeyde yazlar yeterince serinleyince kış karı erimez ve buz birikir. Bu simülasyonda bu döngüleri gerçek bir yörünge çözümüyle hesaplayabilir, sonucu deniz tabanı tortularındaki ve Antarktika buzundaki kayıtlarla karşılaştırabilirsin.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/29/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Simülasyonu aç</strong><small>Tarayıcıda çalışır · Türkçe arayüz</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/29.jpg" alt="Son buzul maksimumu, 21 bin yıl önce: solda yukarıdan görülen yörünge, günberi 16 Ocak; ortada Kuzey Amerika kesitinde yaklaşık 4,4 km kalınlıkta buz örtüsü, deniz seviyesi −114 m, buz kenarı 43°K; altta son 150 bin yılın eksantrisite, eğiklik, presesyon, 65°K yaz güneşlenmesi ve LR04 buz hacmi ile Imbrie modeli eğrileri; sağda 65°K yaz güneşi 469,6 W/m², Antarktika −9,4 °C, CO₂ 191 ppm" loading="lazy"><figcaption>Son buzul maksimumu (21 bin yıl önce): Kuzey Amerika'da yaklaşık 4 km kalınlıkta buz, deniz seviyesi bugünden 114 m aşağıda, Antarktika 9,4 °C daha soğuk, atmosferde 191 ppm CO₂. Alttaki zaman çizelgesinde yörünge döngüleri, 65°K yaz güneşlenmesi ve buz hacmi aynı eksende</figcaption></figure>
</div>

### Neler var

- **Yörünge görünümü:** seçili zamandaki yörünge yukarıdan; ekinokslar, gündönümleri ve günberi tarihi. Basıklık görünür olsun diye 10 kat abartılabiliyor.
- **Buz örtüsü kesiti:** Kuzey Amerika'nın 35–80°K kesitinde buz örtüsünün şematik kalınlığı ve kenarı, kaba deniz seviyesi. Buz miktarı deniz tabanı kaydından ya da istenirse modelden geliyor.
- **Zaman çizelgesi:** eksantrisite, eğiklik, presesyon, seçili yaz zorlaması, LR04 deniz tabanı δ¹⁸O kaydı ile Imbrie modeli, EPICA Antarktika sıcaklığı ile CO₂, üst üste ve aynı zaman ekseninde. Çizelgede sürüklenebilen bir imleç var; Oynat düğmesi zamanı ilerletiyor.
- **Üç grafik:** seçili zaman ile bugün arasındaki güneşlenme farkı (enlem × mevsim ısı haritası); 65°K'de yıl boyunca günlük güneşlenme; seçilen kaydın periyodogramı ve 19–23, 41, 100 ve 405 bin yıllık bantlar.
- **Üç yaz zorlaması:** 65°K'de 21 Haziran günlük ortalaması, kalorik yaz yarısı ve yaz enerjisi (275 W/m² eşiğinin üstündeki günlerin toplamı).
- **Hazır senaryolar:** son buzul maksimumu, son buzul çağının başlangıcı, Eemiyen sıcak dönemi, Holosen yaz güneşi zirvesi, MIS 11, 41 bin yıllık dünya (1,5 milyon yıl önce) ve 50 bin yıl sonra.
- **Ölçüler:** eksantrisite, eğiklik, günberi tarihi, kuzey yazının uzunluğu, deniz tabanı δ¹⁸O, kaba deniz seviyesi, Antarktika sıcaklık farkı ve CO₂.
- CSV ve görüntü indirme.

### Model

Bir enlemde bir günün ortalama güneşlenmesi Güneş'in boylamına (λ), eğikliğe (ε) ve Dünya–Güneş uzaklığına bağlıdır:

$$Q = \frac{S_0}{\pi}\left(\frac{a}{r}\right)^2\left[h_0\sin\varphi\sin\delta + \cos\varphi\cos\delta\sin h_0\right],\quad \sin\delta = \sin\varepsilon\sin\lambda,\quad \cos h_0 = -\tan\varphi\tan\delta$$

Eksantrisite, eğiklik ve günberi boylamı Laskar ve ark. (2004) La2004 yörünge çözümünden, 2 milyon yıl öncesinden 100 bin yıl sonrasına bin yılda bir alınıyor. Buz hacmi için Imbrie ve Imbrie (1980) modeli kullanılıyor: buz, ters çevrilmiş yaz güneşlenmesine bir zaman sabitiyle yaklaşıyor, ama büyürken yavaş, erirken hızlı.

$$\frac{dy}{dt} = \frac{x - y}{\tau},\qquad \tau = \frac{T_m}{1 - b}\ \text{(büyürken)},\qquad \tau = \frac{T_m}{1 + b}\ \text{(erirken)}$$

Kayıtlar: LR04 bentik δ¹⁸O yığını (Lisiecki ve Raymo 2005), EPICA Dome C sıcaklık farkı (Jouzel ve ark. 2007) ve Antarktika CO₂ birleşik kaydı (Bereiter ve ark. 2015).

### Doğrulama

- **Korunum:** küresel yıllık ortalama güneşlenme sayısal olarak S₀/(4√(1−e²)) formülüne 6·10⁻⁶ içinde eşit; kutupta yıllık ortalama (172,354 W/m²) S₀ sin ε/(π√(1−e²)) ile aynı.
- **Tablo karşılaştırması:** 1950 için 21 Haziran güneşlenmesi altı enlemde Berger ve Loutre (1991) tablosundan en fazla %0,12 farklı.
- **İki yörünge çözümü:** 60°K Haziran güneşlenmesi son 1 milyon yılda La2004 ile Berger–Loutre (1991) arasında RMS 2,5 W/m², en çok 9,9 W/m² farklı (salınım genliği yaklaşık 100 W/m²).
- **Kepler'in ikinci yasası:** bugün kuzey yazı 186,41, kışı 178,84 gün; gözlenen ekinoks tarihleriyle aynı.
- **Periyotlar:** zorlamanın periyodogramında eğiklik 41,2 bin yıl, presesyon 19,0 / 22,4 / 23,7 bin yıl, eksantrisite 96 / 127 / 405 bin yıl çıkıyor; bunlar Berger'in bilinen periyotları.
- **Orta Pleistosen geçişi:** LR04'te baskın periyot son 800 bin yılda 96 bin yıl, 1,25–2 milyon yıl önce 41 bin yıl.
- **Son buzul maksimumu:** EPICA'da Antarktika 9,8 °C daha soğuk, CO₂ 183 ppm (5 bin yıl önce 266 ppm); son 800 bin yılda sıcaklık ile CO₂ arasında r = 0,89.
- **Model ve veri:** Imbrie modeli LR04 ile son 800 bin yılda r = 0,47 (21 Haziran zorlaması) ve 0,53 (yaz enerjisi) uyuşuyor. 100 bin yıllık bant gücü modelde %24, kayıtta %67.

### Basitleştirmeler

Imbrie modeli tek bir buz hacmi değişkeni kullanır; CO₂, okyanus dolaşımı, buzun altındaki kayaların çökmesi ve aşınması yok. Bu yüzden presesyon ve eğiklik ritimlerini yakalar ama son 800 bin yılın büyük 100 bin yıllık testere dişini üretemez; bu, sayfanın göstermek istediği açık sorudur. Buz örtüsü kesiti şematiktir: kalınlık tek bir buz akış yasası profilinden, genişlik ve deniz seviyesi δ¹⁸O kaydının doğrusal ölçeklenmesinden gelir. δ¹⁸O hem buz hacmini hem derin su sıcaklığını yansıtır. EPICA sıcaklığı yalnızca Antarktika içindir ve kayıt 800 bin yıl öncesine kadar uzanır.

Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır. Dizinin tamamı: [Bilim Lab](/posts/bilim-lab/).
