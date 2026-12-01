"""PyVISA tabanlı SCPI cihaz temel sınıfı (şablon — gerçek cihazla test edilmedi)."""
from __future__ import annotations

import time


class VisaInstrument:
    """Basit SCPI sarmalayıcı.

    Örnek:
        k = VisaInstrument("GPIB0::24::INSTR")
        print(k.query("*IDN?"))
    """

    def __init__(self, resource: str, timeout_ms: int = 5000, read_termination="\n", write_termination="\n", backend: str = ""):
        import pyvisa  # pip install pyvisa pyvisa-py
        self.rm = pyvisa.ResourceManager(backend) if backend else pyvisa.ResourceManager()
        self.inst = self.rm.open_resource(resource)
        self.inst.timeout = timeout_ms
        self.inst.read_termination = read_termination
        self.inst.write_termination = write_termination

    def write(self, cmd: str):
        self.inst.write(cmd)

    def query(self, cmd: str) -> str:
        return self.inst.query(cmd).strip()

    def qfloat(self, cmd: str) -> float:
        return float(self.query(cmd).split(",")[0])

    def idn(self) -> str:
        return self.query("*IDN?")

    def reset(self):
        self.write("*RST")
        self.write("*CLS")

    def wait_opc(self, timeout=30.0):
        t0 = time.time()
        while time.time() - t0 < timeout:
            try:
                if self.query("*OPC?") == "1":
                    return True
            except Exception:
                pass
            time.sleep(0.05)
        raise TimeoutError("İşlem tamamlanmadı (*OPC?)")

    def close(self):
        try:
            self.inst.close()
        finally:
            self.rm.close()


def list_resources():
    import pyvisa
    return pyvisa.ResourceManager().list_resources()
