"""Ana pencere: gezinme (kategori → cihaz → ölçüm → arayüz), araç çubuğu ve menüler."""
from __future__ import annotations

import os

from PySide6 import QtCore, QtGui, QtWidgets

from ..core import registry
from ..core.model import CATEGORIES
from . import style
from .pages import HomePage, InstrumentListPage, MeasurementPage
from .workspace import Workspace
from .dialogs import KnowledgeDialog, DataViewer, SettingsDialog
from .widgets import markdown_browser

HELP_ADD = r"""
# Yeni cihaz nasıl eklenir?

1. `labsuite/instruments/_template.py` dosyasını kopyalayın, örn. `labsuite/instruments/benim_cihazim.py`.
2. Dosyada bir `Instrument(...)` tanımlayın: `key`, `name`, `categories` (ör. `["olcum"]`), `summary`, `physics`,
   `components`, `manual`, `troubleshooting`, `limits`, `safety`, `measurements`.
3. Her ölçüm bir `Measurement`: parametreler (`P`), x kanalı, ölçülen kanallar (`Ch`), `sweep(p)` (taranacak x değerleri)
   ve `model(x, p, ctx)` (simülasyon — gerçek cihazda sürücü bu değerleri okur).
4. Dosyanın sonunda `register(Instrument(...))` çağırın. Program açılışta `instruments/` klasöründeki tüm modülleri otomatik yükler.
5. Hazır fabrikalar: `common.py` içinde `rt_sweep`, `rh_sweep`, `angle_sweep`, `iv_sweep`, `mh_loop`, `time_process`.

Gerçek donanım: `labsuite/drivers/` içindeki şablonlara bakın. `Driver` sınıfının `configure / set_x / read / shutdown`
metotlarını PyVISA ile doldurup `DRIVERS["cihaz_anahtarı"] = SürücüSınıfı` diye kaydetmeniz yeterli; arayüz değişmez.
"""

ABOUT = """
# LabSuite — Kuantum Metroloji Laboratuvarı Cihaz Arayüzü

Tek bir Python/Qt uygulamasında ölçüm, karakterizasyon, büyütme, litografi ve fabrikasyon cihazları için:

- **Akış:** Ne yapmak istiyorsunuz? → cihaz → ölçüm → çalışma alanı
- **Çalışma alanı:** parametre formu (sınır denetimli), ölçüm dizisi (ölçüm / parametre döngüsü / ortam ayarı / bekleme / not),
  kayıt yeri ve meta veri (CSV + JSON), canlı grafik (X/Y1/Y2, log, koşu seçimi), otomatik analiz, veri tablosu
- **Bilgi:** her cihaz için fizik, bileşenler, kullanım kılavuzu, sorun giderme, sınırlar & güvenlik
- **Şu an simülasyon modunda:** veriler gerçek fizik modellerinden üretilir (Preisach, Stoner–Wohlfarth, Bloch–Grüneisen,
  HLN, Lifshitz–Kosevich, Kittel, Parratt, Laue, Fresnel, Sauerbrey, RSJ, CBT, …). Gerçek cihaz bağlantısı `drivers/` ile eklenir.
"""


