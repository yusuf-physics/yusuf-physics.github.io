"""
YENİ CİHAZ ŞABLONU
==================
Bu dosyayı kopyalayın (ör. `benim_cihazim.py`), adının başındaki alt çizgiyi kaldırın —
alt çizgiyle başlayan dosyalar otomatik yüklenmez. Program açılışta bu klasördeki tüm
modülleri içe aktarır; dosyanın sonundaki `register(...)` çağrısı cihazı menülere ekler.

Bir cihaz = bilgi metinleri + bir veya daha fazla Measurement.
Bir Measurement =
    params  : kullanıcının dolduracağı parametreler (P)
    x       : taranan büyüklük (Ch)
    channels: okunan büyüklükler (Ch listesi)
    sweep(p)          → numpy dizisi: taranacak x değerleri
    model(x, p, ctx)  → {kanal: değer}  (SİMÜLASYON. Gerçek cihazda sürücü bu değerleri okur.)
    setup(p, ctx)     → (opsiyonel) ölçüm başında durum hazırlığı; ctx["state"] sözlüğüne yazın
    analyze(d, p)     → (opsiyonel) ölçüm sonunda metin olarak analiz; d: {kanal: numpy dizisi}

ctx içeriği: ctx["rng"] (rastgele sayı üreteci), ctx["i"] (nokta indeksi), ctx["dir"] (+1/−1 tarama yönü),
ctx["state"] (koşu boyunca kalıcı sözlük — histerezis hafızası vb.).

Hazır fabrikalar (common.py):  rt_sweep, rh_sweep, angle_sweep, iv_sweep, mh_loop, time_process
"""
import numpy as np

from ..core.model import Instrument, Measurement, P, Ch
from ..core.registry import register  # noqa: F401  (aşağıdaki register satırının yorumunu kaldırınca kullanılır)
from ..core import physics as ph
from .common import p_noise, p_points, linfit, rt_sweep


def _model(x, p, ctx):
    # Örnek: doğrusal yanıt + gürültü. Kendi fizik modelinizi yazın.
    y = p["slope"] * x + p["offset"]
    return {"y": y + ph.noise(ctx, p["noise"] * abs(p["slope"]))}


def _analyze(d, p):
    m, c, r2 = linfit(d["x"], d["y"])
    return f"Eğim = {m:.4g}, kesişim = {c:.4g}, R² = {r2:.4f}"


ornek_olcum = Measurement(
    key="ornek", name="Örnek doğrusal tarama",
    description="Şablon ölçüm: x'i tarar, y = a·x + b okur.",
    params=[
        P("x0", "Başlangıç", 0.0, "V", group="Tarama"),
        P("x1", "Bitiş", 10.0, "V", max=100, group="Tarama", tip="Cihazın güvenli sınırını max= ile verin."),
        p_points(101),
        P("mode", "Mod", "Hızlı", choices=["Hızlı", "Hassas"], group="Ayarlar"),
        P("slope", "Model eğimi", 2.0, "A/V", group="Numune modeli"),
        P("offset", "Model ofseti", 0.1, "A", group="Numune modeli"),
        p_noise(0.01),
    ],
    x=Ch("x", "Kaynak", "V"),
    channels=[Ch("y", "Okuma", "A")],
    sweep=lambda p: np.linspace(p["x0"], p["x1"], int(p["points"])),
    model=_model, analyze=_analyze, plot_y=["y"],
)

CIHAZ = Instrument(
    key="benim_cihazim",                         # benzersiz, küçük harf
    name="Benim Cihazım",
    categories=["olcum"],                        # core/model.py → CATEGORIES anahtarları
    icon="🔧",
    models="Üretici X model Y",
    summary="Bir-iki cümlelik özet.",
    physics=r"""
# Fizik
Markdown yazabilirsiniz: başlıklar, **kalın**, tablolar, `kod`, ```kod blokları``` …
""",
    components=[("Bileşen adı", "Ne işe yarar")],
    manual="1. Adım\n2. Adım",
    troubleshooting=[("Belirti", "Olası neden", "Çözüm")],
    limits=["Önemli sınır"],
    safety=["Güvenlik uyarısı"],
    maintenance=["Periyodik bakım"],
    references=["Kaynak"],
    measurements=[ornek_olcum, rt_sweep()],
)

# Kopyaladıktan sonra yorum işaretini kaldırın:
# register(CIHAZ)
