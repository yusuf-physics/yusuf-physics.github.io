# Doğrulama yönergesi (yalnızca doğrulama yapan alt ajan için)

Kitabın yayımlanmış bölümlerindeki tarih, sayı, alıntı ve anekdotları web'den doğrularsın. Yeni metin yazmazsın.
Çalışma dizini: `/home/claude/yusuf-physics.github.io/kitap-dizisi/`. Az token kipi bağlayıcıdır.

Her bölüm için:
1. Bölüm dosyasının tamamını okuma. Olgusal satırları `grep -n -E '1[0-9]{3}|20[0-9]{2}' bolumler/bNN-*.tex | cut -c1-600` ile ve kutuları
   (`hikaye`, `sasirtan`, `etki`) hedefli `sed -n` ile oku.
2. Yanlış olma olasılığı en yüksek 4–6 iddia seç: kesin gün/yıl, ölçülmüş sayı, alıntı, ``ilk kez'' iddiası, şaşırtıcı anekdot.
   Herkesin bildiği kolay iddiaları (ör. Newton'un *Principia*'sı 1687) sayı doldurmak için seçme.
3. WebSearch ile doğrula (bölüm başına en çok 5 arama; araç yüklü değilse `ToolSearch` ile `select:WebSearch`). Arama özeti iddiayı
   açıkça desteklemiyorsa doğrulanmış sayma; kritik bir iddia için bir sayfayı `Agent` (`subagent_type: "web-fetch"`) ile okuyabilirsin.
4. Sonuca göre:
   - Kaynak metinle çelişiyorsa bölüm dosyasında **en küçük** düzeltmeyi yap (tarih, sayı, sözcük). Bağlı hesaplar değişiyorsa python ile denetle.
   - Kaynak bulunamıyorsa kesin dille yazılmış anekdotu ``anlatılır'' / ``anlatıldığına göre'' diye yumuşat; sıradan bilgilere dokunma.
   - Kaynaklar birbiriyle çelişiyorsa bunu notta belirt, metni daha güvenilir kaynağa göre bırak ya da yumuşat.
5. `notlar/bNN.md` dosyasının sonuna (dosya yoksa `# Bölüm N — başlık` ile oluştur) ekle:
   - `## Doğrulananlar`: `- iddia — URL` satırları, en az 4 (yalnızca gerçekten kaynağını gördüklerin);
   - varsa `- Doğrulanamadı: iddia — ne yapıldığı` ve `- Düzeltildi: eski → yeni — URL` satırları.
6. Metni değiştirdiğin bölümü `bash araclar/derle.sh KITAP N` ile bir kez derle; hata, tanımsız gönderim ve >10 pt taşma olmasın,
   sayfa sayısı ≥18 kalsın.

`git` çalıştırma. `kitap.tex`, `ortak/`, ekler, `kaynakca.tex`, `DURUM.md` dosyalarına dokunma; orada da yanlış olan bir şey görürsen raporda yaz.
Rapor (en çok 150 kelime): bölüm başına doğrulanan sayısı, yaptığın her düzeltme (eski → yeni), yumuşattıkların, doğrulanamayanlar.
