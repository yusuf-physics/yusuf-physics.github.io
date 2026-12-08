"""Kartal–Gebze koridorunun yol ağı tanımı.

Koridor, İstanbul Anadolu yakasının doğu ucunda, Marmara kıyısı boyunca uzanan
üç paralel ana eksenden ve bunları birbirine bağlayan tali (bağlantı) yollardan oluşur:

  * D-100 (E-5)            : Cevizli/Kartal → Pendik → Tuzla → Çayırova → Gebze
  * TEM (O-4, Anadolu Oto.) : Samandıra → Kurtköy → Orhanlı/Akfırat → Şekerpınar → Gebze
  * Sahil yolu / Ankara Cd.: Kartal meydan → Pendik merkez → Güzelyalı → Tuzla merkez
  * Bağlantı (tali) yollar : Yakacık–Samandıra, Pendik–Kurtköy (Sabiha Gökçen yolu),
                              Tuzla OSB/Aydınlı–Orhanlı, Çayırova–Şekerpınar,
                              Gebze D-100–TEM bağlantısı, sahil–D-100 bağlantıları

Koordinatlar OpenStreetMap haritasından okunmuş YAKLAŞIK değerlerdir (±300 m).
`trafik.osm` modülü Overpass API'ye ulaşabildiğinde gerçek yol geometrisini,
uzunlukları, şerit (lanes) ve hız (maxspeed) etiketlerini indirip buradaki
varsayılanların üzerine yazar.

Şerit sayıları, serbest akış hızları ve kapasiteler TAHMİNİDİR; İBB Açık Veri
Portalı'ndaki saatlik trafik yoğunluğu verisi veya KGM sayımlarıyla kalibre
edilmelidir. Her değerin yanında gerekçesi yazılıdır.
"""
from __future__ import annotations

from dataclasses import dataclass, field
import math

# ---------------------------------------------------------------------------
# Genel temel diyagram (fundamental diagram) varsayılanları
# ---------------------------------------------------------------------------
RHO_JAM_LANE = 140.0   # araç/km/şerit — tıkanıklık (jam) yoğunluğu; ağır taşıt payı
                        # yüksek olduğundan 7 m ortalama araç aralığına karşılık gelir.
CAPACITY_DROP = 0.08    # kuyruktan boşalma kapasitesi, serbest kapasiteden %8 düşük
                        # (literatürde %5–%20, ör. Cassidy & Bertini 1999; Srivastava 2013)
CURVATURE = 1.07        # düz çizgi mesafesinden yol uzunluğuna geçiş katsayısı


@dataclass
class Node:
    key: str
    name: str
    lat: float
    lon: float
    # Boğum (örgülenme/kavşak) kapasite katsayısı: düğümden hemen sonraki
    # ~500 m'de şerit değiştirme ve katılımlar nedeniyle etkin kapasite düşer.
    weave: float = 1.0


@dataclass
class RoadClass:
    lanes: int
    vf: float          # serbest akış hızı [km/h]
    q_lane: float      # şerit başına kapasite [araç/h/şerit]
    rho_jam_lane: float = RHO_JAM_LANE


@dataclass
class Road:
    key: str
    name: str
    kind: str                 # "otoyol" | "ekspres" | "kentici" | "baglanti"
    nodes: list[str]
    seg: list[RoadClass]      # her ardışık düğüm çifti için bir kesit
    main: bool = True         # ana eksen mi (on-ramp/off-ramp talepleri tanımlanır)
    lengths_km: list[float] | None = None   # OSM'den gelirse doldurulur
    geometry: list[list[tuple[float, float]]] | None = None  # OSM çizgileri (lat, lon)
    notes: str = ""


def haversine_km(a: Node, b: Node) -> float:
    R = 6371.0
    p1, p2 = math.radians(a.lat), math.radians(b.lat)
    dp = p2 - p1
    dl = math.radians(b.lon - a.lon)
    h = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * R * math.asin(math.sqrt(h))


