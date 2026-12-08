"""Trafiğin "hal denklemi": temel diyagram q = Q(ρ) ve akışkan büyüklükleri.

LWR (Lighthill–Whitham 1955, Richards 1956) modeli, trafiği tek boyutlu,
sıkıştırılabilir bir akışkan gibi ele alır:

    ∂ρ/∂t + ∂(ρ v)/∂x = 0        (kütle = araç korunumu; süreklilik denklemi)
    v = V(ρ)                       (momentum denklemi yerine denge hız bağıntısı)

Burada akışkanlar mekaniğindeki karşılıklar:
    ρ  [araç/km]   ↔ kütle yoğunluğu
    q = ρv [araç/h] ↔ kütle akısı
    c(ρ) = dQ/dρ   ↔ ses (karakteristik/bilgi) hızı
    şok            ↔ kuyruğun sonu (yoğunluğun süreksiz arttığı yer)
    seyrelme fanı  ↔ kuyruğun başı (araçların açılıp hızlandığı yer)

Üçgen (Daganzo–Newell) temel diyagramı kullanıyoruz:
    Q(ρ) = min(v_f ρ,  w (ρ_j − ρ))
Serbest dalda c = +v_f (bilgi araçlarla ileri gider), sıkışık dalda c = −w
(bilgi geriye, trafik akışına TERS yönde yayılır: "şok dalgası geri yürür").
"""
from __future__ import annotations

from dataclasses import dataclass

import numpy as np


@dataclass(frozen=True)
class Triangular:
    vf: float        # serbest akış hızı [km/h]
    Q: float         # kapasite [araç/h] (tüm şeritler)
    rho_j: float     # tıkanıklık yoğunluğu [araç/km] (tüm şeritler)

    @property
    def rho_c(self) -> float:
        """Kritik yoğunluk: akımın maksimum olduğu yoğunluk."""
        return self.Q / self.vf

    @property
    def w(self) -> float:
        """Geri yayılan dalga hızı (pozitif sayı, yönü geriye) [km/h]."""
        return self.Q / (self.rho_j - self.rho_c)

    def flow(self, rho):
        rho = np.asarray(rho, dtype=float)
        return np.minimum(self.vf * rho, self.w * (self.rho_j - rho)).clip(0)

    def speed(self, rho):
        rho = np.asarray(rho, dtype=float)
        with np.errstate(divide="ignore", invalid="ignore"):
            v = np.where(rho > 1e-9, self.flow(rho) / np.maximum(rho, 1e-9), self.vf)
        return v

    def char_speed(self, rho):
        """c(ρ) = dQ/dρ: bilgi (küçük bozulma) yayılma hızı."""
        return np.where(np.asarray(rho) < self.rho_c, self.vf, -self.w)

    def mach(self, rho):
        """Trafik 'Mach sayısı' benzeri: v / |v − c|.

        Akışkanda Mach = u/a; ses dalgaları akışa göre ±a hızla gider. Trafikte
        bozulmanın araca GÖRE hızı v − c ≥ 0'dır (sürücüler yalnız öne bakar,
        bilgi hiçbir zaman araçtan hızlı ileri gitmez: anizotropi). Bu oran
        serbest akışta ∞'a, kritik yoğunlukta 1 mertebesine iner.
        """
        rho = np.asarray(rho, dtype=float)
        v = self.speed(rho)
        rel = v - self.char_speed(rho)
        with np.errstate(divide="ignore", invalid="ignore"):
            return np.where(rel > 1e-9, v / rel, np.inf)


def rankine_hugoniot(rho_u, q_u, rho_d, q_d):
    """Şok hızı s = [q]/[ρ] = (q_d − q_u)/(ρ_d − ρ_u)  [km/h].

    Negatif değer: şok (kuyruk sonu) akış yönüne ters, yani geriye doğru büyür.
    """
    d_rho = rho_d - rho_u
    if abs(d_rho) < 1e-9:
        return float("nan")
    return (q_d - q_u) / d_rho


def greenshields(vf, rho_j):
    """Karşılaştırma için parabolik (Greenshields 1935) diyagram."""
    def q(rho):
        rho = np.asarray(rho, dtype=float)
        return vf * rho * (1 - rho / rho_j)
    return q
