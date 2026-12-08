"""Talep (giriş akışları) ve dönüş oranları.

Akışkan benzetmesinde bunlar "kaynak" (source) ve "kuyu" (sink) terimleridir:
    ∂ρ/∂t + ∂q/∂x = s(x,t) − e(x,t)
Kaynaklar: sınırlardan giren akım + kavşak rampalarından katılan araçlar.
Kuyular  : kavşaklardan ayrılan (çıkış rampası) araçlar.

Değerler tahminidir (İBB yoğunluk haritaları ve KGM yıllık ortalama günlük
trafik (YOGT) mertebeleri ile tutarlı olacak şekilde seçilmiştir:
D-100 Kartal–Pendik kesiti iki yön toplam ~200–250 bin araç/gün, TEM Kurtköy
kesiti ~200 bin araç/gün). Zirve saat akımları yön başına araç/saat'tir.

Yönler: "W" = İstanbul (Kartal) yönü, "E" = Gebze/İzmit yönü,
bağlantı yollarında "N" = TEM'e doğru, "S" = D-100/sahile doğru.
"""
from __future__ import annotations

import numpy as np


# Kalibrasyon katsayısı: aşağıdaki zirve değerleri bu katsayıyla çarpılır.
# 1.2 değeri, bilinen günlük sıkışıklık örüntüsünü (sabah İstanbul yönü
# Gebze–Tuzla ve TEM Şekerpınar–Kurtköy; akşam Kartal–Tuzla D-100 ve
# TEM Kurtköy–Gebze) yeniden üretecek şekilde seçildi.
CALIBRATION = 1.2


def _g(t, mu, sig):
    return np.exp(-0.5 * ((t - mu) / sig) ** 2)


def profile_W(t):
    """İstanbul yönü (sabah zirvesi baskın). t saat cinsinden (0–24)."""
    base = 0.18 + 0.42 * _sigmoid(t, 6.0, 0.5) - 0.25 * _sigmoid(t, 21.5, 0.7)
    return np.clip(base + 0.60 * _g(t, 8.0, 0.85) + 0.20 * _g(t, 18.3, 1.1), 0.08, None)


def profile_E(t):
    """Gebze yönü (akşam zirvesi baskın; sabah OSB/sanayi yönüne ters akım)."""
    base = 0.18 + 0.42 * _sigmoid(t, 6.0, 0.5) - 0.25 * _sigmoid(t, 21.5, 0.7)
    return np.clip(base + 0.30 * _g(t, 7.8, 0.8) + 0.60 * _g(t, 18.2, 1.0), 0.08, None)


def _sigmoid(t, t0, s):
    return 1.0 / (1.0 + np.exp(-(t - t0) / s))


def profile(direction):
    return profile_W if direction == "W" else profile_E


# ---------------------------------------------------------------------------
# Sınır kaynakları (ağa dışarıdan giren akım), zirve [araç/saat]
# profil değeri 1.0 ≈ zirve; normalize için profilin maksimumuna bölünür.
# ---------------------------------------------------------------------------
BOUNDARY_IN = {
    ("D_CEVIZLI", "D100", "E"): 5600,     # Maltepe'den gelen D-100 akımı
    ("T_SAMANDIRA", "TEM", "E"): 5100,    # Ümraniye/Ataşehir'den TEM
    ("S_KARTAL", "SAHIL", "E"): 800,
    ("D_GEBZE_DOGU", "D100", "W"): 3100,  # İzmit/Dilovası/Osmangazi'den
    ("T_GEBZE", "TEM", "W"): 5000,
}

# Kavşak giriş rampaları (on-ramp), zirve [araç/saat]: {(düğüm, yol): (W, E)}
ONRAMP = {
    ("D_KARTAL", "D100"): (900, 1000),
    ("D_PENDIK", "D100"): (1000, 900),
    ("D_KAYNARCA", "D100"): (1000, 700),
    ("D_ICMELER", "D100"): (900, 600),
    ("D_SIFA", "D100"): (700, 500),
    ("D_CAYIROVA", "D100"): (900, 500),
    ("D_FATIH", "D100"): (1000, 600),
    ("D_GEBZE", "D100"): (1100, 700),
    ("T_KURTKOY", "TEM"): (1400, 1500),   # Sabiha Gökçen + Kurtköy + KMO
    ("T_ORHANLI", "TEM"): (700, 500),
    ("T_SEKERPINAR", "TEM"): (700, 600),
    ("S_PENDIK", "SAHIL"): (500, 450),
    ("S_GUZELYALI", "SAHIL"): (300, 250),
}