# ---------------------------------------------------------------------------
# Düğümler (kavşaklar). Batıdan (Kartal) doğuya (Gebze) sıralı.
# ---------------------------------------------------------------------------
NODES: dict[str, Node] = {n.key: n for n in [
    # --- D-100 (E-5) ---
    Node("D_CEVIZLI",  "Cevizli (D-100 batı sınırı, Maltepe yönü)", 40.9125, 29.1600),
    Node("D_KARTAL",   "Kartal / Yakacık kavşağı (D-100)",          40.9075, 29.1910, weave=0.94),
    Node("D_PENDIK",   "Pendik – Kurtköy kavşağı (D-100)",          40.8915, 29.2500, weave=0.93),
    Node("D_KAYNARCA", "Kaynarca (D-100)",                          40.8775, 29.2760, weave=0.95),
    Node("D_ICMELER",  "Tuzla İçmeler / Aydınlı kavşağı (D-100)",   40.8510, 29.3100, weave=0.93),
    Node("D_SIFA",     "Tuzla Şifa / Tersaneler kavşağı (D-100)",   40.8400, 29.3360, weave=0.95),
    Node("D_CAYIROVA", "Çayırova kavşağı (D-100)",                  40.8225, 29.3760, weave=0.94),
    Node("D_FATIH",    "Gebze Fatih / Darıca kavşağı (D-100)",      40.8125, 29.4050, weave=0.95),
    Node("D_GEBZE",    "Gebze merkez (D-100)",                      40.8010, 29.4330, weave=0.95),
    Node("D_GEBZE_DOGU", "Gebze doğu – TEM/Osmangazi bağlantısı (D-100 doğu sınırı)", 40.7905, 29.4710),
    # --- TEM (O-4) ---
    Node("T_SAMANDIRA", "Samandıra kavşağı (TEM batı sınırı)",      40.9720, 29.2290, weave=0.95),
    Node("T_KURTKOY",  "Kurtköy / Sabiha Gökçen / KMO kavşağı (TEM)", 40.9290, 29.3020, weave=0.92),
    Node("T_ORHANLI",  "Orhanlı / Akfırat kavşağı (TEM)",           40.8890, 29.3600, weave=0.96),
    Node("T_SEKERPINAR", "Şekerpınar (eski gişeler) kavşağı (TEM)", 40.8600, 29.4030, weave=0.90),
    Node("T_GEBZE",    "Gebze kavşağı (TEM doğu sınırı)",           40.8320, 29.4560),
    # --- Sahil yolu / Ankara Caddesi ---
    Node("S_KARTAL",   "Kartal meydan (sahil)",                     40.8885, 29.1880),
    Node("S_PENDIK",   "Pendik merkez (sahil)",                     40.8765, 29.2330),
    Node("S_GUZELYALI", "Güzelyalı (sahil)",                        40.8455, 29.2900),
    Node("S_TUZLA",    "Tuzla merkez (sahil)",                      40.8160, 29.3010),
]}

# Yol sınıfları -------------------------------------------------------------
D100_4 = RoadClass(lanes=4, vf=85.0, q_lane=1800.0)   # kent içi ekspres, %15–20 ağır taşıt
D100_5 = RoadClass(lanes=5, vf=85.0, q_lane=1800.0)
D100_3 = RoadClass(lanes=3, vf=85.0, q_lane=1800.0)
TEM_4 = RoadClass(lanes=4, vf=110.0, q_lane=1900.0)   # otoyol, %25–30 ağır taşıt
TEM_3 = RoadClass(lanes=3, vf=110.0, q_lane=1900.0)
SAHIL = RoadClass(lanes=2, vf=50.0, q_lane=850.0)     # sinyalize arter: ~1700 × g/C(0.5)
BAG_3 = RoadClass(lanes=3, vf=70.0, q_lane=1700.0)    # bağlantı yolu (çok şeritli)
BAG_2 = RoadClass(lanes=2, vf=60.0, q_lane=1500.0)    # bağlantı yolu (kentsel)

