"""
Veri modeli: Parametre, Kanal, Ölçüm ve Cihaz tanımları.

Bütün cihazlar bu dört sınıfla tanımlanır. GUI, ölçüm motoru ve kayıt
sistemi yalnızca bu sınıfları tanır; yani yeni bir cihaz eklemek için
sadece `instruments/` klasörüne bir Instrument nesnesi eklemek yeterlidir.

Akış:
    Instrument  ──(birden çok)──>  Measurement
    Measurement ──> params (P listesi)  : kullanıcının girdiği değerler
                ──> sweep(params)       : taranacak x değerleri (numpy dizisi)
                ──> model(x, p, ctx)    : her x noktası için okunan kanallar (simülasyon)
                ──> analyze(data, p)    : ölçüm bitince otomatik analiz (fit vb.)
"""
from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any, Callable, Optional

import numpy as np


# --------------------------------------------------------------------------
# Kategoriler: açılışta "Ne yapmak istiyorsunuz?" sorusunun seçenekleri
# --------------------------------------------------------------------------
CATEGORIES: dict[str, dict] = {
    "olcum": {
        "title": "Ölçüm",
        "icon": "📈",
        "desc": "Elektriksel transport, magnetometri, manyeto-optik, mikrodalga, "
                "spin dinamiği, düşük sıcaklık ölçümleri.",
    },
    "kriyo": {
        "title": "Kriyojenik Sistemler",
        "icon": "❄️",
        "desc": "Dilution refrigerator, attoDRY, PPMS/MPMS soğutma, mıknatıs ve "
                "sıcaklık kontrolü.",
    },
    "optik": {
        "title": "Optik & Lazer",
        "icon": "🔦",
        "desc": "Lazer kontrolcüleri, Raman, fotolüminesans, Brillouin, "
                "manyeto-optik görüntüleme.",
    },
    "karakterizasyon": {
        "title": "Yapısal & Kimyasal Karakterizasyon",
        "icon": "🔬",
        "desc": "XRD/XRR, XPS, SEM/EDX, AFM/MFM, Raman ile yapı, kimya ve "
                "morfoloji analizi.",
    },
    "metroloji": {
        "title": "Kalınlık & Yüzey Metrolojisi",
        "icon": "📏",
        "desc": "Elipsometre, optik profilometre, stilus profilometre (Dektak), "
                "4-nokta prob, AFM.",
    },
    "buyutme": {
        "title": "İnce Film Büyütme / Biriktirme",
        "icon": "🧪",
        "desc": "Sputter, MBE, PLD, e-beam ve termal buharlaştırma, ALD, PECVD.",
    },
    "litografi": {
        "title": "Litografi",
        "icon": "🖨️",
        "desc": "Spin kaplama, maske hizalayıcı, Heidelberg lazer yazıcı, "
                "elektron demeti litografisi (EBL), NanoFrazor.",
    },
    "destek": {
        "title": "Vakum, Temiz Oda & Destek",
        "icon": "🧰",
        "desc": "RGA, He sızıntı dedektörü, glovebox, partikül sayacı, kritik nokta kurutucu.",
    },
    "fabrikasyon": {
        "title": "Aşındırma, Proses & Paketleme",
        "icon": "🛠️",
        "desc": "RIE/ICP, iyon demeti aşındırma, tavlama (RTA), wire bonder, "
                "dicing.",
    },
}


# --------------------------------------------------------------------------
# Parametre
# --------------------------------------------------------------------------
@dataclass
class P:
    """Bir ölçüm/proses parametresi.

    kind otomatik belirlenir: float, int, bool, str veya choices verilmişse 'choice'.
    group: parametre formunda başlık altında gruplamak için.
    """
    key: str
    label: str
    default: Any
    unit: str = ""
    choices: Optional[list] = None
    min: Optional[float] = None
    max: Optional[float] = None
    tip: str = ""
    group: str = "Ölçüm"
    decimals: int = 4

    @property
    def kind(self) -> str:
        if self.choices:
            return "choice"
        if isinstance(self.default, bool):
            return "bool"
        if isinstance(self.default, int):
            return "int"
        if isinstance(self.default, float):
            return "float"
        return "str"

    def validate(self, value):
        """Değeri tipine çevirir ve sınırları kontrol eder. Hata varsa ValueError."""
        k = self.kind
        if k == "float":
            value = float(value)
        elif k == "int":
            value = int(value)
        elif k == "bool":
            value = bool(value)
        elif k == "choice":
            if value not in self.choices:
                raise ValueError(f"{self.label}: '{value}' geçerli bir seçenek değil")
            return value
        else:
            return str(value)
        if self.min is not None and value < self.min:
            raise ValueError(f"{self.label}: {value} < alt sınır {self.min} {self.unit}")
        if self.max is not None and value > self.max:
            raise ValueError(f"{self.label}: {value} > üst sınır {self.max} {self.unit}")
        return value


@dataclass
class Ch:
    """Ölçülen (veya taranan) bir veri kanalı."""
    key: str
    label: str
    unit: str = ""

    @property
    def title(self) -> str:
        return f"{self.label} ({self.unit})" if self.unit else self.label


