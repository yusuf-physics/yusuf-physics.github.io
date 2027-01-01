# Bilim Lab · Zenginlik ölçütü ve zenginleştirme sırası

21 Aralık 2026'da kullanıcı, Kütleçekim Laboratuvarı (/kutlecekim/) ile Kimya Simülatörü'nü (/kimya/) çok beğendiğini
ve son Bilim Lab sayfalarının bunlara göre sade kaldığını söyledi. İstekleri:

- Her gece **3 iş**: **2 yeni simülasyon** (listedeki sırayla) + **1 eski simülasyonun zenginleştirilmesi**.
- Yapılan her şey olabildiğince ayrıntılı olsun, "kendinden kat".
- Zenginleştirmede ağırlık **fizik, matematik ve kimya**. Arada bir jeoloji ya da coğrafya da olabilir.
- Kullanıcı sonuçlara bakıp "şurası iyi olmuş, burası eksik" diye yön verecek. Bu geri bildirimler aşağıdaki "Kullanıcı geri bildirimleri" bölümüne yazılır ve sonraki işlerde uygulanır.

## Örnek alınan iki sayfanın zenginliği nereden geliyor?

**Kütleçekim Laboratuvarı:**
- Serbest kurulum: on beşten fazla cisim türü ekleniyor (kayalık gezegen, gaz devi, kırmızı cüce, Güneş benzeri yıldız, beyaz cüce, nötron yıldızı, kara delik...). Fareyle sürükleyerek yönü ve hızı ayarlanıyor.
- Seçili cisim paneli: sabitle, takip et, kütle ×2 ya da ÷2, sil; anlık değerleri gösteriyor.
- Açılıp kapanan katmanlar: ızgara, izler, etiketler, ışık ışınları, GR düzeltmesi, kütleçekim dalgaları.
- Olay günlüğü (çarpışma, yutulma, birleşme) ve sistem özeti.
- Çok sayıda hazır senaryo.
- "Gerçek gök cisimleri" tablosu ve "hesap makinesi" (bir cisim seçip uzaklık giriliyor, kaçış hızı, zaman genişlemesi, kırmızıya kayma gibi değerler hesaplanıyor).
- Dokuz bölümlük uzun teori ve "Simülasyonun içi" bölümü.

**Kimya Simülatörü:**
- Büyük, gerçek veri kataloğu: onlarca madde, her birinin farklı biçimleri.
- Birden çok araç: beher, her maddeyi her maddeyle karşılaştıran uyumluluk matrisi, oran tarayıcı, titrasyon eğrisi, hazır deneyler.
- Başvuru ve rehber bölümleri: asla karıştırılmaması gerekenler, GHS piktogramları, NFPA elması, pH ölçeği, maruziyet sınırları, acil durumda ne yapılır.
- Durumu bağlantıyla paylaşma, uygulama olarak kurma.

## Her yeni ve zenginleştirilen simülasyon için ölçüt

Bilim Lab'ın tasarım sistemi korunur. Sayfa artık "tek görünümlü demo" değil, **bir laboratuvar** olmalıdır. Konunun izin verdiği kadarını uygula:

1. **Serbest kurulum (sandbox):**
   - Kullanıcı nesneleri kendisi ekler, sürükler, yönünü, hızını ve büyüklüğünü ayarlar ya da çizer: cisim, kaynak, engel, potansiyel, yük, madde...
   - Seçili nesne paneli: özellikler, sabitle, kopyala, sil.
   - Geri al ve hepsini temizle.
2. **Zengin katalog:** gerçek verilere dayanan geniş bir seçenek listesi (maddeler, gök cisimleri, mineraller, ülkeler, kayaçlar...). Kaynak belirtilir.
3. **Birden çok araç:** ana simülasyonun yanında en az 2–3 bağımsız araç bulunur. Örnekler:
   - hesap makinesi;
   - karşılaştırma tablosu ya da matrisi;
   - parametre tarayıcı (bir ayarı tarayıp sonucu çizen);
   - ölçüm cetveli, sonda ya da dedektör;
   - iki durumu yan yana karşılaştırma.
4. **Katmanlar:** alan çizgileri, vektörler, izler, etiketler, ızgara gibi açılıp kapanan görselleştirmeler.
5. **Olay günlüğü ve canlı sistem özeti.** Grafikler iki taneyle sınırlı kalmaz: zaman serisi, faz uzayı, dağılım, tayf ve benzerleri.
6. **Çok sayıda hazır senaryo**, en az 8–12 tane. Tarihî ve gerçek deneyler ile Türkiye'den örnekler dahil.
7. **Başvuru bölümleri:** gerçek değerler tablosu, birim ve sabitler, tarihçe ve zaman çizelgesi, sık yapılan yanlışlar. Konu gerektiriyorsa güvenlik rehberi de eklenir (kimyada şart).
8. **Uzun teori:** 6–10 numaralı bölüm, sezgiden denkleme. Ayrıca "Simülasyonun içi" (yöntem ve sayısal ayrıntılar), "Doğrulama" tablosu ve 5–8 soruluk "Kendin dene".
9. **Paylaşma ve kaydetme:** durumu URL'ye ya da panoya kopyalama; CSV ve görüntü indirme.
10. Mobil uyum, açık ve koyu tema ile 60 fps hedefi korunur. Sayfa büyüyorsa sekmelerle düzenlenir (ör. "Laboratuvar · Araçlar · Başvuru · Teori").

