"""
Cihaz kayıt defteri.

`instruments/` klasöründeki her modül, içinde tanımladığı Instrument nesnelerini
`register(...)` ile kaydeder. Uygulama açılırken `load_all()` tüm modülleri
otomatik içe aktarır — yeni bir dosya eklediğinizde başka hiçbir yeri
değiştirmeniz gerekmez.
"""
from __future__ import annotations

import importlib
import pkgutil
import traceback

from .model import Instrument, CATEGORIES

_REGISTRY: dict[str, Instrument] = {}
LOAD_ERRORS: list[str] = []
_PENDING: list[tuple] = []


def extend(key: str, measurements=(), physics: str = "", manual: str = "", components=(), troubleshooting=(),
           limits=(), safety=(), references=()):
    """Var olan bir cihaza (modül yükleme sırasından bağımsız) yeni ölçüm ve bilgi metni ekler.

    Örnek:  extend("afm", [afm_image], physics="## 2B görüntüleme ...")
    """
    _PENDING.append((key, list(measurements), physics, manual, list(components), list(troubleshooting),
                     list(limits), list(safety), list(references)))


def _apply_pending():
    while _PENDING:
        key, ms, phys, man, comp, ts, lim, saf, refs = _PENDING.pop(0)
        if key not in _REGISTRY:
            LOAD_ERRORS.append(f"extend: '{key}' cihazı bulunamadı")
            continue
        inst = _REGISTRY[key]
        have = {m.key for m in inst.measurements}
        for m in ms:
            if m.key in have:
                raise ValueError(f"{key}: tekrarlanan ölçüm anahtarı {m.key}")
            inst.measurements.append(m)
        if phys:
            inst.physics = (inst.physics or "") + "\n\n" + phys
        if man:
            inst.manual = (inst.manual or "") + "\n\n" + man
        inst.components += comp
        inst.troubleshooting += ts
        inst.limits += lim
        inst.safety += saf
        inst.references += refs


def register(*instruments: Instrument) -> None:
    for inst in instruments:
        if inst.key in _REGISTRY:
            raise ValueError(f"Aynı anahtarla iki cihaz: {inst.key}")
        for c in inst.categories:
            if c not in CATEGORIES:
                raise ValueError(f"{inst.key}: bilinmeyen kategori '{c}'")
        keys = [m.key for m in inst.measurements]
        if len(keys) != len(set(keys)):
            raise ValueError(f"{inst.key}: tekrarlanan ölçüm anahtarı")
        _REGISTRY[inst.key] = inst


def load_all() -> dict[str, Instrument]:
    if _REGISTRY:
        return _REGISTRY
    from .. import instruments as pkg
    for mod in sorted(pkgutil.iter_modules(pkg.__path__), key=lambda m: m.name):
        if mod.name.startswith("_") or mod.name == "common":
            continue
        try:
            importlib.import_module(f"{pkg.__name__}.{mod.name}")
        except Exception:  # bir modüldeki hata tüm uygulamayı düşürmesin
            LOAD_ERRORS.append(f"{mod.name}:\n{traceback.format_exc()}")
    try:
        _apply_pending()
    except Exception:
        LOAD_ERRORS.append(f"extend:\n{traceback.format_exc()}")
    return _REGISTRY


def get(key: str) -> Instrument:
    return load_all()[key]


def by_category(cat: str) -> list[Instrument]:
    return sorted((i for i in load_all().values() if cat in i.categories), key=lambda i: i.name)


def all_instruments() -> list[Instrument]:
    return sorted(load_all().values(), key=lambda i: i.name)
