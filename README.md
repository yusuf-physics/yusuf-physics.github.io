# yusuf-physics.github.io

Muhammet Yusuf Aktaş'ın kişisel akademik web sitesi — [yusuf-physics.github.io](https://yusuf-physics.github.io/)

Hugo ile oluşturulur, harici tema kullanmaz (tüm şablonlar `layouts/` içinde). `main` dalına yapılan her push GitHub Actions ile otomatik yayınlanır.

## Düzenleme rehberi

| Ne değiştirilecek | Dosya |
|---|---|
| Ana sayfa (tanıtım, araştırma alanları, seçili çalışmalar, alıntı) | `content/tr/_index.md`, `content/en/_index.md` |
| Hakkımda / CV | `content/tr/about/index.md`, `content/en/about/index.md` |
| Yazılar | `content/tr/posts/`, `content/en/posts/` |
| PDF'ler | `static/` |
| Menü, e-posta, sosyal bağlantılar | `hugo.toml` |
| Renkler ve tasarım | `assets/css/main.css` |
| Arka plan: "Eriyen Zaman" (yukarıdan akıp eriyen zaman çizelgeleri) | `assets/js/eriyen-zaman.js` |

Yeni yazı için front matter alanları: `title`, `date`, `summary`, `tags`, `category`, isteğe bağlı `pdf: "/dosya.pdf"`, `pdfPages` ve formül içeriyorsa `math: true`.

Yerelde çalıştırmak için: `hugo server`

## LabSuite (laboratuvar cihaz arayüzü)

`lab-suite/` klasörü, kuantum metroloji laboratuvarı cihazları için Python/PySide6 masaüstü uygulamasını içerir
(Hugo sitesinin parçası değildir, yayınlanmaz). Ayrıntılar: [`lab-suite/README.md`](lab-suite/README.md).

## Kimya Simülatörü

`static/kimya/` — 95 kimyasalın kartları ve her maddeyi her maddeyle oranlı karıştıran tepkime simülatörü
(pH, ısı, gaz, çökelti, oda havası riski, titrasyon, oran tarayıcı). Sitede: `/kimya/`.
Bilgisayarda çalıştırmak için `static/kimya/Kimya-Simulatoru.zip` (içinde başlatıcılar var) ya da tarayıcıdan "Uygulamayı kur".
Karışım matrisi `tools/kimya/matris-uret.js` ile yeniden üretilir.

## Fiziki Dünya Haritası

`static/harita/` — döndürülebilir 3B küre (MapLibre, topoğrafik/batimetrik renk + gölgelendirme, 3B arazi, yükselti profili)
ve 27 harita projeksiyonu (D3). Sitede: `/harita/`. Bilgisayar paketi: `static/harita/Fiziki-Dunya-Haritasi.zip`.
ZIP'ler `tools/paket/paketle.sh` ile üretilir.

## Periyodik Tablo

`static/periyodik/` — 118 elementin ayrıntılı kartları (özellikler, elektronik yapı, izotoplar) ve DFT sekmesi
(pseudopotansiyel kütüphanelerine bağlantılar, VASP POTCAR/Hubbard U/MAGMOM önerileri, QE ve VASP girdi şablonları). Sitede: `/periyodik/`.
Veri `tools/periyodik/veri-uret.py` ile üretilir (mendeleev + pymatgen + Periodic-Table-JSON; Türkçe metinler `tools/periyodik/turkce.json`).
Android APK'sı `tools/periyodik/apk/apk-yap.py` ile Android SDK olmadan derlenir (javac + dx + apksig, Maven Central'dan);
imza anahtarı depoda tutulmaz, güncellemeler için aynı anahtar saklanmalıdır.

## Trafik Akışkan (Kartal–Gebze trafik simülasyonu)

`trafik-akiskan/` klasörü, Kartal–Gebze arasındaki D-100, TEM, sahil yolu ve bağlantı yollarının trafiğini
LWR akışkan modeliyle simüle eden Python konsol uygulamasını içerir (Hugo sitesinin parçası değildir, yayınlanmaz).
Ayrıntılar: [`trafik-akiskan/README.md`](trafik-akiskan/README.md), sonuçlar: [`trafik-akiskan/sonuclar/RAPOR.md`](trafik-akiskan/sonuclar/RAPOR.md).

## Bilim Lab (simülasyon dizisi)

`static/bilim-lab/` — her gece üç yeni etkileşimli bilim simülasyonu (fizik, jeoloji, kimya, biyoloji…). Sitede: `/bilim-lab/`, yazılar: `/posts/bilim-lab/`.
Kaynaklar ve derleme `tools/bilim-lab/` (`python3 site.py`); yöntem: [`tools/bilim-lab/OTOMATIK-GOREV.md`](tools/bilim-lab/OTOMATIK-GOREV.md).

## Önceki simülasyonlar

`static/orbital/` (Atom ve Molekül Orbital Simülatörü, three.js), `static/kutlecekim/` (Kütleçekim Laboratuvarı), `static/kozmos/` (Kozmos — evrenin zaman çizelgesi), `static/yildiz-haritasi/` (Yıldız Haritası). Tarayıcıda çalışan tek sayfalık uygulamalar; ekran görüntüleri `static/onceki/ekran/`.

## Formülün Hikâyesi (ders kitabı dizisi)

`kitap-dizisi/` — popüler bilimden fiziğe ve matematiğe geçenler için, her biri en az 200 sayfalık LaTeX ders kitapları.
Plan: [`kitap-dizisi/SERI-PLANI.md`](kitap-dizisi/SERI-PLANI.md), yazım kuralları: [`kitap-dizisi/STIL.md`](kitap-dizisi/STIL.md).
Ortak önsöz ve her fizik kitabını açan "Fiziksel Model Nasıl Kurulur?" kısmı `kitap-dizisi/ortak/` içindedir.
Derleme (TeX Live, Türkçe heceleme kalıplarıyla): `cd kitap-dizisi/fizik-1-mekanik && latexmk -xelatex kitap.tex`.
PDF'ler `static/` içine kopyalanır; sitede: `/posts/formulun-hikayesi-dizisi/`.

