---
title: "Exchange Bias'ın Kaynağını Aramak"
date: 2026-12-29
translationKey: "exchange-bias-source"
summary: "Exchange bias Zeeman, Stark, ince ya da aşırı ince yapıdan doğabilir mi? Kanıtlar, simülasyonlar ve kaynaklarla 23 sayfalık bir çalışma notu. Aşırı ince yapı normal sıcaklıklarda eleniyor. Geriye kalan en güçlü aday yeni değil, ama sınavı geçiyor: donmuş küçük bir spin fazlalığı."
tags: ["Fizik", "Manyetizma", "Exchange Bias", "Spintronik"]
category: "Çalışma notu"
pdf: "/Exchange_Bias_Kaynagi.pdf"
pdfPages: 23
math: true
---

Bir ferromanyeti bir antiferromanyetin yanına koyup manyetik alanda soğutun. Histerezis döngüsü sıfırdan kayar: malzeme bir ekseni değil, bir *yönü* tercih etmeye başlar. Meiklejohn ve Bean bunu 1956'da buldu; bugün sabit disk okuyucuları ve MRAM bu etkiyle çalışıyor. Yine de belirli bir filmde kaymayı tam olarak hangi atomların taşıdığı çoğu zaman bilinmiyor.

Bu not bir soruyla başladı: Cevap atom fiziğinde, yani Zeeman, Stark, ince ve aşırı ince yapıda saklı olabilir mi?

> **Kısa cevap:** Tek başlarına hayır. Kayma için donmuş bir manyetik düzen şart. Aşırı ince yapı normal sıcaklıklarda eleniyor; ince yapı ise kaynak değil ama vazgeçilmez. En güçlü genel aday, antiferromanyet yüzeyinde sayımın tam denk gelmemesinden kalan küçük ve donmuş spin fazlalığı. Bu bir kanıt değil, eldeki en tutarlı açıklama.

### Ne kanıtlandı?

Zaman tersinmesi spinlerin yönünü çevirir. Spin-yörünge, kristal alan, Stark ve aşırı ince terimler ise bu işlemde değişmez. Bu yüzden, donmuş bir manyetik düzen yoksa

$$F(\mathbf m)=F(-\mathbf m)$$

olur ve döngü kayamaz. Kanıt yarım sayfa. Yanlış olsaydı tek bir karşı örnek yeterdi: 1500 rastgele model denendi, hiçbiri karşı örnek vermedi.

<figure><img src="/exchange-bias/simetri-sinamasi.png" alt="Solda sekiz durum için iki yön arasındaki enerji farkı: atomik terimlerin hepsi yuvarlama hatası düzeyinde, donmuş spin ve donmuş yörünge eklenince fark bir meV'nin üzerine çıkıyor. Sağda donmuş yörüngenin etkisinin spin-yörünge sabiti sıfırken kaybolduğu eğri." loading="lazy"><figcaption>Atomik terimler birlikte bile yönler arasında fark yaratmıyor. Fark, donmuş bir moment eklenince doğuyor.</figcaption></figure>

### Dört etkinin payı

- **Zeeman:** Kaynak değil, seçici. Soğutma alanı, donacak yönü ve kaymanın işaretini belirliyor.
- **Stark:** Kristal alan malzemenin içindeki Stark etkisidir ve yörüngeyi biçimlendirir. Dış elektrik alan, manyetik alanla birlikte kaymayı ters çevirebilir; bu, Cr₂O₃'te ölçüldü.
- **İnce yapı:** Kaynak değil, zorunlu yardımcı. Antiferromanyeti kristale kilitliyor. Simülasyonda bu kilit kaldırılınca kayma kayboldu.
- **Aşırı ince yapı:** Elendi. Kobalt çekirdeklerinin 300 K'de verebileceği en büyük kayma 1,6 µT; tipik filmlerde kayma 10–60 mT. Tek açık kapı milikelvin sıcaklıklar.

### Kaynak ne olabilir?

$N$ atomluk bir tanede yukarı ve aşağı bakan spinler tam eşit sayıda çıkmaz. Kalan fazlalığın payı ortalama

$$\rho=\sqrt{\frac{2}{\pi N}}$$

kadardır. Yaklaşık 10 nm'lik tanede bu %3–4 eder. Ohldag ve arkadaşları 2003'te X ışınlarıyla donmuş payı %3–4 ölçtü. Uyum kusursuz değil: o filmlerin taneleri 20 nm dolayındaydı ve formül orada %1,7 veriyor.

