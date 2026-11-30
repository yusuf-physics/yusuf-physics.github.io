"""Elektromıknatıs + gaussmetre + lock-in ile R(B) / MOKE döngüsü sürücüsü (şablon — test edilmedi).

Donanım: Kepco BOP (mıknatıs akımı), Lake Shore 425 (alan), SR830/SR860 (lock-in; AC akım veya MOKE PEM sinyali).
Alan, akımdan hesaplanmaz; her noktada gaussmetreden OKUNUR (kutup remanansı ve histerezis nedeniyle).

Etkinleştirmek için:
    from labsuite.core.driver import DRIVERS
    from labsuite.drivers.magnet_hw import MagnetLockinDriver
    DRIVERS["transport"] = MagnetLockinDriver     # rh ölçümü (B taraması)
    DRIVERS["moke"] = MagnetLockinDriver          # loop ölçümü (H taraması)
"""
from __future__ import annotations

import time

from ..core.driver import Driver
from .instruments_hw import KepcoBOP, LakeShore425, SR830

ADDR = {"bop": "GPIB0::6::INSTR", "425": "ASRL3::INSTR", "lockin": "GPIB0::8::INSTR"}
CAL = {"A_per_T": 40.0, "A_per_Oe": 0.004, "max_A": 20.0, "ramp_A_s": 2.0}   # kendi mıknatısınıza göre kalibre edin!


class MagnetLockinDriver(Driver):
    name = "magnet-lockin-hw"

    def connect(self):
        self.bop = KepcoBOP(ADDR["bop"])
        self.gm = LakeShore425(ADDR["425"])
        self.li = SR830(ADDR["lockin"])
        self.I = 0.0

    def configure(self, measurement, params):
        self.m, self.p = measurement, params
        self.unit = measurement.x.unit                  # "T" veya "Oe"
        self.k = CAL["A_per_T"] if self.unit == "T" else CAL["A_per_Oe"]
        tc = self.li.set_tc(params.get("tc", 30.0) / 1000 if "tc" in params else 0.1)
        self.settle = 5 * tc
        if "I" in params:                                # transport: lock-in sinüs çıkışı + seri direnç ile AC akım
            self.li.set_ref(freq_Hz=params.get("f", 17.77), amp_V=min(params["I"] * 1e5, 5.0))

    def set_x(self, value):
        I = max(min(value * self.k, CAL["max_A"]), -CAL["max_A"])
        self.bop.set_current(I, ramp_A_per_s=CAL["ramp_A_s"], current_now=self.I)
        self.I = I
        time.sleep(self.settle)

    def read(self):
        B = self.gm.field()                              # G
        x, y, r, th = self.li.read_xyrt()
        Bx = B * 1e-4 if self.unit == "T" else B
        if self.m.key == "rh":
            I = self.p["I"]
            return {"B": Bx, "Rxx": x / I, "Rxy": float("nan"), "MR": float("nan"), "Vxx": x, "Vxy": float("nan")}
        return {"H": Bx, self.m.channels[0].key: x}

    def shutdown(self):
        try:
            self.bop.set_current(0.0, ramp_A_per_s=CAL["ramp_A_s"], current_now=self.I)
        finally:
            for d in (self.bop, self.gm, self.li):
                try:
                    d.close()
                except Exception:
                    pass
