"""
Sürücü (driver) katmanı — donanım ile ölçüm motoru arasındaki arayüz.

Ölçüm motoru bir cihazla sadece şu dört çağrı üzerinden konuşur:

    driver.configure(measurement, params)   # ölçüm başında: parametreleri cihaza yükle
    driver.set_x(value)                     # tarama değişkenini ayarla (alan, sıcaklık, açı...)
    driver.read() -> dict                   # tüm kanalları oku {kanal_anahtarı: değer}
    driver.shutdown()                       # ölçüm sonu: güvenli duruma getir (alanı sıfırla vb.)

Şu an her cihaz `SimulatedDriver` ile çalışır: okunan değerler,
`Measurement.model` içindeki fizik modelinden üretilir.

Gerçek cihaza bağlanırken yapılacak tek şey, aynı dört metodu
PyVISA/seri port/SDK çağrılarıyla dolduran bir sınıf yazmak ve
`DRIVERS` sözlüğüne eklemektir (örnekler: labsuite/drivers/).
GUI ve ölçüm motoru hiç değişmez.
"""
from __future__ import annotations

import numpy as np

from .model import Measurement


class Driver:
    """Tüm sürücülerin temel sınıfı."""
    name = "base"
    simulated = False

    def connect(self) -> None:          # bağlantıyı aç (VISA kaynağı, COM port...)
        pass

    def configure(self, measurement: Measurement, params: dict) -> None:
        raise NotImplementedError

    def set_x(self, value: float) -> None:
        raise NotImplementedError

    def set_y(self, value: float) -> None:      # 2B haritalarda yavaş eksen (satır)
        pass

    def read(self) -> dict:
        raise NotImplementedError

    def shutdown(self) -> None:
        pass

    def status(self) -> dict:           # cihaz durum paneli için
        return {}


class SimulatedDriver(Driver):
    """Fizik modelleriyle gerçekçi veri üreten sanal cihaz."""
    name = "simulated"
    simulated = True

    def __init__(self, seed: int | None = None):
        self.rng = np.random.default_rng(seed)
        self.m: Measurement | None = None
        self.p: dict = {}
        self.ctx: dict = {}
        self._x = 0.0

    def configure(self, measurement, params):
        self.m, self.p = measurement, dict(params)
        self.ctx = {"rng": self.rng, "i": 0, "x_prev": None, "dir": 1, "state": {}}
        if measurement.setup:
            measurement.setup(self.p, self.ctx)

    def set_x(self, value):
        prev = self.ctx["x_prev"]
        if prev is not None and value != prev:
            self.ctx["dir"] = 1 if value > prev else -1
        self._x = float(value)

    def set_y(self, value):
        self.ctx["y"] = float(value)
        self.ctx["row"] = self.ctx.get("row", -1) + 1
        self.ctx["x_prev"] = None

    def read(self):
        out = self.m.model(self._x, self.p, self.ctx)
        self.ctx["x_prev"] = self._x
        self.ctx["i"] += 1
        return {k: float(v) for k, v in out.items()}

    def status(self):
        return {self.m.x.key: self._x} if self.m else {}


# Gerçek sürücüler buraya kaydedilir: {"cihaz_anahtarı": SürücüSınıfı}
DRIVERS: dict[str, type[Driver]] = {}


def make_driver(instrument_key: str, simulate: bool = True) -> Driver:
    if not simulate and instrument_key in DRIVERS:
        return DRIVERS[instrument_key]()
    return SimulatedDriver()