**Bu fikir yeni değil.** Rastgele alan düşüncesi Malozemoff'undur (1987). Takano ve arkadaşları 1997'de aynı yolla CoO'daki kaymanın büyüklüğünü açıklamıştı. Notun yaptığı, bu adayı diğerleriyle aynı ölçüte koymak: Dzyaloshinskii–Moriya alanı, hacim kusurları, spin camı, antiferromanyet duvarı, yüzey mıknatıslanması ve donmuş yörünge momenti.

<figure><img src="/exchange-bias/arayuz-modelleri.png" alt="Solda üç arayüz modelinin histerezis döngüleri, sağda dokuz modelin kayma miktarları: dengesiz arayüz, dengeli yüzeye eklenen DM etkileşimi ve spin camı belirgin kayma veriyor." loading="lazy"><figcaption>Dokuz arayüz modeli. Dolu daireler standart hatanın üç katından büyük kaymalar.</figcaption></figure>

<figure><img src="/exchange-bias/seyreltme-ve-sicaklik.png" alt="Solda antiferromanyetten atom eksiltildikçe kaymanın artıp yüzde 40'ta en büyük değere ulaştığı ve sonra azaldığı grafik. Sağda sıcaklık artarken kaymanın aniden sıfırlandığı, koersivitenin ise aynı noktada tepe yaptığı grafik." loading="lazy"><figcaption>Antiferromanyetin içinden atom eksiltmek kayma yaratıyor. Isıtınca kayma biterken koersivite tepe yapıyor.</figcaption></figure>

### Açık defter: ne var, ne yok?

| Durum | İfade |
|---|---|
| **Kanıtlandı** | Donmuş manyetik düzen olmadan kayma olmaz. Donmuş çekirdeklerin etkisinin kesin bir üst sınırı var. |
| **Deneyde görüldü** | Arayüz spinlerinin yalnızca yüzde birkaçı donuk. Büyük soğutma alanı kaymanın işaretini çevirebiliyor. |
| **Burada simüle edildi** | Dengesiz arayüz, DM alanı, spin camı ve seyreltilmiş antiferromanyet kayma veriyor. |
| **Yalnızca tahmin** | Atom başına 1–6 meV ölçütü; milikelvinde çekirdek katkısı; donmuş yörüngenin yeterli enerjiyi verebileceği. |
| **Bilinmiyor** | Belirli bir filmde hangi adayın baskın olduğu; donmuş payın ne kadarının yörünge kökenli olduğu. |
| **Uyuşmayan** | Simülasyonda en uygun seyreltme %40, deneyde %10 dolayında. Beklenen eğitim etkisi simülasyonda görülmedi. |
| **Yeni değil** | Adayların hepsi literatürde var. Bu not bir keşif değil, bir karşılaştırma. |

### Yayından önce bulunan hatalar

- Manyetostatik bağ formülünde CGS ile SI karışmıştı ve sonuç $4\pi$ kat büyüktü. 7 mT değil 0,6 mT; formül SI'da baştan türetildi.
- İlk taslak, sayım açıklamasında Takano ve arkadaşlarını anmıyordu.
- Seyreltik antiferromanyet ilk koşuda belirsiz çıkmıştı. Doğru koşullar ve altı kat fazla örnekle kayma göründü.

### Hangi deney ayırır?

En ayırt edici deney, alan altında *soğutulmamış* bir filmde çok sayıda bölgenin kaymasını tek tek ölçmek. Kaynak sayımsa dağılım sıfır merkezli bir Gauss eğrisi olur ve genişliği bölge boyuyla ters orantılı büyür. Kaynak DM alanı ya da yüzey mıknatıslanmasıysa iki ayrı tepe beklenir. Scholl ve arkadaşlarının 2004'te Co/LaFeO₃'te gördüğü, birinci biçimdi. Notta beş deney önerisi daha var.

### Dosyalar

- [Tam metin (PDF, 23 sayfa)](/Exchange_Bias_Kaynagi.pdf) · [Kod ve sonuçlar (ZIP)](/Exchange_Bias_kod_ve_veri.zip)

> **Yöntem notu:** Soru ve yön bana ait. Literatür taramasını, türetmeleri, simülasyonları, şekilleri ve metni bir yapay zekâ asistanı (Claude, Anthropic) hazırladı. Çalışma hakem değerlendirmesinden geçmedi ve türetmeleri alanın uzmanı biri henüz denetlemedi. Kaynakların künyeleri Crossref ile karşılaştırıldı, içerikleri ise çoğunlukla otomatik özet üzerinden okundu; tam metni okunmayanlar PDF'te † ile işaretli. Bir sayıyı kullanmadan önce asıl makaleden doğrulayın. Bir hata görürseniz [e-posta](mailto:aktass.yumufus@gmail.com) ile bildirebilirsiniz.
