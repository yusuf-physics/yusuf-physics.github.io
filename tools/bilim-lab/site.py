#!/usr/bin/env python3
"""Bilim Lab simülasyonlarını siteye (static/bilim-lab/) derler.
Kullanım: tools/bilim-lab içinden  python3 site.py
Her NN/ klasöründeki build.py, ana sayfa bağlantısı /bilim-lab/ ile çalıştırılır; claude.ai bağlantıları
links.json'a göre site yollarına çevrilir, sitede karşılığı olmayan (özel) bağlantılar kaldırılır."""
import json, os, re, shutil, subprocess, glob
H = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(H, '..', '..', 'static', 'bilim-lab')
LINKS = json.load(open(os.path.join(H, 'links.json')))
SHIM = ('<link rel="icon" href="/favicon.svg" type="image/svg+xml">\n<script>if(!window.claude)window.claude={use:async n=>n===\'downloads\'?{save:async({filename,data})=>{'
        'const b=data instanceof Blob?data:new Blob([data],{type:filename.endsWith(\'.csv\')?\'text/csv\':\'application/octet-stream\'});'
        'const a=document.createElement(\'a\');a.href=URL.createObjectURL(b);a.download=filename;document.body.appendChild(a);a.click();'
        'setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},1000);}}:null};</script>\n')
SITE_PREV = '''const PREV=[
["Atom ve Molekül Orbital Simülatörü","Kuantum · orbitaller","/posts/atom-ve-molekul-orbital-simulatoru/"],
["Kütleçekim Laboratuvarı","Fizik · genel görelilik","/posts/kutlecekim-laboratuvari/"],
["Kozmos — Evrenin 13,8 Milyar Yıllık Haritası","Kozmoloji","/posts/kozmos-evrenin-haritasi/"],
["Yıldız Haritası","Astronomi","/posts/yildiz-haritasi/"],
["QCD Toplam Kuralları ve Egzotik Hadronlar","Parçacık fiziği · makale","/posts/qcd-toplam-kurallari-egzotik-hadronlar/"],
["Fiziki Dünya Haritası","Coğrafya · 3B küre","/posts/fiziki-dunya-haritasi/"],
["Kimya Simülatörü","Kimya · karışımlar","/posts/kimya-simulatoru/"]
];'''
def site(html):
    for k, v in LINKS.items():
        html = html.replace(k, v)
    # remaining private claude.ai links: drop link cards, unwrap other anchors
    html = re.sub(r'<a href="https://claude\.ai/artifact/[^"]*"><b>.*?</a>\n?', '', html)
    html = re.sub(r'<a href="https://claude\.ai/artifact/[^"]*"[^>]*>(.*?)</a>', r'\1', html)
    html = html.replace('<meta name="viewport"', SHIM + '<meta name="viewport"', 1)
    return html
os.makedirs(OUT, exist_ok=True)
for d in sorted(glob.glob(os.path.join(H, '[0-9][0-9]'))):
    n = os.path.basename(d)
    if '/bilim-lab/' + n + '/' not in LINKS.values():
        continue  # henüz yayımlanmamış (yapımı süren) klasörlere dokunma
    subprocess.run(['python3', 'build.py', '/bilim-lab/'], cwd=d, check=True, stdout=subprocess.DEVNULL)
    o = os.path.join(OUT, n); os.makedirs(o, exist_ok=True)
    src = os.path.join(d, 'index.html')
    open(os.path.join(o, 'index.html'), 'w').write(site(open(src).read())); os.remove(src)
    for extra in ('data.json',):
        if os.path.exists(os.path.join(d, extra)): shutil.copy(os.path.join(d, extra), o)
# hub
hb = os.path.join(H, 'hub')
topics = open(os.path.join(hb, 'topics.js')).read(); data = open(os.path.join(hb, 'data.js')).read()
data = re.sub(r'const PREV=\[.*?\n\];', SITE_PREV, data, flags=re.S)
dates = re.findall(r"^\d+:\{tarih:'([^']+)'", data, flags=re.M)
tpl = open(os.path.join(hb, 'tpl.html')).read().replace("/^https:\\/\\//.test(t[3])", "/^(https:\\/\\/|\\/)/.test(t[3])")
tpl = tpl.replace("Bilim Lab'den önce hazırlanan sayfalar. Serideki konular bunlara atıf yapar.", "Bilim Lab'den önce hazırlanan uygulamalar ve sitedeki ilgili diğer çalışmalar.")
html = tpl.replace('/*DATA*/', topics + '\n' + data).replace('__UPDATED__', dates[-1] if dates else '')
open(os.path.join(OUT, 'index.html'), 'w').write(site(html))
print('ok:', sorted(os.listdir(OUT)))