Yeni simülasyonlarda ilk günden bu ölçütle başla. Fizik, matematik ve kimya konularında çıtayı en yüksek tut.

## Zenginleştirme nasıl yapılır?

1. Eski sayfanın kaynağını oku (`tools/bilim-lab/NN/`) ve neyin eksik olduğunu yukarıdaki ölçüte göre listele.
2. Mevcut `core.js` ve testleri koru, genişlet. Yeni modeller için yeni doğrulama testleri ekle.
3. Aynı artifact'i güncelle:
   - Önce `get_artifact`, sonra `publish_files` ile slug ve base_version ver. Yeni artifact açma; adres aynı kalır.
   - downloads bildirimi korunur. Gerekirse `declare_capabilities` ile yeniden bildir.
4. Sitedeki `static/bilim-lab/NN/` ve ekran görüntüsünü (`ekran/NN.jpg`) yenile.
5. TR ve EN yazıyı güncelle:
   - "Neler var" bölümünü yeniden yaz.
   - En üste kısa bir "Güncelleme (tarih): ..." notu koy.
   - Ön bilgideki `date` değişmez; istenirse `lastmod` eklenir.
6. Sayfanın altına "Sürüm 2 · <tarih>" notu ekle. Playwright denetimini 1280 ve 400 piksel genişlikte yap.
7. Sabah raporunda bu işi ayrı bir başlıkla yaz: önce ne vardı, ne eklendi.

**07 (Kuark hapsi / QCD) zenginleştirilmez ve değiştirilmez.**

## Zenginleştirme sırası

Ağırlık fizik, matematik ve kimyada. Her üç fizik, matematik ya da kimya işinden sonra bir jeoloji ya da coğrafya işi gelir.
Sıra, sayfaların bugünkü sadeliğine göre belirlendi. Yapılanları işaretle (`[x]`, tarih).

- [x] 01 · Fizik · Kuantum tünelleme (Schrödinger dalga paketi) — 22 Aralık 2026
- [x] 04 · Matematik · Fourier serileri — 23 Aralık 2026
- [x] 03 · Kimya · Reaksiyon kinetiği ve kimyasal denge — 24 Aralık 2026
- [x] 02 · Jeoloji · Levha tektoniği — 25 Aralık 2026
- [x] 13 · Fizik · Çift yarık deneyi — 26 Aralık 2026
- [x] 10 · Matematik · Fraktallar — 27 Aralık 2026
- [x] 14 · Kimya · Asit–baz titrasyonu — 28 Aralık 2026
- [x] 32 · Coğrafya · Harita projeksiyonları — 29 Aralık 2026
- [x] 21 · Kimya/Fizik · Gaz yasaları ve moleküler dinamik — 30 Aralık 2026
- [x] 16 · Matematik · Olasılık ve merkezi limit teoremi — 31 Aralık 2026
- [x] 09 · Kimya · Kristal yapılar — 1 Ocak 2027
- [x] 11 · Jeoloji · Depremler ve sismik dalgalar — 2 Ocak 2027
- [ ] 19 · Fizik · Kara delik ışın izleme
- [ ] 22 · Matematik · Graf teorisi
- [ ] 27 · Kimya · Elektrokimya
- [ ] 05 · Jeoloji · Volkanlar
- [ ] 31 · Fizik · Friedmann evren simülatörü
- [ ] 28 · Matematik · Diferansiyel denklemler ve faz uzayı
- [ ] 33 · Kimya · Etkileşimli periyodik tablo
- [ ] 12 · Coğrafya · Akarsular ve erozyon
- [ ] 37 · Fizik · Spin ve Bloch küresi
- [ ] 34 · Matematik · Hücresel otomatlar
- [ ] 39 · Kimya · Reaksiyon-difüzyon desenleri
- [ ] 38 · Jeoloji · Tsunami
- [ ] 25 · Fizik · Yıldız evrimi ve HR diyagramı
- [ ] 15 · Astronomi · Güneş Sistemi'nin oluşumu
- (Kalan biyoloji, iklim ve diğer sayfalar en sona; kullanıcı isterse öne alınır.)

Kullanıcı başka bir sayfanın öne alınmasını isterse sıra ona göre değişir.

## Kullanıcı geri bildirimleri

(Kullanıcının "şurası iyi, burası eksik" yorumları buraya tarihle yazılır ve sonraki işlerde uygulanır.)

- **31 Aralık 2026:** Kullanıcı yayımlanan simülasyonları inceledi: “ellerine sağlık, çok beğendim, böyle devam”. 30 ve 31 Aralık önerilerinin sekizi de onaylandı (170–177). Mevcut ölçüt ve ayrıntı düzeyi (çok araçlı laboratuvar, gerçek veri, kesin hesapla doğrulama, başvuru bölümü) aynen sürdürülür.
