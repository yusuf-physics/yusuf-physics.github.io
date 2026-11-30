"""Sık kullanılan laboratuvar cihazları için SCPI sürücü şablonları (gerçek cihazla test edilmedi).

Komutlar üretici programlama kılavuzlarına göredir; firmware sürümüne göre farklılık gösterebilir.
"""
from __future__ import annotations

import math
import time

from .visa_base import VisaInstrument


class Keithley2400(VisaInstrument):
    """Kaynak-ölçer (SourceMeter) 2400/2410/2420 — SCPI."""

    def setup_current_source(self, compliance_V=10.0, nplc=1.0, four_wire=True):
        self.write(":SOUR:FUNC CURR")
        self.write(":SOUR:CURR:MODE FIX")
        self.write(f":SENS:VOLT:PROT {compliance_V}")
        self.write(':SENS:FUNC "VOLT"')
        self.write(f":SENS:VOLT:NPLC {nplc}")
        self.write(f":SYST:RSEN {'ON' if four_wire else 'OFF'}")
        self.write(":FORM:ELEM VOLT,CURR")

    def set_current(self, I):
        self.write(f":SOUR:CURR {I:.6e}")

    def output(self, on: bool):
        self.write(f":OUTP {'ON' if on else 'OFF'}")

    def read_vi(self):
        v, i = (float(x) for x in self.query(":READ?").split(",")[:2])
        return v, i


class Keithley6221(VisaInstrument):
    """Akım kaynağı 6221 (+ 2182A ile delta modu)."""

    def set_dc(self, I, compliance_V=10.0):
        self.write(f"CURR:COMP {compliance_V}")
        self.write(f"CURR {I:.6e}")

    def output(self, on: bool):
        self.write(f"OUTP {'ON' if on else 'OFF'}")

    def delta_arm(self, I_high, delay_s=0.002, count="INF"):
        """6221–2182A delta modu: 2182A, 6221'in RS-232/Trigger Link'ine bağlı olmalı."""
        self.write(f"SOUR:DELT:HIGH {I_high:.6e}")
        self.write(f"SOUR:DELT:DEL {delay_s}")
        self.write(f"SOUR:DELT:COUN {count}")
        self.write("SOUR:DELT:CAB ON")
        self.write("SOUR:DELT:ARM")
        time.sleep(0.5)
        self.write("INIT:IMM")

    def delta_abort(self):
        self.write("SOUR:SWE:ABOR")

    def read_latest(self):
        return float(self.query("SENS:DATA:LAT?").split(",")[0])


class Keithley2182A(VisaInstrument):
    def setup(self, nplc=5, rng="AUTO"):
        self.write(':SENS:FUNC "VOLT"')
        self.write(f":SENS:VOLT:NPLC {nplc}")
        if rng == "AUTO":
            self.write(":SENS:VOLT:RANG:AUTO ON")
        else:
            self.write(f":SENS:VOLT:RANG {rng}")

    def read_V(self):
        return float(self.query(":READ?"))


class SR830(VisaInstrument):
    """Stanford Research SR830 lock-in (SR860 komutları büyük ölçüde uyumludur)."""
    TC = [10e-6, 30e-6, 100e-6, 300e-6, 1e-3, 3e-3, 10e-3, 30e-3, 100e-3, 300e-3, 1, 3, 10, 30, 100, 300, 1e3, 3e3, 10e3, 30e3]

    def set_ref(self, freq_Hz=None, amp_V=None, harmonic=1):
        if freq_Hz is not None:
            self.write(f"FREQ {freq_Hz}")
        if amp_V is not None:
            self.write(f"SLVL {amp_V}")
        self.write(f"HARM {harmonic}")

    def set_tc(self, tc_s):
        idx = min(range(len(self.TC)), key=lambda i: abs(math.log(self.TC[i] / tc_s)))
        self.write(f"OFLT {idx}")
        return self.TC[idx]

    def read_xyrt(self):
        x, y, r, t = (float(v) for v in self.query("SNAP? 1,2,3,4").split(","))
        return x, y, r, t

    def aux_out(self, ch, V):
        self.write(f"AUXV {ch},{V}")


class LakeShore336(VisaInstrument):
    """Lake Shore 336 sıcaklık kontrolcüsü."""

    def temperature(self, ch="A"):
        return float(self.query(f"KRDG? {ch}"))

    def set_setpoint(self, T, loop=1):
        self.write(f"SETP {loop},{T}")

    def set_ramp(self, rate_K_per_min, loop=1, on=True):
        self.write(f"RAMP {loop},{1 if on else 0},{rate_K_per_min}")

    def heater_range(self, rng, output=1):
        """0=off, 1=low, 2=medium, 3=high."""
        self.write(f"RANGE {output},{rng}")

    def wait_stable(self, T, tol=0.05, hold_s=60, ch="A", timeout=7200):
        t0 = time.time()
        stable_since = None
        while time.time() - t0 < timeout:
            if abs(self.temperature(ch) - T) < tol:
                stable_since = stable_since or time.time()
                if time.time() - stable_since > hold_s:
                    return True
            else:
                stable_since = None
            time.sleep(1)
        raise TimeoutError("Sıcaklık oturmadı")


class KepcoBOP(VisaInstrument):
    """Kepco BOP bipolar güç kaynağı (elektromıknatıs sürücü)."""

    def set_current(self, I, ramp_A_per_s=1.0, current_now=None):
        """Endüktif yük: akımı adım adım değiştir (ani değişim yüksek L·dI/dt gerilimi doğurur)."""
        if current_now is None:
            current_now = float(self.query("MEAS:CURR?"))
        n = max(int(abs(I - current_now) / (ramp_A_per_s * 0.05)), 1)
        for k in range(1, n + 1):
            self.write(f"CURR {current_now + (I - current_now) * k / n:.5f}")
            time.sleep(0.05)


class LakeShore425(VisaInstrument):
    """Lake Shore 425 gaussmetre (Hall probu)."""

    def field(self):
        return float(self.query("RDGFIELD?"))

    def units(self, u="G"):
        self.write(f"UNIT {dict(G=1, T=2, Oe=3, Am=4)[u]}")

    def zero_probe(self):
        """Probu sıfır alan odasına koyduktan sonra çağırın."""
        self.write("ZCLEAR")
        self.write("ZPROBE")


class SR860(SR830):
    """SR860: SR830 komutlarının çoğu uyumlu; zaman sabiti doğrudan saniye olarak da verilebilir."""

    def set_tc(self, tc_s):
        self.write(f"OFLT {tc_s}")
        return tc_s
