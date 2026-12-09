#!/usr/bin/env python3
"""Periyodik Tablo Android APK'sını Android SDK olmadan üretir.

Adımlar:
  1. MainActivity.java -> javac (Android API saplamalarıyla) -> dx -> classes.dex
  2. AndroidManifest.xml ikili AXML biçiminde bu betikte yazılır; resources.arsc tek bir
     mipmap/ic_launcher girdisi içerir.
  3. static/periyodik içindeki web uygulaması assets/www/ altına konur.
  4. ZIP hizalanır (sıkıştırılmamış girdiler 4 bayta), apksig ile v2 imzalanır (minSdk 24, v1 gerekmez).

Gerekenler (Maven Central'dan):
  android-4.1.1.4.jar (com.google.android:android), dalvik-dx-16.0.1.jar
  (com.jakewharton.android.repackaged:dalvik-dx), apksig-2.3.0.jar (com.android.tools.build:apksig)

Kullanım:
  python3 tools/periyodik/apk/apk-yap.py --lib <jar klasörü> --anahtar <anahtar.p12> --parola <parola>
Anahtar yoksa oluşturulur (keytool). Güncellemelerin eski sürümün üzerine kurulabilmesi için
AYNI anahtar saklanmalıdır; anahtar depoya eklenmez.
"""
import argparse, io, os, shutil, struct, subprocess, sys, tempfile, zipfile, zlib

BURADA = os.path.dirname(os.path.abspath(__file__))
KOK = os.path.abspath(os.path.join(BURADA, '..', '..', '..'))
WEB = os.path.join(KOK, 'static', 'periyodik')
PAKET = 'tr.yusufphysics.periyodik'
SURUM_KOD, SURUM_AD = 1, '1.0'
ETIKET = 'Periyodik Tablo'

# ---------------------------------------------------------------- AXML
ANDROID_NS = 'http://schemas.android.com/apk/res/android'
ATTR_ID = {
    'theme': 0x01010000, 'label': 0x01010001, 'icon': 0x01010002, 'name': 0x01010003,
    'exported': 0x01010010, 'launchMode': 0x0101001d, 'configChanges': 0x0101001f,
    'minSdkVersion': 0x0101020c, 'versionCode': 0x0101021b, 'versionName': 0x0101021c,
    'windowSoftInputMode': 0x0101022b, 'targetSdkVersion': 0x01010270, 'allowBackup': 0x01010280,
    'hardwareAccelerated': 0x010102d3,
}
T_REF, T_STR, T_DEC, T_HEX, T_BOOL = 0x01, 0x03, 0x10, 0x11, 0x12

# (etiket, [(android mi, ad, tür, değer)], çocuklar)
MANIFEST = ('manifest', [(False, 'package', T_STR, PAKET), (True, 'versionCode', T_DEC, SURUM_KOD),
                         (True, 'versionName', T_STR, SURUM_AD)], [
    ('uses-sdk', [(True, 'minSdkVersion', T_DEC, 24), (True, 'targetSdkVersion', T_DEC, 34)], []),
    ('application', [(True, 'theme', T_REF, 0x01030241),  # @android:style/Theme.Material.NoActionBar
                     (True, 'label', T_STR, ETIKET), (True, 'icon', T_REF, 0x7f010000),
                     (True, 'allowBackup', T_BOOL, True), (True, 'hardwareAccelerated', T_BOOL, True)], [
        ('activity', [(True, 'name', T_STR, PAKET + '.MainActivity'), (True, 'exported', T_BOOL, True),
                      (True, 'launchMode', T_DEC, 1), (True, 'configChanges', T_HEX, 0x0FB0),
                      (True, 'windowSoftInputMode', T_HEX, 0x10)], [
            ('intent-filter', [], [
                ('action', [(True, 'name', T_STR, 'android.intent.action.MAIN')], []),
                ('category', [(True, 'name', T_STR, 'android.intent.category.LAUNCHER')], []),
            ]),
        ]),
    ]),
])


