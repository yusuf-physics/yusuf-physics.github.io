#!/usr/bin/env python3
"""Periyodik tablo veri üreticisi.

Kaynakları birleştirip static/periyodik/js/veri.js dosyasını üretir:
  * mendeleev (PyPI, MIT)           : fiziksel/atomik özellikler, izotoplar, yükseltgenme basamakları,
                                       kristal yapı + örgü sabiti, açıklama/kullanım/kaynak metinleri
  * pymatgen (PyPI, MIT)            : Materials Project VASP ayarları (POTCAR seçimi, Hubbard U, MAGMOM),
                                       elektriksel/mekanik özellikler
  * Periodic-Table-JSON (Bowserinator, CC BY-SA 3.0, Wikipedia tabanlı):
                                       tablo konumu, kategori, görünüş, keşfeden, Wikipedia özeti
  * tools/periyodik/turkce.json      : Türkçe adlar ve kısa Türkçe açıklamalar (elle yazıldı)

Kullanım:
  pip install mendeleev pymatgen
  curl -o /tmp/ptj.json https://raw.githubusercontent.com/Bowserinator/Periodic-Table-JSON/master/PeriodicTableJSON.json
  python3 tools/periyodik/veri-uret.py /tmp/ptj.json
"""
import bz2, gzip, json, math, os, sys
import yaml
import pymatgen.core
from mendeleev import element as mel

KOK = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PMG = os.path.dirname(os.path.dirname(pymatgen.core.__file__))
CIKTI = os.path.join(KOK, 'static', 'periyodik', 'js', 'veri.js')

ptj = {e['number']: e for e in json.load(open(sys.argv[1]))['elements'] if e['number'] <= 118}
pmg = json.load(gzip.open(os.path.join(PMG, 'core', 'periodic_table.json.gz')))
mp = yaml.safe_load(open(os.path.join(PMG, 'io', 'vasp', 'MPRelaxSet.yaml')))
pbe54 = yaml.safe_load(open(os.path.join(PMG, 'io', 'vasp', 'PBE54Base.yaml')))['POTCAR']
pbe64 = yaml.safe_load(open(os.path.join(PMG, 'io', 'vasp', 'PBE64Base.yaml')))['POTCAR']
base = yaml.safe_load(open(os.path.join(PMG, 'io', 'vasp', 'VASPIncarBase.yaml')))['INCAR']
tr = json.load(open(os.path.join(KOK, 'tools', 'periyodik', 'turkce.json'), encoding='utf-8'))

KAT = {
    'alkali metal': 'alkali', 'alkaline earth metal': 'toprak', 'transition metal': 'gecis',
    'post-transition metal': 'gsonrasi', 'metalloid': 'yarimetal', 'diatomic nonmetal': 'ametal',
    'polyatomic nonmetal': 'ametal', 'noble gas': 'soygaz', 'lanthanide': 'lantanit', 'actinide': 'aktinit',
}
HALOJEN = {'F', 'Cl', 'Br', 'I'}


def sayi(v, n=None):
    """Sayıyı temizle; pymatgen'in 'no data' metinlerini None yap."""
    if v is None:
        return None
    if isinstance(v, str):
        p = v.replace('(', ' ').split()
        try:
            v = float(p[0])
        except (ValueError, IndexError):
            return None
    if isinstance(v, float) and (math.isnan(v) or math.isinf(v)):
        return None
    if n is not None:
        v = round(v, n)
        if v == int(v) and abs(v) < 1e15:
            v = int(v)
    return v


def pm_birim(v):
    """pymatgen '80 W K<sup>-1</sup>m<sup>-1</sup>' gibi değerlerden sayıyı al."""
    if v is None or (isinstance(v, str) and v.lower().startswith('no data')):
        return None
    v = sayi(v)
    return float('%.4g' % v) if v is not None else None


def temiz(d):
    if isinstance(d, dict):
        d = {k: temiz(v) for k, v in d.items()}
        return {k: v for k, v in d.items() if v not in (None, '', [], {})}
    if isinstance(d, list):
        return [temiz(v) for v in d]
    return d


def yari_omur(i):
    if i.half_life is None:
        return None
    return {'d': sayi(i.half_life, 6), 'b': i.half_life_unit}


