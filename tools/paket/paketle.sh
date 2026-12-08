#!/bin/sh
# Kimya Simülatörü ve Fiziki Dünya Haritası için çevrimdışı ZIP paketlerini üretir.
# Kullanım: sh tools/paket/paketle.sh   (depo kökünden)
set -e
KOK=$(cd "$(dirname "$0")/../.." && pwd)
GEC=$(mktemp -d)
P="$KOK/tools/paket"

# --- Kimya: file:// ile doğrudan açılır ---
D="$GEC/Kimya-Simulatoru"; mkdir -p "$D"
(cd "$KOK/static/kimya" && find . -type f ! -name '*.zip' ! -path './ekran/*' -exec cp --parents {} "$D/" \;)
printf '@echo off\r\nstart "" "%%~dp0index.html"\r\n' > "$D/Baslat (Windows).bat"
printf '#!/bin/sh\ncd "$(dirname "$0")"\nopen index.html 2>/dev/null || xdg-open index.html\n' > "$D/baslat.command"; chmod +x "$D/baslat.command"
cp "$D/baslat.command" "$D/baslat.sh"
cat > "$D/BENİ OKU.txt" <<'TXT'
KİMYA SİMÜLATÖRÜ — çevrimdışı sürüm
====================================
İnternet gerekmez, kurulum gerekmez.

Windows : "Baslat (Windows).bat" dosyasına çift tıklayın (ya da index.html'i tarayıcıda açın).
macOS   : "baslat.command" dosyasına çift tıklayın (ilk seferde sağ tık > Aç).
Linux   : sh baslat.sh  (ya da index.html'i tarayıcıda açın)

Uygulama olarak kurmak için: https://yusuf-physics.github.io/kimya/ adresini Chrome veya
Edge ile açın, adres çubuğundaki "Yükle" simgesine ya da sağ üstteki "Uygulamayı kur"
düğmesine tıklayın. Böylece masaüstünde ayrı bir pencerede, internetsiz de çalışır.

Eğitim amaçlıdır; sonuçlar yaklaşık hesaplardır. Evde kimyasal karıştırmayın.
Zehirlenmede 114 (UZEM), acil durumda 112.
TXT
rm -f "$KOK/static/kimya/Kimya-Simulatoru.zip"
(cd "$GEC" && zip -qr -9 "$KOK/static/kimya/Kimya-Simulatoru.zip" Kimya-Simulatoru)

# --- Harita: modül çalışanı nedeniyle yerel sunucu gerekir ---
D="$GEC/Fiziki-Dunya-Haritasi"; mkdir -p "$D"
(cd "$KOK/static/harita" && find . -type f ! -name '*.zip' ! -path './ekran/*' -exec cp --parents {} "$D/" \;)
cp "$P/sunucu.ps1" "$D/sunucu.ps1"
printf '@echo off\r\ncd /d "%%~dp0"\r\npowershell -NoProfile -ExecutionPolicy Bypass -File "%%~dp0sunucu.ps1"\r\n' > "$D/Baslat (Windows).bat"
printf '#!/bin/sh\ncd "$(dirname "$0")"\n(sleep 1; open http://localhost:8642/ 2>/dev/null || xdg-open http://localhost:8642/) &\npython3 -m http.server 8642\n' > "$D/baslat.command"; chmod +x "$D/baslat.command"
cp "$D/baslat.command" "$D/baslat.sh"
cat > "$D/BENİ OKU.txt" <<'TXT'
FİZİKİ DÜNYA HARİTASI — bilgisayarda çalışan sürüm
===================================================
Windows : "Baslat (Windows).bat" dosyasına çift tıklayın. Küçük bir yerel sunucu açılır ve
          harita tarayıcıda http://localhost:8642/ adresinde açılır. Pencereyi kapatınca durur.
macOS   : "baslat.command" dosyasına çift tıklayın (ilk seferde sağ tık > Aç). Python 3 gerekir.
Linux   : sh baslat.sh   (Python 3 gerekir)

İnternet varken ayrıntılı yükselti karoları (AWS Terrain Tiles) yüklenir; 3B arazi,
yakınlaştırma ve profil aracı tam ayrıntıyla çalışır. İnternet yokken 4096×2048 fiziki doku,
projeksiyonlar, nehirler, göller, sınırlar ve adlar çalışmaya devam eder.

Uygulama olarak kurmak için: https://yusuf-physics.github.io/harita/ adresini Chrome veya Edge ile
açın ve "Uygulamayı kur" düğmesine ya da adres çubuğundaki "Yükle" simgesine tıklayın.
TXT
rm -f "$KOK/static/harita/Fiziki-Dunya-Haritasi.zip"
(cd "$GEC" && zip -qr -9 "$KOK/static/harita/Fiziki-Dunya-Haritasi.zip" Fiziki-Dunya-Haritasi)
rm -rf "$GEC"
ls -la "$KOK/static/kimya/Kimya-Simulatoru.zip" "$KOK/static/harita/Fiziki-Dunya-Haritasi.zip"