def string_pool(strings):
    veri, ofs = b'', []
    for s in strings:
        ofs.append(len(veri))
        u = s.encode('utf-16-le')
        veri += struct.pack('<H', len(u) // 2) + u + b'\x00\x00'
    while len(veri) % 4:
        veri += b'\x00'
    bas = 28 + 4 * len(strings)
    govde = b''.join(struct.pack('<I', o) for o in ofs) + veri
    return struct.pack('<HHIIIIII', 0x0001, 28, 28 + len(govde), len(strings), 0, 0, bas, 0) + govde


def axml(agac):
    # Öznitelik adları (kaynak kimliği olanlar) havuzun başında, kimlik sırasıyla
    attr_adlari = []

    def topla(d):
        for a in d[1]:
            if a[0] and a[1] not in attr_adlari:
                attr_adlari.append(a[1])
        for c in d[2]:
            topla(c)
    topla(agac)
    attr_adlari.sort(key=lambda n: ATTR_ID[n])
    havuz = list(attr_adlari)

    def idx(s):
        if s not in havuz:
            havuz.append(s)
        return havuz.index(s)
    idx('android'); idx(ANDROID_NS)

    def dugum_on(d):
        idx(d[0])
        for a in d[1]:
            idx(a[1])
            if a[2] == T_STR:
                idx(a[3])
        for c in d[2]:
            dugum_on(c)
    dugum_on(agac)

    govde = []
    ns = idx(ANDROID_NS)
    govde.append(struct.pack('<HHIII', 0x0100, 16, 24, 1, 0xFFFFFFFF) + struct.pack('<II', idx('android'), ns))

    def yaz(d, satir=[1]):
        satir[0] += 1
        oz = sorted(d[1], key=lambda a: ATTR_ID.get(a[1], 0) if a[0] else -1)
        b = b''
        for andr, ad, tur, deger in oz:
            if tur == T_STR:
                ham, veri = idx(deger), idx(deger)
            else:
                ham = 0xFFFFFFFF
                veri = (0xFFFFFFFF if deger else 0) if tur == T_BOOL else deger
            b += struct.pack('<III', ns if andr else 0xFFFFFFFF, idx(ad), ham) + struct.pack('<HBBI', 8, 0, tur, veri)
        ust = struct.pack('<IIHHHHHH', 0xFFFFFFFF, idx(d[0]), 20, 20, len(oz), 0, 0, 0)
        govde.append(struct.pack('<HHIII', 0x0102, 16, 16 + len(ust) + len(b), satir[0], 0xFFFFFFFF) + ust + b)
        for c in d[2]:
            yaz(c)
        govde.append(struct.pack('<HHIII', 0x0103, 16, 24, satir[0], 0xFFFFFFFF) + struct.pack('<II', 0xFFFFFFFF, idx(d[0])))
    yaz(agac)
    govde.append(struct.pack('<HHIII', 0x0101, 16, 24, 1, 0xFFFFFFFF) + struct.pack('<II', idx('android'), ns))

    sp = string_pool(havuz)
    rm = struct.pack('<HHI', 0x0180, 8, 8 + 4 * len(attr_adlari)) + b''.join(struct.pack('<I', ATTR_ID[n]) for n in attr_adlari)
    icerik = sp + rm + b''.join(govde)
    return struct.pack('<HHI', 0x0003, 8, 8 + len(icerik)) + icerik


# ---------------------------------------------------------------- resources.arsc
def arsc():
    """Tek kaynak: 0x7f010000 = mipmap/ic_launcher -> res/mipmap/ic_launcher.png"""
    def pool(strs, utf8=False):
        return string_pool(strs)
    deger = pool(['res/mipmap/ic_launcher.png'])
    tip_adlari = pool(['mipmap'])
    anahtarlar = pool(['ic_launcher'])
    # typeSpec: id=1, 1 girdi, bayrak 0
    tspec = struct.pack('<HHI', 0x0202, 16, 16 + 4) + struct.pack('<BBHI', 1, 0, 0, 1) + struct.pack('<I', 0)
    # type: varsayılan yapılandırma (64 bayt ResTable_config), 1 girdi
    config = struct.pack('<I', 64) + b'\x00' * 60
    giris = struct.pack('<HHI', 8, 0, 0) + struct.pack('<HBBI', 8, 0, T_STR, 0)
    t_bas = 20 + len(config)
    tchunk_ust = struct.pack('<BBHII', 1, 0, 0, 1, t_bas + 4) + config
    tchunk = struct.pack('<HHI', 0x0201, t_bas, t_bas + 4 + len(giris)) + tchunk_ust + struct.pack('<I', 0) + giris
    ad = PAKET.encode('utf-16-le').ljust(256, b'\x00')
    pk_bas = 288
    tip_ofs = pk_bas
    anahtar_ofs = pk_bas + len(tip_adlari)
    pk_govde = tip_adlari + anahtarlar + tspec + tchunk
    pk = struct.pack('<HHII', 0x0200, pk_bas, pk_bas + len(pk_govde), 0x7f) + ad + struct.pack('<IIIII', tip_ofs, 1, anahtar_ofs, 1, 0) + pk_govde
    ic = deger + pk
    return struct.pack('<HHII', 0x0002, 12, 12 + len(ic), 1) + ic


# ---------------------------------------------------------------- ZIP (hizalı)
def zip_yaz(yol, girdiler):
    """girdiler: [(ad, veri, sikistir)] — sıkıştırılmamışlar 4 bayta hizalanır."""
    with open(yol, 'wb') as f:
        merkez = []
        for ad, veri, sik in girdiler:
            adb = ad.encode('utf-8')
            crc = zlib.crc32(veri) & 0xFFFFFFFF
            if sik:
                c = zlib.compressobj(9, zlib.DEFLATED, -15)
                govde = c.compress(veri) + c.flush(); yontem = 8
            else:
                govde, yontem = veri, 0
            ofs = f.tell()
            ekstra = b''
            if not sik:
                bas = ofs + 30 + len(adb)
                ekstra = b'\x00' * ((4 - bas % 4) % 4)
            # 2026-01-01 00:00 sabit zaman damgası (tekrarlanabilir derleme)
            tarih, saat = ((2026 - 1980) << 9) | (1 << 5) | 1, 0
            f.write(struct.pack('<IHHHHHIIIHH', 0x04034b50, 20, 0x0800, yontem, saat, tarih, crc, len(govde), len(veri), len(adb), len(ekstra)) + adb + ekstra + govde)
            merkez.append(struct.pack('<IHHHHHHIIIHHHHHII', 0x02014b50, 20, 20, 0x0800, yontem, saat, tarih, crc, len(govde), len(veri), len(adb), 0, 0, 0, 0, 0, ofs) + adb)
        cd = f.tell()
        for m in merkez:
            f.write(m)
        f.write(struct.pack('<IHHHHIIH', 0x06054b50, 0, 0, len(merkez), len(merkez), f.tell() - cd, cd, 0))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--lib', required=True)
    ap.add_argument('--anahtar', required=True)
    ap.add_argument('--parola', required=True)
    ap.add_argument('--cikti', default=os.path.join(WEB, 'Periyodik-Tablo.apk'))
    a = ap.parse_args()
    lib = lambda ad: os.path.join(a.lib, ad)
    is_ = tempfile.mkdtemp(prefix='apk-')
    sinif = os.path.join(is_, 'sinif'); os.makedirs(sinif)
    kaynak = os.path.join(BURADA, 'src', *PAKET.split('.'), 'MainActivity.java')
    subprocess.check_call(['javac', '-nowarn', '-Xlint:-options', '--release', '8',
                           '-cp', lib('android-4.1.1.4.jar'), '-d', sinif, kaynak])
    dex = os.path.join(is_, 'classes.dex')
    subprocess.check_call(['java', '-cp', lib('dalvik-dx-16.0.1.jar'), 'com.android.dx.command.Main', '--dex',
                           '--min-sdk-version=24', '--output=' + dex, sinif])

    girdiler = [('AndroidManifest.xml', axml(MANIFEST), True), ('resources.arsc', arsc(), False),
                ('classes.dex', open(dex, 'rb').read(), True),
                ('res/mipmap/ic_launcher.png', open(os.path.join(WEB, 'ikon-192.png'), 'rb').read(), False)]
    for kok, _, dosyalar in os.walk(WEB):
        for d in sorted(dosyalar):
            tam = os.path.join(kok, d)
            goreli = os.path.relpath(tam, WEB).replace(os.sep, '/')
            if goreli.endswith('.apk') or goreli.startswith('ekran/') or goreli == 'sw.js':
                continue
            girdiler.append(('assets/www/' + goreli, open(tam, 'rb').read(), not goreli.endswith('.png')))
    imzasiz = os.path.join(is_, 'imzasiz.apk')
    zip_yaz(imzasiz, girdiler)

    if not os.path.exists(a.anahtar):
        subprocess.check_call(['keytool', '-genkeypair', '-keystore', a.anahtar, '-storetype', 'PKCS12', '-storepass', a.parola,
                               '-alias', 'periyodik', '-keyalg', 'RSA', '-keysize', '3072', '-validity', '18250',
                               '-dname', 'CN=Periyodik Tablo, O=yusuf-physics.github.io'])
    imza_sinif = os.path.join(is_, 'imza'); os.makedirs(imza_sinif)
    subprocess.check_call(['javac', '-nowarn', '-cp', lib('apksig-2.3.0.jar'), '-d', imza_sinif, os.path.join(BURADA, 'imzala', 'Imzala.java')])
    subprocess.check_call(['java', '--add-exports', 'java.base/sun.security.x509=ALL-UNNAMED', '--add-exports', 'java.base/sun.security.pkcs=ALL-UNNAMED', '--add-exports', 'java.base/sun.security.util=ALL-UNNAMED', '-cp', lib('apksig-2.3.0.jar') + os.pathsep + imza_sinif, 'Imzala', imzasiz, a.cikti, a.anahtar, a.parola, 'periyodik'])
    shutil.rmtree(is_)
    print(a.cikti, os.path.getsize(a.cikti), 'bayt')


if __name__ == '__main__':
    main()