# --------------------------------------------------------------------------
# Ölçüm / proses
# --------------------------------------------------------------------------
@dataclass
class Measurement:
    key: str
    name: str
    description: str
    params: list[P]
    x: Ch
    channels: list[Ch]
    sweep: Callable[[dict], np.ndarray]
    model: Callable[[float, dict, dict], dict]
    setup: Optional[Callable[[dict, dict], None]] = None
    analyze: Optional[Callable[[dict, dict], str]] = None
    plot_y: Optional[list[str]] = None          # varsayılan çizilecek y kanalları
    kind: str = "ölçüm"                          # "ölçüm" | "proses" | "test"
    point_delay: float = 0.004                   # simülasyonda nokta başı bekleme (s)
    notes: str = ""                              # ölçüme özel ipuçları (markdown)
    logy: bool = False                           # varsayılan logaritmik y ekseni (XRR, XRD…)
    y: Optional[Ch] = None                       # 2B harita: ikinci (yavaş) tarama ekseni
    sweep_y: Optional[Callable[[dict], np.ndarray]] = None

    @property
    def is_map(self) -> bool:
        return self.y is not None and self.sweep_y is not None

    def defaults(self) -> dict:
        return {p.key: p.default for p in self.params}

    def param(self, key: str) -> Optional[P]:
        for p in self.params:
            if p.key == key:
                return p
        return None

    def all_channels(self) -> list[Ch]:
        return [self.x] + ([self.y] if self.y is not None else []) + list(self.channels)

    def npoints(self, p: dict) -> int:
        n = len(self.sweep(p))
        return n * len(self.sweep_y(p)) if self.is_map else n


# --------------------------------------------------------------------------
# Cihaz
# --------------------------------------------------------------------------
@dataclass
class Instrument:
    key: str
    name: str
    categories: list[str]
    summary: str
    models: str = ""                    # örnek ticari modeller
    icon: str = "🔧"
    physics: str = ""                   # markdown: çalışma ilkesi ve fizik
    components: list[tuple[str, str]] = field(default_factory=list)
    manual: str = ""                    # markdown: adım adım kullanım
    troubleshooting: list[tuple[str, str, str]] = field(default_factory=list)  # (belirti, olası neden, çözüm)
    limits: list[str] = field(default_factory=list)
    safety: list[str] = field(default_factory=list)
    maintenance: list[str] = field(default_factory=list)
    references: list[str] = field(default_factory=list)
    measurements: list[Measurement] = field(default_factory=list)
    status_keys: list[tuple[str, str]] = field(default_factory=list)  # cihaz durum paneli (anahtar, etiket)
    driver: str = "simulated"           # ileride gerçek sürücü sınıfının adı

    def measurement(self, key: str) -> Measurement:
        for m in self.measurements:
            if m.key == key:
                return m
        raise KeyError(key)

    # ---- markdown çıktıları (GUI sekmeleri bunları gösterir) -------------
    def md_components(self) -> str:
        if not self.components:
            return "_Bileşen bilgisi henüz eklenmedi._"
        lines = [f"# {self.name} — Bileşenler ve Görevleri\n",
                 "| Bileşen | Ne işe yarar / nasıl çalışır |", "|---|---|"]
        for name, desc in self.components:
            lines.append(f"| **{name}** | {desc.replace('|', '/')} |")
        return "\n".join(lines)

    def md_troubleshooting(self) -> str:
        if not self.troubleshooting:
            return "_Sorun giderme bilgisi henüz eklenmedi._"
        out = [f"# {self.name} — Sorun Giderme\n"]
        for i, (sym, cause, fix) in enumerate(self.troubleshooting, 1):
            out.append(f"### {i}. {sym}\n**Olası neden:** {cause}\n\n**Çözüm:** {fix}\n")
        return "\n".join(out)

    def md_limits(self) -> str:
        out = [f"# {self.name} — Sınırlar, Güvenlik ve Bakım\n"]
        if self.limits:
            out.append("## Önemli çalışma sınırları\n")
            out += [f"- {x}" for x in self.limits]
        if self.safety:
            out.append("\n## Güvenlik — yapılması / yapılmaması gerekenler\n")
            out += [f"- ⚠️ {x}" for x in self.safety]
        if self.maintenance:
            out.append("\n## Periyodik bakım ve kontroller\n")
            out += [f"- {x}" for x in self.maintenance]
        return "\n".join(out)

    def md_overview(self) -> str:
        meas = "\n".join(f"- **{m.name}** ({m.kind}) — {m.description}" for m in self.measurements)
        refs = "\n".join(f"- {r}" for r in self.references) or "-"
        return (f"# {self.icon} {self.name}\n\n{self.summary}\n\n"
                f"**Örnek modeller:** {self.models or '-'}\n\n"
                f"## Bu arayüzdeki ölçümler / prosesler\n{meas}\n\n## Kaynaklar\n{refs}\n")

    def full_text(self) -> str:
        """Bilgi bankasında arama için tüm metin."""
        parts = [self.name, self.summary, self.models, self.physics, self.manual,
                 self.md_components(), self.md_troubleshooting(), self.md_limits()]
        parts += [m.name + " " + m.description + " " + m.notes for m in self.measurements]
        return "\n".join(parts)
