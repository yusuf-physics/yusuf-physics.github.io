"""Örnek: arayüzün R(T) ölçümünü gerçek donanıma bağlayan sürücü (şablon — test edilmedi).

Donanım: Keithley 6221 (akım) + 2182A (voltaj) + Lake Shore 336 (sıcaklık).
Arayüz ve ölçüm motoru değişmez; yalnızca Driver'ın dört metodu gerçek çağrılara bağlanır.

Etkinleştirmek için (ör. labsuite/app.py içinde, registry.load_all() sonrasında):
    from labsuite.core.driver import DRIVERS
    from labsuite.drivers.transport_hw import TransportRTDriver
    DRIVERS["transport"] = TransportRTDriver
ve SequenceRunner(simulate=False) ile çalıştırın.
"""
from __future__ import annotations

import time

from ..core.driver import Driver
from .instruments_hw import Keithley6221, Keithley2182A, LakeShore336

# Cihaz adreslerini kendi laboratuvarınıza göre düzenleyin (NI-MAX / pyvisa list_resources()).
ADDR = {"6221": "GPIB0::12::INSTR", "2182A": "GPIB0::7::INSTR", "336": "GPIB0::15::INSTR"}


class TransportRTDriver(Driver):
    name = "transport-hw"

    def connect(self):
        self.src = Keithley6221(ADDR["6221"])
        self.nv = Keithley2182A(ADDR["2182A"])
        self.tc = LakeShore336(ADDR["336"])
        self.nv.setup(nplc=5)

    def configure(self, measurement, params):
        self.m, self.p = measurement, params
        if measurement.key not in ("rt",):
            raise NotImplementedError(f"Bu şablon yalnızca R(T) için yazıldı ({measurement.key} için genişletin)")
        self.src.set_dc(params["I"], compliance_V=10)
        self.src.output(True)
        self.tc.set_ramp(params["rate"])

    def set_x(self, T):
        self.tc.set_setpoint(T)
        time.sleep(0.2)

    def read(self):
        I = self.p["I"]
        self.src.set_dc(+I)
        time.sleep(0.05)
        v_p = self.nv.read_V()
        self.src.set_dc(-I)
        time.sleep(0.05)
        v_m = self.nv.read_V()
        V = 0.5 * (v_p - v_m)  # akım terslemesi: termal EMF iptali
        R = V / I
        T = self.tc.temperature("A")
        L, W, t = self.p["L"] * 1e-6, self.p["W"] * 1e-6, self.p["t"] * 1e-9
        return {"T": T, "R": R, "rho": R * W * t / L * 1e8, "V": V}

    def shutdown(self):
        try:
            self.src.set_dc(0)
            self.src.output(False)
        finally:
            for d in (self.src, self.nv, self.tc):
                try:
                    d.close()
                except Exception:
                    pass