ROADS: list[Road] = [
    Road("D100", "D-100 (E-5)", "ekspres",
         ["D_CEVIZLI", "D_KARTAL", "D_PENDIK", "D_KAYNARCA", "D_ICMELER", "D_SIFA",
          "D_CAYIROVA", "D_FATIH", "D_GEBZE", "D_GEBZE_DOGU"],
         [D100_5, D100_4, D100_4, D100_4, D100_3, D100_3, D100_3, D100_3, D100_3],
         notes="Kartal–Kaynarca arası 4(+1) şerit, Tuzla'dan sonra 3 şerit + emniyet şeridi."),
    Road("TEM", "TEM (O-4 Anadolu Otoyolu)", "otoyol",
         ["T_SAMANDIRA", "T_KURTKOY", "T_ORHANLI", "T_SEKERPINAR", "T_GEBZE"],
         [TEM_4, TEM_3, TEM_3, TEM_4],
         notes="Kurtköy–Şekerpınar arası 3 şerit (+ emniyet şeridi). Kurtköy'de Sabiha Gökçen ve Kuzey Marmara Otoyolu (O-7) bağlantıları."),
    Road("SAHIL", "Sahil yolu / Ankara Caddesi", "kentici",
         ["S_KARTAL", "S_PENDIK", "S_GUZELYALI", "S_TUZLA"],
         [SAHIL, SAHIL, SAHIL],
         notes="Sinyalize kent içi arter; Marmaray hattına paralel."),
    # --- Tali / bağlantı yolları (kuzey–güney) ---
    Road("K_YAKACIK", "Yakacık – Samandıra yolu", "baglanti",
         ["D_KARTAL", "T_SAMANDIRA"], [BAG_2], main=False),
    Road("K_KURTKOY", "Pendik – Kurtköy (Sabiha Gökçen) bağlantısı", "baglanti",
         ["D_PENDIK", "T_KURTKOY"], [BAG_3], main=False),
    Road("K_ORHANLI", "Tuzla OSB / Aydınlı – Orhanlı yolu", "baglanti",
         ["D_ICMELER", "T_ORHANLI"], [BAG_2], main=False),
    Road("K_SEKERPINAR", "Çayırova – Şekerpınar bağlantısı", "baglanti",
         ["D_CAYIROVA", "T_SEKERPINAR"], [BAG_2], main=False),
    Road("K_GEBZE", "Gebze D-100 – TEM bağlantısı", "baglanti",
         ["D_GEBZE_DOGU", "T_GEBZE"], [BAG_3], main=False),
    Road("K_SKARTAL", "Kartal meydan – D-100 bağlantısı", "baglanti",
         ["S_KARTAL", "D_KARTAL"], [BAG_2], main=False),
    Road("K_SPENDIK", "Pendik merkez – D-100 bağlantısı", "baglanti",
         ["S_PENDIK", "D_PENDIK"], [BAG_2], main=False),
    Road("K_STUZLA", "Tuzla merkez – D-100 bağlantısı", "baglanti",
         ["S_TUZLA", "D_SIFA"], [BAG_2], main=False),
]

ROADS_BY_KEY = {r.key: r for r in ROADS}

# ---------------------------------------------------------------------------
# Sınırlar: ağın dışına (İstanbul içi / İzmit) açılan uçlar.
# capacity_factor < 1 : aşağı akım (downstream) dışsal tıkanıklığı temsil eder
# (ör. sabah D-100 batı yönünde Maltepe–Kozyatağı kuyruğunun Cevizli'ye kadar
# geri taşması). Akışkanlar mekaniğindeki "çıkış sınır koşulu"dur.
# ---------------------------------------------------------------------------
BOUNDARY_OUT = {
    # (düğüm, yol): {saat aralığı: kapasite katsayısı}
    ("D_CEVIZLI", "D100"): [((7.0, 9.5), 0.80), ((17.5, 20.0), 0.97)],
    ("T_SAMANDIRA", "TEM"): [((7.0, 9.5), 0.93)],
    ("S_KARTAL", "SAHIL"): [],
    ("D_GEBZE_DOGU", "D100"): [((17.0, 19.5), 0.95)],
    ("T_GEBZE", "TEM"): [],
}


def road_lengths(road: Road) -> list[float]:
    if road.lengths_km:
        return road.lengths_km
    out = []
    for a, b in zip(road.nodes[:-1], road.nodes[1:]):
        out.append(CURVATURE * haversine_km(NODES[a], NODES[b]))
    return out


def summary_table() -> str:
    lines = ["Yol                                         Kesit                                 L[km]  Şerit  vf   Kapasite[a/h]"]
    for r in ROADS:
        for (a, b), L, c in zip(zip(r.nodes[:-1], r.nodes[1:]), road_lengths(r), r.seg):
            lines.append(f"{r.name[:42]:42s}  {a:>12s}→{b:<12s}  {L:6.2f}  {c.lanes:5d}  {c.vf:4.0f}  {c.lanes*c.q_lane:8.0f}")
    return "\n".join(lines)


if __name__ == "__main__":
    print(summary_table())