# Kavşaktan çıkan pay (o yoldan o yönde gelen akımın yüzde kaçı şehre iner)
EXIT_SHARE = {
    ("D_KARTAL", "D100"): (0.10, 0.12),
    ("D_PENDIK", "D100"): (0.12, 0.13),
    ("D_KAYNARCA", "D100"): (0.11, 0.12),
    ("D_ICMELER", "D100"): (0.11, 0.14),
    ("D_SIFA", "D100"): (0.08, 0.12),
    ("D_CAYIROVA", "D100"): (0.08, 0.13),
    ("D_FATIH", "D100"): (0.07, 0.15),
    ("D_GEBZE", "D100"): (0.08, 0.20),
    ("T_KURTKOY", "TEM"): (0.17, 0.20),
    ("T_ORHANLI", "TEM"): (0.08, 0.10),
    ("T_SEKERPINAR", "TEM"): (0.06, 0.10),
    ("S_PENDIK", "SAHIL"): (0.25, 0.30),
    ("S_GUZELYALI", "SAHIL"): (0.25, 0.25),
}
DEFAULT_EXIT_MAIN = 0.10
DEFAULT_EXIT_CONNECTOR = 0.12
END_EXIT = 0.6     # bir yolun bittiği iç düğümde (ör. sahil Tuzla'da) şehre inen pay

# Çıkış rampası kapasitesi [araç/saat] — aşılırsa kuyruk ana yola taşar
OFFRAMP_CAP = 2200.0
OFFRAMP_CAP_SPECIAL = {"T_KURTKOY": 3600.0, "D_PENDIK": 2600.0}

# Ana yoldan bağlantı yoluna geçiş ağırlığı (düz devam = 1.0'a göre göreli)
TRANSFER = {
    ("D_KARTAL", "K_YAKACIK"): 0.05,
    ("D_KARTAL", "K_SKARTAL"): 0.04,
    ("D_PENDIK", "K_KURTKOY"): 0.07,
    ("D_PENDIK", "K_SPENDIK"): 0.04,
    ("D_ICMELER", "K_ORHANLI"): 0.06,
    ("D_SIFA", "K_STUZLA"): 0.04,
    ("D_CAYIROVA", "K_SEKERPINAR"): 0.05,
    ("D_GEBZE_DOGU", "K_GEBZE"): 0.30,
    ("T_SAMANDIRA", "K_YAKACIK"): 0.04,
    ("T_KURTKOY", "K_KURTKOY"): 0.08,
    ("T_ORHANLI", "K_ORHANLI"): 0.06,
    ("T_SEKERPINAR", "K_SEKERPINAR"): 0.05,
    ("T_GEBZE", "K_GEBZE"): 0.20,
    ("S_KARTAL", "K_SKARTAL"): 0.15,
    ("S_PENDIK", "K_SPENDIK"): 0.12,
    ("S_TUZLA", "K_STUZLA"): 1.0,
}
DEFAULT_TRANSFER = 0.0

# Rota yönlendirmesi (D-100 ↔ TEM) için seçenekli kavşak çiftleri:
# (D-100 düğümü, bağlantı yolu, TEM düğümü)
ROUTE_PAIRS = [
    ("D_KARTAL", "K_YAKACIK", "T_SAMANDIRA"),
    ("D_PENDIK", "K_KURTKOY", "T_KURTKOY"),
    ("D_ICMELER", "K_ORHANLI", "T_ORHANLI"),
    ("D_CAYIROVA", "K_SEKERPINAR", "T_SEKERPINAR"),
    ("D_GEBZE_DOGU", "K_GEBZE", "T_GEBZE"),
]