cikti = []
for z in range(1, 119):
    p = ptj[z]
    m = mel(z)
    s = m.symbol
    pg = pmg.get(s, {})
    kat_ham = p['category']
    tahmini = kat_ham.startswith('unknown')
    if tahmini:
        kat_ham = kat_ham.replace('unknown, probably ', '').replace('unknown, predicted to be ', '').strip()
    kat = KAT.get(kat_ham, 'bilinmeyen')
    if s in HALOJEN:
        kat = 'halojen'

    # İzotoplar: kararlılar + yarı ömrü uzun olanlar (en çok 10)
    izo = []
    for i in m.isotopes:
        kararli = not i.is_radioactive
        uzun = False
        if i.half_life is not None and i.half_life_unit in ('year', 'years', 'y', 'yr'):
            uzun = True
        if i.half_life is not None and i.half_life_unit in ('day', 'days', 'd') and i.half_life > 1:
            uzun = True
        if kararli or uzun or i.abundance:
            izo.append({'a': i.mass_number, 'm': sayi(i.mass, 6), 'bol': sayi(i.abundance, 4),
                        'yo': yari_omur(i), 'spin': i.spin, 'kararli': kararli,
                        'q': sayi(i.quadrupole_moment, 4), 'g': sayi(i.g_factor, 5)})
    izo.sort(key=lambda x: (not x['kararli'], -(x['bol'] or 0), x['a']))
    if not izo and m.isotopes:  # süper ağırlar: en uzun ömürlü olanı göster
        en = max(m.isotopes, key=lambda i: (i.half_life or 0) * {'sec': 1, 'msec': 1e-3, 'usec': 1e-6,
                                                                   'min': 60, 'hour': 3600, 'h': 3600}.get(i.half_life_unit, 1))
        izo = [{'a': en.mass_number, 'm': sayi(en.mass, 6), 'bol': None, 'yo': yari_omur(en), 'spin': en.spin,
                'kararli': False, 'q': None, 'g': None}]
    izo = izo[:10]

    yb = sorted({o.oxidation_state for o in m._oxidation_states})
    yb_ana = sorted({o.oxidation_state for o in m._oxidation_states if o.category == 'main'})

    ie = m.ionenergies or {}
    hub = {}
    for anyon in ('O', 'F'):
        u = mp['INCAR']['LDAUU'].get(anyon, {}).get(s)
        if u:
            hub[anyon] = u

    t = tr.get(s, {})
    kayit = {
        'z': z, 's': s, 'ad': t.get('ad', m.name), 'en': m.name,
        'tr': t.get('aciklama', ''),
        'kat': kat, 'tahmini': tahmini,
        'x': p['xpos'], 'y': p['ypos'], 'grup': m.group_id, 'periyot': m.period, 'blok': m.block,
        'kutle': sayi(m.atomic_weight, 6), 'kutle_hata': sayi(m.atomic_weight_uncertainty, 6),
        'faz': {'Solid': 'katı', 'Liquid': 'sıvı', 'Gas': 'gaz'}.get(p['phase'], p['phase']),
        'yogunluk': sayi(m.density, 5) if m.density is not None else sayi(p.get('density'), 5),
        'erime': sayi(p.get('melt'), 2), 'kaynama': sayi(p.get('boil'), 2),
        'ek': str(m.ec.to_str()) if m.ec else p['electron_configuration'],
        'eks': p.get('electron_configuration_semantic') or m.econf,
        'kabuk': p['shells'],
        'en_p': sayi(m.en_pauling, 3), 'en_allen': sayi(m.en_allen, 3),
        'ea': sayi(m.electron_affinity, 4),
        'ie': [sayi(ie[k], 4) for k in sorted(ie)][:8],
        'r_at': sayi(m.atomic_radius, 1), 'r_kov': sayi(m.covalent_radius_pyykko, 1),
        'r_vdw': sayi(m.vdw_radius, 1), 'r_met': sayi(m.metallic_radius, 1),
        'yb': yb, 'yb_ana': yb_ana,
        'kristal': m.lattice_structure, 'orgu': sayi(m.lattice_constant, 4),
        'isil_iletkenlik': sayi(m.thermal_conductivity, 4),
        'oz_isi': sayi(m.specific_heat_capacity, 4), 'molar_isi': sayi(m.molar_heat_capacity, 3),
        'erime_isisi': sayi(m.fusion_heat, 4), 'buhar_isisi': sayi(m.evaporation_heat, 4),
        'ozdirenc': pm_birim(pg.get('Electrical resistivity')),
        'mohs': pm_birim(pg.get('Mineral hardness')),
        'hacim_mod': pm_birim(pg.get('Bulk modulus')), 'young': pm_birim(pg.get('Youngs modulus')),
        'ses_hizi': pm_birim(pg.get('Velocity of sound')),
        'molar_hacim': pm_birim(pg.get('Molar volume')),
        'polarize': sayi(m.dipole_polarizability, 4),
        'kabuk_bolluk': sayi(m.abundance_crust, 6), 'deniz_bolluk': sayi(m.abundance_sea, 8),
        'cas': m.cas, 'goldschmidt': m.goldschmidt_class, 'radyoaktif': bool(m.is_radioactive),
        'gorunus': p.get('appearance'), 'kesfeden': m.discoverers or p.get('discovered_by'),
        'kesif_yil': m.discovery_year, 'kesif_yer': m.discovery_location, 'adlandiran': p.get('named_by'),
        'ad_koken': m.name_origin,
        'aciklama': m.description, 'kullanim': m.uses, 'elde': m.sources,
        'ozet': p.get('summary'), 'wiki': p.get('source'),
        'renk': ('#' + p['cpk-hex']) if p.get('cpk-hex') else (m.cpk_color or None),
        'izotop': izo,
        'dft': {
            'mp_potcar': mp['POTCAR'].get(s), 'pbe54': pbe54.get(s), 'pbe64': pbe64.get(s),
            'hubbard_u': hub or None, 'magmom': base['MAGMOM'].get(s),
            'magmom_iyon': {k: v for k, v in base['MAGMOM'].items() if k.startswith(s) and k != s
                            and not k[len(s)].isalpha()} or None,
        },
    }
    cikti.append(temiz(kayit))

os.makedirs(os.path.dirname(CIKTI), exist_ok=True)
with open(CIKTI, 'w', encoding='utf-8') as f:
    f.write('/* Otomatik üretildi: tools/periyodik/veri-uret.py — elle düzenlemeyin. */\n')
    f.write('window.ELEMENTLER=')
    json.dump(cikti, f, ensure_ascii=False, separators=(',', ':'))
    f.write(';\n')
print(CIKTI, os.path.getsize(CIKTI), 'bayt,', len(cikti), 'element')
