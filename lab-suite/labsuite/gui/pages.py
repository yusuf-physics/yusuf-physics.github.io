"""Gezinme sayfaları: (1) Ne yapmak istiyorsunuz? (2) Cihaz seçimi (3) Ölçüm seçimi."""
from __future__ import annotations

from PySide6 import QtCore, QtWidgets

from ..core.model import CATEGORIES, Instrument
from ..core import registry
from .widgets import Card, card_grid, markdown_browser


class HomePage(QtWidgets.QWidget):
    category_chosen = QtCore.Signal(str)
    instrument_chosen = QtCore.Signal(str)

    def __init__(self, parent=None):
        super().__init__(parent)
        lay = QtWidgets.QVBoxLayout(self)
        lay.setContentsMargins(24, 18, 24, 18)
        h = QtWidgets.QLabel("Ne yapmak istiyorsunuz?")
        h.setObjectName("h1")
        sub = QtWidgets.QLabel(f"Kuantum Metroloji Laboratuvarı — {len(registry.all_instruments())} cihaz, "
                               f"{sum(len(i.measurements) for i in registry.all_instruments())} ölçüm/proses arayüzü. "
                               "Bir kategori seçin veya doğrudan cihaz arayın.")
        sub.setObjectName("muted")
        sub.setWordWrap(True)
        lay.addWidget(h)
        lay.addWidget(sub)
        sr = QtWidgets.QHBoxLayout()
        self.search = QtWidgets.QLineEdit()
        self.search.setPlaceholderText("🔎 Cihaz veya ölçüm ara (ör. 'Hall', 'XRR', 'qubit', 'wire', 'sputter')…")
        self.search.textChanged.connect(self._search)
        sr.addWidget(self.search)
        lay.addLayout(sr)
        self.results = QtWidgets.QListWidget()
        self.results.setMaximumHeight(160)
        self.results.hide()
        self.results.itemActivated.connect(lambda it: self.instrument_chosen.emit(it.data(QtCore.Qt.UserRole)))
        self.results.itemClicked.connect(lambda it: self.instrument_chosen.emit(it.data(QtCore.Qt.UserRole)))
        lay.addWidget(self.results)
        cards = []
        for key, c in CATEGORIES.items():
            n = len(registry.by_category(key))
            card = Card(c["icon"], c["title"], c["desc"], f"{n} cihaz")
            card.clicked.connect(lambda k=key: self.category_chosen.emit(k))
            cards.append(card)
        lay.addWidget(card_grid(cards, 4), 1)
        if registry.LOAD_ERRORS:
            e = QtWidgets.QLabel("⚠️ Bazı cihaz modülleri yüklenemedi: " + "; ".join(x.split(':')[0] for x in registry.LOAD_ERRORS))
            lay.addWidget(e)

    def _search(self, t):
        t = t.strip().lower()
        self.results.clear()
        if len(t) < 2:
            self.results.hide()
            return
        for inst in registry.all_instruments():
            hit = t in inst.name.lower() or t in inst.summary.lower() or t in inst.models.lower()
            mh = [m.name for m in inst.measurements if t in m.name.lower() or t in m.description.lower()]
            if hit or mh:
                it = QtWidgets.QListWidgetItem(f"{inst.icon} {inst.name}" + (f"   —  {', '.join(mh[:3])}" if mh else ""))
                it.setData(QtCore.Qt.UserRole, inst.key)
                self.results.addItem(it)
        self.results.setVisible(self.results.count() > 0)


class InstrumentListPage(QtWidgets.QWidget):
    instrument_chosen = QtCore.Signal(str)

    def __init__(self, cat: str, parent=None):
        super().__init__(parent)
        c = CATEGORIES[cat]
        lay = QtWidgets.QVBoxLayout(self)
        lay.setContentsMargins(24, 18, 24, 18)
        h = QtWidgets.QLabel(f"{c['icon']}  {c['title']} — cihaz seçin")
        h.setObjectName("h1")
        lay.addWidget(h)
        d = QtWidgets.QLabel(c["desc"])
        d.setObjectName("muted")
        lay.addWidget(d)
        cards = []
        for inst in registry.by_category(cat):
            card = Card(inst.icon, inst.name, inst.summary[:220] + ("…" if len(inst.summary) > 220 else ""),
                        f"{len(inst.measurements)} ölçüm")
            card.clicked.connect(lambda k=inst.key: self.instrument_chosen.emit(k))
            cards.append(card)
        lay.addWidget(card_grid(cards, 3), 1)
        hint = QtWidgets.QLabel("Listede olmayan bir cihaz mı var? Yardım → 'Yeni cihaz nasıl eklenir' (labsuite/instruments/_template.py).")
        hint.setObjectName("muted")
        lay.addWidget(hint)


class MeasurementPage(QtWidgets.QWidget):
    measurement_chosen = QtCore.Signal(str, str)

    def __init__(self, inst: Instrument, parent=None):
        super().__init__(parent)
        self.inst = inst
        lay = QtWidgets.QVBoxLayout(self)
        lay.setContentsMargins(24, 18, 24, 18)
        h = QtWidgets.QLabel(f"{inst.icon}  {inst.name}")
        h.setObjectName("h1")
        h.setWordWrap(True)
        lay.addWidget(h)
        q = QtWidgets.QLabel("Hangi ölçümü / prosesi yapmak istiyorsunuz?")
        q.setObjectName("h2")
        lay.addWidget(q)
        split = QtWidgets.QSplitter(QtCore.Qt.Horizontal)
        cards = []
        for m in inst.measurements:
            card = Card({"ölçüm": "📈", "proses": "⚙️", "test": "🧪"}.get(m.kind, "📈"), m.name, m.description, m.kind)
            card.clicked.connect(lambda k=m.key: self.measurement_chosen.emit(inst.key, k))
            cards.append(card)
        split.addWidget(card_grid(cards, 2))
        right = QtWidgets.QWidget()
        rl = QtWidgets.QVBoxLayout(right)
        rl.setContentsMargins(0, 0, 0, 0)
        rl.addWidget(QtWidgets.QLabel("Cihaz hakkında (tüm fizik, bileşenler, kılavuz ve sorun giderme arayüzün sekmelerinde)"))
        rl.addWidget(markdown_browser(inst.md_overview() + "\n\n---\n\n" + (inst.physics[:6000] if inst.physics else "")), 1)
        split.addWidget(right)
        split.setSizes([700, 500])
        lay.addWidget(split, 1)
