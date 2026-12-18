# Bilim Lab: gece görevi yöntemi

Kullanıcının isteği (13 Aralık 2026): her gece **on beş** Bilim Lab simülasyonu yapılır (18 Aralık 2026 itibarıyla; önceden üç, sonra altı); her biri bitince hem claude.ai artifact'i olarak
yayımlanır hem de bu sitede açıklamalı bir yazıyla yayımlanır. Konu sırası ve simülasyon gereklilikleri zamanlanmış görevin
prompt'undadır; bu dosya yalnızca site tarafının yöntemidir.

## Klasörler

- `tools/bilim-lab/NN/` — her simülasyonun kaynağı (`template.html`, `core.js`, `build.py`, doğrulama betikleri, `static.json`).
  `python3 build.py <ana-sayfa-URL>` aynı klasöre `index.html` üretir (artifact'e bu yayımlanır, ana sayfa URL'si claude.ai bağlantısıdır).
- `tools/bilim-lab/hub/` — ana sayfa (`tpl.html` + `topics.js` + `data.js`).
- `tools/bilim-lab/links.json` — claude.ai artifact bağlantısı → site yolu eşlemesi. Her yeni simülasyonda bir satır eklenir.
- `tools/bilim-lab/site.py` — hepsini `static/bilim-lab/` içine derler: ana sayfa bağlantısı `/bilim-lab/`, claude.ai bağlantıları
  site yollarına çevrilir, sitede karşılığı olmayan özel bağlantılar kaldırılır, `window.claude` yoksa CSV/PNG indirme tarayıcıdan yapılır.
- `static/bilim-lab/ekran/NN.jpg` — yazılardaki ekran görüntüsü (1280×800, simülasyon alanı, JPEG kalite ~82).

## Her simülasyon bitince

1. Kaynağı `tools/bilim-lab/NN/` altına koy (büyük ham veri ve sanal ortam hariç; çalışma zamanında gereken `data.json` gibi dosyalar dahil).
2. `links.json`'a `"<artifact URL>": "/bilim-lab/NN/"` ekle; `hub/topics.js`'te NN satırına artifact URL'sini, `hub/data.js`'te `D[NN]`'yi ekle.
3. `cd tools/bilim-lab && python3 site.py`
4. Yerel sunucuyla (`python3 -m http.server` static/ içinde) Playwright ile aç: konsol hatası yok, 400 px'te taşma yok. Ekran görüntüsünü al.
5. `content/tr/posts/bilim-lab-NN-<slug>.md` ve `content/en/posts/bilim-lab-NN-<slug>.md` yaz: önceki Bilim Lab yazılarının biçimi
   (front matter: title "Bilim Lab NN · …", date, summary, tags ["Bilim Lab", alan, …], category "Uygulama"/"App", formül varsa `math: true`;
   "Simülasyonu aç" kartı, `app-shots single` görüntü, Neler var, Yöntem ve doğrulama (sayılarla), Basitleştirmeler,
   "Bu simülasyon yapay zekâ (Claude) yardımıyla hazırlanmıştır." ve dizi bağlantısı). Tarih, yayım anından **önce** olmalı (Hugo gelecek tarihli yazıyı derlemez).
6. `content/*/posts/bilim-lab.md` içindeki "Yayımlananlar" tablosuna satır ekle.

**Nerede görünür (18 Aralık 2026, kullanıcının isteği):** Bilim Lab yazıları "Yazılar" listesinde değil, yalnızca **Simülasyonlar** sayfasında
(`/simulasyonlar/`, İngilizce `/en/simulations/`) kart olarak görünür. Bunu `tags` içindeki `"Bilim Lab"` etiketi sağlar
(`layouts/partials/is-sim.html`); kartın "Simülasyonu aç" bağlantısı yazıdaki ilk `pdf-card` bağlantısından, görseli ilk
`/bilim-lab/ekran/NN.jpg` görselinden alınır. Bu yüzden: etiketi, `pdf-card` kartını ve ekran görüntüsünü asla atlama.
Yayımdan sonra hugo çıktısında `simulasyonlar/index.html` içinde yeni numaranın göründüğünü ve `posts/index.html` içinde görünmediğini kontrol et.
Raporda yazı bağlantısı yerine Simülasyonlar sayfasını (https://yusuf-physics.github.io/simulasyonlar/) ve simülasyon adresini ver.
7. İsteğe bağlı denetim: Hugo 0.147.0 extended ile `hugo --minify -d /tmp/...` hatasız derlenmeli.
8. `main`'e commit ve push (GitHub Actions siteyi yayımlar).

## Gece düzeni (paralel yapım)

- Simülasyonlar alt ajanlarla paralel hazırlanır: her ajana `AJAN-YONERGESI.md` ve konuya özel kısa bir not verilir; ajan yalnızca
  kendi `NN/` klasörüne, iki yazıya ve `static/bilim-lab/ekran/NN.jpg`'e dokunur, yayımlamaz ve commit etmez.
- Koordinatör her biten simülasyonu inceler (ekran görüntüsü, rapor), `NN/index.html`'i ana sayfa URL'siyle derler, artifact olarak
  yayımlar, downloads bildirir, sonra `python3 tools/bilim-lab/entegre.py ...` ile bağlar, `site.py` çalıştırır, commit + push eder.
- `site.py` yalnızca `links.json`'da yolu olan klasörleri derler; yapımı süren klasörlere dokunmaz.
- Aynı gece yapılan sayfalar birbirine "yakında" kartıyla atıf yaptıysa, hepsi bitince bu kartlar gerçek bağlantıya çevrilir.