class MainWindow(QtWidgets.QMainWindow):
    def __init__(self, settings: QtCore.QSettings, colors: dict):
        super().__init__()
        self.settings, self.colors = settings, colors
        self.setWindowTitle("LabSuite — Kuantum Metroloji Laboratuvarı")
        self.resize(1600, 980)
        self.stack = QtWidgets.QStackedWidget()
        self.setCentralWidget(self.stack)
        self.history: list[tuple] = []
        self.workspace: Workspace | None = None

        tb = QtWidgets.QToolBar("Gezinme")
        tb.setMovable(False)
        tb.setIconSize(QtCore.QSize(18, 18))
        self.addToolBar(tb)
        self.act_home = tb.addAction("🏠 Ana sayfa", self.go_home)
        self.act_back = tb.addAction("← Geri", self.go_back)
        self.crumb = QtWidgets.QLabel("")
        self.crumb.setObjectName("crumb")
        tb.addWidget(self.crumb)
        sp = QtWidgets.QWidget()
        sp.setSizePolicy(QtWidgets.QSizePolicy.Expanding, QtWidgets.QSizePolicy.Preferred)
        tb.addWidget(sp)
        tb.addAction("📚 Bilgi Bankası", self.open_kb)
        tb.addAction("📊 Veri Görüntüleyici", self.open_viewer)
        tb.addAction("⚙️ Ayarlar", self.open_settings)
        self.mode_lbl = QtWidgets.QLabel("  ● SİMÜLASYON  ")
        self.mode_lbl.setStyleSheet(f"color: {colors['warn']}; font-weight: 700;")
        tb.addWidget(self.mode_lbl)

        mb = self.menuBar()
        m = mb.addMenu("&Dosya")
        m.addAction("Veri görüntüleyici…", self.open_viewer)
        m.addAction("Veri klasörünü aç", self._open_data_folder)
        m.addSeparator()
        m.addAction("Çıkış", self.close)
        m = mb.addMenu("&Kategoriler")
        for k, c in CATEGORIES.items():
            m.addAction(f"{c['icon']} {c['title']}", lambda kk=k: self.show_category(kk))
        m = mb.addMenu("&Cihazlar")
        for inst in registry.all_instruments():
            m.addAction(f"{inst.icon} {inst.name}", lambda kk=inst.key: self.show_instrument(kk))
        m = mb.addMenu("&Yardım")
        m.addAction("Yeni cihaz nasıl eklenir", lambda: self._md_dialog("Yeni cihaz ekleme", HELP_ADD))
        m.addAction("Hakkında", lambda: self._md_dialog("Hakkında", ABOUT))

        self.status = self.statusBar()
        self.status.showMessage(f"{len(registry.all_instruments())} cihaz yüklendi — simülasyon modu")
        self.go_home()

    # ---------------------------------------------------------- navigation
    def _set(self, widget, crumb, entry):
        if self.workspace and self.workspace.busy() and widget is not self.workspace:
            r = QtWidgets.QMessageBox.question(self, "Ölçüm çalışıyor", "Bir ölçüm hâlâ çalışıyor. Durdurup ayrılmak istiyor musunuz?")
            if r != QtWidgets.QMessageBox.Yes:
                return False
            self.workspace.stop()
            self.workspace.worker.wait(3000)
        old = self.stack.currentWidget()
        self.stack.addWidget(widget)
        self.stack.setCurrentWidget(widget)
        if old is not None and old is not widget:
            self.stack.removeWidget(old)
            old.deleteLater()
        self.crumb.setText(crumb)
        if entry and (not self.history or self.history[-1] != entry):
            self.history.append(entry)
        self.act_back.setEnabled(len(self.history) > 1)
        return True

    def go_home(self):
        p = HomePage()
        p.category_chosen.connect(self.show_category)
        p.instrument_chosen.connect(self.show_instrument)
        self.history = []
        self._set(p, "Ana sayfa", ("home",))

    def show_category(self, cat):
        p = InstrumentListPage(cat)
        p.instrument_chosen.connect(self.show_instrument)
        self._set(p, f"Ana sayfa › {CATEGORIES[cat]['title']}", ("cat", cat))
        self._cat = cat

    def show_instrument(self, key):
        inst = registry.get(key)
        p = MeasurementPage(inst)
        p.measurement_chosen.connect(self.open_workspace)
        cat = getattr(self, "_cat", inst.categories[0])
        if cat not in inst.categories:
            cat = inst.categories[0]
        self._set(p, f"Ana sayfa › {CATEGORIES[cat]['title']} › {inst.name}", ("inst", key))

    def open_workspace(self, key, mkey):
        inst = registry.get(key)
        ws = Workspace(inst, mkey, self.settings, self.colors)
        ws.status.connect(self.status.showMessage)
        if self._set(ws, f"… › {inst.name} › {inst.measurement(mkey).name}", ("ws", key, mkey)):
            self.workspace = ws

    def go_back(self):
        if len(self.history) < 2:
            return
        self.history.pop()
        e = self.history.pop()
        {"home": lambda: self.go_home(), "cat": lambda: self.show_category(e[1]), "inst": lambda: self.show_instrument(e[1]),
         "ws": lambda: self.open_workspace(e[1], e[2])}[e[0]]()

    # ---------------------------------------------------------- dialogs
    def open_kb(self):
        key = self.workspace.inst.key if isinstance(self.stack.currentWidget(), Workspace) else None
        KnowledgeDialog(self, key).exec()

    def open_viewer(self):
        DataViewer(self.colors, self).exec()

    def open_settings(self):
        SettingsDialog(self.settings, self).exec()

    def _open_data_folder(self):
        d = self.settings.value("data_folder", os.path.join(os.path.expanduser("~"), "LabSuite_data"))
        os.makedirs(d, exist_ok=True)
        QtGui.QDesktopServices.openUrl(QtCore.QUrl.fromLocalFile(d))

    def _md_dialog(self, title, md):
        d = QtWidgets.QDialog(self)
        d.setWindowTitle(title)
        d.resize(800, 600)
        l = QtWidgets.QVBoxLayout(d)
        l.addWidget(markdown_browser(md))
        d.exec()

    def closeEvent(self, e):
        if self.workspace and self.workspace.busy():
            self.workspace.stop()
            self.workspace.worker.wait(3000)
        super().closeEvent(e)