## Temiz Oda (nanofabrikasyon oyunu)

`static/temiz-oda/` — sitede: `/temiz-oda/`. Derleme adımı yoktur, düz JavaScript.
- `veri.js`: malzeme, alttaş, kimyasal, rezist, litografi cihazı ve desen tabloları; `model.js`: süreç fiziği.
- `cihazlar.js`, `cihazlar2.js`, `cihazlar3.js`: istasyonların yeri, parçaları, açıklamaları; `islem.js`: cihaz panelleri; `kumanda.js`: fare, klavye ve dokunma; `pc.js`: ölçüm programı; `tarif.js`: projeler ve rehber.
- three.js `static/cihaz-lab/vendor/` içinden, tepkime motoru `static/kimya/js/` içinden yüklenir; bu klasörler taşınırsa `index.html` güncellenmeli.

## Satranç Odası (satranç öğretme programı)

`static/satranc/` — sitede: `/satranc/`. Derleme adımı yoktur, düz JavaScript modülleri.
- `js/motor.js`: Stockfish 19 (`motor/`). Tam ağ 4 sıkıştırılmış parça hâlinde durur, tarayıcıda birleştirilip saklanır; inene kadar küçük ağ oynar. Güç ayarı bilerek yoktur.
- `sw.js`: yalnız bu klasörün servis çalışanı; çok çekirdekli motorun gerektirdiği başlıkları ekler, çevrimdışı kopya tutar.
- `js/koc.js`: hamle ve konum açıklamaları; `js/dersler.js`: ders metinleri ve konumları; `js/oyun.js`, `js/inceleme.js`, `js/bulmaca.js`, `js/gelisim.js`: sayfalar.
- Bulmaca eklemek: `tools/satranc/bulmaca-uret.mjs` ve `mat-uret.cpp` ham bulmaca üretir, `bulmaca-topla.mjs` denetleyip `veri/bulmacalar.json` sonuna ekler (eski numaralar değişmez).
- Açılış tablosu: `tools/satranc/acilis-uret.mjs` (kaynak: lichess-org/chess-openings, CC0).
- Lisanslar: Stockfish GPLv3 (`motor/LISANS-GPLv3.txt`), chess.js BSD-2, taş çizimleri Cburnett CC BY-SA 3.0 (`taslar.svg` içinde), Alegreya OFL.

## Laboratuvarı Kur (cihaz ve elektronik oyunu)

`static/cihaz-lab/` — sitede: `/cihaz-lab/`. Derleme adımı yoktur, düz JavaScript.
- `atolye.js`, `parcalar.js`, `devices.js`, `scene.js`: 67 cihazın 3B parçaları, yerleşimi, kablolaması ve ölçümü
- `circuit.js`, `devre2.js`: devre çözücü (MNA + Newton), bileşenler, 25 proje
- `net.js`, `net2.js`: serbest tezgah, sistem kartları, 8 bitlik işlemci
- `bagintilar.js`: 50 hesaplayıcı · `oyun.js`: puan, görev, arıza avı, bilgi turu · `app.js`: arayüz
- `ls/*.json`: LabSuite metinleri ve ölçüm eğrileri. LabSuite değişince yenile: `python3 tools/cihaz-lab/labsuite-aktar.py`.
  LabSuite'e yeni cihaz eklenirse `parcalar.js` içindeki `LSD` tablosuna 3B yerleşim satırı da eklenmelidir.

## Bilimsel Oyunlar sayfası

`/oyunlar/` (İngilizce: `/en/games/`) — şablon `layouts/oyunlar/list.html`. Front matter'ında `oyun: true` olan yazılar burada listelenir; bunlar "Yazılar" ve "Simülasyonlar" listelerinde görünmez.
Alanlar: `oyunLink`, `oyunGorsel`, `oyunSayilar`, `bolumler` (örnek: `content/tr/posts/laboratuvari-kur.md`).

## Sosyal Bağ Haritası sayfası

`/sosyal-bag-haritasi/` (İngilizce: `/en/social-network-map/`) — şablon `layouts/sosyal-bag-haritasi/list.html`. Haritanın kendisi ve verisi
[akademik-bag-haritasi](https://github.com/yusuf-physics/akademik-bag-haritasi) deposundadır; bu sayfa yayındaki haritayı gösterir, o depo güncellenince burada bir şey yapmak gerekmez.

## Simülasyonlar sayfası

`/simulasyonlar/` (İngilizce: `/en/simulations/`) — bütün simülasyonları kartlarla listeleyen sayfa; şablon `layouts/simulasyonlar/list.html`, kart `layouts/partials/sim-card.html`.
Liste kendiliğinden oluşur: `Bilim Lab` etiketli her yazı Bilim Lab bölümüne girer (gece eklenenler dahil, ek işlem gerekmez).
Diğer yazılar front matter'a `simulasyon: true` (simülasyon) ya da `simulasyon: "arac"` (etkileşimli araç) eklenerek listeye alınır.
Bu yazılar "Yazılar" listesinde ve ana sayfadaki son yazılarda görünmez (`layouts/partials/is-sim.html`); önceki/sonraki bağlantıları da kendi aralarında dolaşır.
Kartın "Simülasyonu aç" bağlantısı ve görseli yazıdaki ilk `pdf-card` bağlantısından ve ilk görselden alınır; gerekirse `simLink` / `simImage` ile elle verilir.
