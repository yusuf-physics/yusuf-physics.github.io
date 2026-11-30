"""Yeniden kullanılabilir arayüz bileşenleri: parametre formu, grafik paneli, kartlar, diyaloglar."""
from __future__ import annotations

import numpy as np
from PySide6 import QtCore, QtGui, QtWidgets
from matplotlib.backends.backend_qtagg import FigureCanvasQTAgg, NavigationToolbar2QT
from matplotlib.figure import Figure

from ..core.model import Measurement, P, Ch
from . import style


# -----------------------------------------------------------------------------
# Kart (ana sayfa / cihaz listesi)
# -----------------------------------------------------------------------------
class Card(QtWidgets.QFrame):
    clicked = QtCore.Signal()

    def __init__(self, icon: str, title: str, desc: str, badge: str = "", parent=None):
        super().__init__(parent)
        self.setObjectName("card")
        self.setCursor(QtCore.Qt.PointingHandCursor)
        self.setMinimumHeight(130)
        lay = QtWidgets.QVBoxLayout(self)
        lay.setContentsMargins(16, 12, 16, 12)
        top = QtWidgets.QHBoxLayout()
        ic = QtWidgets.QLabel(icon)
        ic.setObjectName("cardicon")
        top.addWidget(ic)
        top.addStretch(1)
        if badge:
            b = QtWidgets.QLabel(badge)
            b.setObjectName("badge")
            top.addWidget(b, 0, QtCore.Qt.AlignTop)
        lay.addLayout(top)
        t = QtWidgets.QLabel(title)
        t.setObjectName("cardtitle")
        t.setWordWrap(True)
        lay.addWidget(t)
        d = QtWidgets.QLabel(desc)
        d.setObjectName("carddesc")
        d.setWordWrap(True)
        lay.addWidget(d)
        lay.addStretch(1)

    def mouseReleaseEvent(self, e):
        if e.button() == QtCore.Qt.LeftButton:
            self.clicked.emit()
        super().mouseReleaseEvent(e)


def card_grid(cards: list[QtWidgets.QWidget], columns: int = 3) -> QtWidgets.QScrollArea:
    host = QtWidgets.QWidget()
    grid = QtWidgets.QGridLayout(host)
    grid.setSpacing(14)
    grid.setContentsMargins(4, 4, 4, 4)
    for i, c in enumerate(cards):
        grid.addWidget(c, i // columns, i % columns)
    for j in range(columns):
        grid.setColumnStretch(j, 1)
    grid.setRowStretch(len(cards) // columns + 1, 1)
    sc = QtWidgets.QScrollArea()
    sc.setWidgetResizable(True)
    sc.setWidget(host)
    return sc


# -----------------------------------------------------------------------------
# Parametre formu
# -----------------------------------------------------------------------------
def _fmt(v):
    if isinstance(v, float):
        return f"{v:.10g}"
    return str(v)


class ParamForm(QtWidgets.QWidget):
    changed = QtCore.Signal()

    def __init__(self, parent=None):
        super().__init__(parent)
        self.m: Measurement | None = None
        self.widgets: dict[str, tuple[P, QtWidgets.QWidget]] = {}
        self.lay = QtWidgets.QVBoxLayout(self)
        self.lay.setContentsMargins(0, 0, 0, 0)

    def set_measurement(self, m: Measurement, values: dict | None = None):
        self.m = m
        while self.lay.count():
            it = self.lay.takeAt(0)
            wdg = it.widget()
            if wdg is not None:
                wdg.hide()
                wdg.setParent(None)
                wdg.deleteLater()
        self.widgets.clear()
        groups: dict[str, QtWidgets.QFormLayout] = {}
        for prm in m.params:
            if prm.group not in groups:
                gb = QtWidgets.QGroupBox(prm.group)
                fl = QtWidgets.QFormLayout(gb)
                fl.setLabelAlignment(QtCore.Qt.AlignRight)
                fl.setFieldGrowthPolicy(QtWidgets.QFormLayout.AllNonFixedFieldsGrow)
                fl.setRowWrapPolicy(QtWidgets.QFormLayout.WrapLongRows)
                groups[prm.group] = fl
                self.lay.addWidget(gb)
            w = self._make(prm)
            w.setMinimumWidth(120)
            lab = QtWidgets.QLabel(prm.label + (f" [{prm.unit}]" if prm.unit else ""))
            lab.setWordWrap(True)
            tip = prm.tip or ""
            lim = []
            if prm.min is not None:
                lim.append(f"min {prm.min:g}")
            if prm.max is not None:
                lim.append(f"maks {prm.max:g}")
            full = (tip + ("\n" if tip and lim else "") + (" · ".join(lim) if lim else "")) + f"\n(anahtar: {prm.key})"
            lab.setToolTip(full)
            w.setToolTip(full)
            groups[prm.group].addRow(lab, w)
            self.widgets[prm.key] = (prm, w)
        self.lay.addStretch(1)
        if values:
            self.set_values(values)

    def _make(self, prm: P) -> QtWidgets.QWidget:
        k = prm.kind
        if k == "bool":
            w = QtWidgets.QCheckBox()
            w.setChecked(bool(prm.default))
            w.toggled.connect(self.changed)
        elif k == "choice":
            w = QtWidgets.QComboBox()
            for c in prm.choices:
                w.addItem(_fmt(c), c)
            w.setCurrentIndex(prm.choices.index(prm.default) if prm.default in prm.choices else 0)
            w.currentIndexChanged.connect(self.changed)
        elif k == "int":
            w = QtWidgets.QSpinBox()
            w.setRange(int(prm.min) if prm.min is not None else -10**9, int(prm.max) if prm.max is not None else 10**9)
            w.setValue(int(prm.default))
            w.valueChanged.connect(self.changed)
        else:
            w = QtWidgets.QLineEdit(_fmt(prm.default))
            w.textChanged.connect(self.changed)
        return w

    def _read(self, prm: P, w):
        k = prm.kind
        if k == "bool":
            return w.isChecked()
        if k == "choice":
            return w.currentData()
        if k == "int":
            return w.value()
        txt = w.text().strip().replace(",", ".") if k == "float" else w.text()
        return prm.validate(txt) if k == "float" else txt

    def values(self, strict=True) -> dict:
        out, errs = {}, []
        for key, (prm, w) in self.widgets.items():
            try:
                v = self._read(prm, w)
                out[key] = prm.validate(v)
                if isinstance(w, QtWidgets.QLineEdit):
                    w.setProperty("invalid", False)
            except (ValueError, TypeError) as ex:
                errs.append(str(ex) if str(ex) else f"{prm.label}: geçersiz değer")
                if isinstance(w, QtWidgets.QLineEdit):
                    w.setProperty("invalid", True)
            if isinstance(w, QtWidgets.QLineEdit):
                w.style().unpolish(w)
                w.style().polish(w)
        if errs and strict:
            raise ValueError("\n".join(errs))
        return out

    def set_values(self, vals: dict):
        for key, v in vals.items():
            if key not in self.widgets:
                continue
            prm, w = self.widgets[key]
            if prm.kind == "bool":
                w.setChecked(bool(v))
            elif prm.kind == "choice":
                i = w.findData(v)
                if i >= 0:
                    w.setCurrentIndex(i)
            elif prm.kind == "int":
                w.setValue(int(v))
            else:
                w.setText(_fmt(v))

    def reset(self):
        if self.m:
            self.set_values(self.m.defaults())


# -----------------------------------------------------------------------------
# Grafik paneli
# -----------------------------------------------------------------------------
class PlotPanel(QtWidgets.QWidget):
    def __init__(self, colors: dict, parent=None):
        super().__init__(parent)
        self.c = colors
        self.runs: list = []
        self.channels: list[Ch] = []
        self.fig = Figure(figsize=(6, 4), dpi=100, layout="constrained")
        self.canvas = FigureCanvasQTAgg(self.fig)
        self.toolbar = NavigationToolbar2QT(self.canvas, self)
        self.ax = self.fig.add_subplot(111)
        self.ax2 = None

        self.cx = QtWidgets.QComboBox()
        self.cy1 = QtWidgets.QComboBox()
        self.cy2 = QtWidgets.QComboBox()
        self.logx = QtWidgets.QCheckBox("log x")
        self.logy = QtWidgets.QCheckBox("log y")
        self.points = QtWidgets.QCheckBox("noktalar")
        self.onlylast = QtWidgets.QCheckBox("yalnız son koşu")
        self.legend = QtWidgets.QCheckBox("lejant")
        self.mapmode = QtWidgets.QCheckBox("2B harita")
        self.mapmode.setToolTip("Raster ölçümlerde Y1 kanalını (x, y) üzerinde ısı haritası olarak çizer.")
        self.cmap = QtWidgets.QComboBox()
        self.cmap.addItems(["viridis", "inferno", "magma", "cividis", "RdBu_r", "gray"])
        self.ykey = None
        self.mapmode.toggled.connect(self.refresh)
        self.cmap.currentIndexChanged.connect(self.refresh)
        for w in (self.cx, self.cy1, self.cy2):
            w.currentIndexChanged.connect(self.refresh)
        for w in (self.logx, self.logy, self.points, self.onlylast, self.legend):
            w.toggled.connect(self.refresh)
        bar = QtWidgets.QHBoxLayout()
        for lab, w in (("X:", self.cx), ("Y1:", self.cy1), ("Y2:", self.cy2)):
            bar.addWidget(QtWidgets.QLabel(lab))
            bar.addWidget(w, 1)
        bar2 = QtWidgets.QHBoxLayout()
        for w in (self.logx, self.logy, self.points, self.onlylast, self.legend, self.mapmode, self.cmap):
            bar2.addWidget(w)
        bar2.addStretch(1)
        self.btn_clear = QtWidgets.QPushButton("Grafiği temizle")
        self.btn_clear.clicked.connect(self.clear)
        bar2.addWidget(self.btn_clear)

        self.runlist = QtWidgets.QListWidget()
        self.runlist.setMaximumHeight(96)
        self.runlist.setFlow(QtWidgets.QListView.LeftToRight)
        self.runlist.setWrapping(True)
        self.runlist.setResizeMode(QtWidgets.QListView.Adjust)
        self.runlist.itemChanged.connect(lambda *_: self.refresh())
        self.runlist.setToolTip("İşaretli koşular grafikte gösterilir.")

        lay = QtWidgets.QVBoxLayout(self)
        lay.setContentsMargins(0, 0, 0, 0)
        lay.addLayout(bar)
        lay.addLayout(bar2)
        lay.addWidget(self.toolbar)
        lay.addWidget(self.canvas, 1)
        lab = QtWidgets.QLabel("Koşular (işaretli olanlar çizilir; renkler eğrilerle aynı):")
        lab.setObjectName("muted")
        lay.addWidget(lab)
        lay.addWidget(self.runlist)
        self._style_axes(self.ax)
        self.canvas.draw_idle()

    def _style_axes(self, ax):
        c = self.c
        self.fig.set_facecolor(c["plot_bg"])
        ax.set_facecolor(c["plot_bg"])
        for s in ax.spines.values():
            s.set_color(c["grid"])
        ax.tick_params(colors=c["text"], which="both")
        ax.xaxis.label.set_color(c["text"])
        ax.yaxis.label.set_color(c["text"])
        ax.title.set_color(c["text"])
        ax.grid(True, color=c["grid"], lw=0.6, alpha=0.7)

    def set_channels(self, chans: list[Ch], xkey: str, ykeys: list[str] | None, logy=False, ykey=None):
        self.channels = chans
        self.ykey = ykey
        self.mapmode.blockSignals(True)
        self.mapmode.setEnabled(ykey is not None)
        self.cmap.setEnabled(ykey is not None)
        self.mapmode.setChecked(ykey is not None)
        self.mapmode.blockSignals(False)
        for w in (self.cx, self.cy1, self.cy2):
            w.blockSignals(True)
            w.clear()
        self.cy2.addItem("—", None)
        for ch in chans:
            self.cx.addItem(ch.title, ch.key)
            self.cy1.addItem(ch.title, ch.key)
            self.cy2.addItem(ch.title, ch.key)
        self.cx.setCurrentIndex(max(self.cx.findData(xkey), 0))
        ys = ykeys or [chans[1].key if len(chans) > 1 else chans[0].key]
        self.cy1.setCurrentIndex(max(self.cy1.findData(ys[0]), 0))
        self.cy2.setCurrentIndex(self.cy2.findData(ys[1]) if len(ys) > 1 and self.cy2.findData(ys[1]) >= 0 else 0)
        for w in (self.cx, self.cy1, self.cy2):
            w.blockSignals(False)
        self.logy.setChecked(logy)
        self.refresh()

    def add_run(self, run):
        self.runs.append(run)
        it = QtWidgets.QListWidgetItem(run.label)
        it.setFlags(it.flags() | QtCore.Qt.ItemIsUserCheckable)
        it.setCheckState(QtCore.Qt.Checked)
        it.setData(QtCore.Qt.UserRole, run.run_id)
        it.setForeground(QtGui.QColor(style.CURVES[(len(self.runs) - 1) % len(style.CURVES)]))
        self.runlist.blockSignals(True)
        self.runlist.addItem(it)
        self.runlist.blockSignals(False)

    def clear(self):
        self.runs.clear()
        self.runlist.clear()
        self.refresh()

    def _visible(self):
        ids = set()
        for i in range(self.runlist.count()):
            it = self.runlist.item(i)
            if it.checkState() == QtCore.Qt.Checked:
                ids.add(it.data(QtCore.Qt.UserRole))
        rs = [(i, r) for i, r in enumerate(self.runs) if r.run_id in ids]
        if self.onlylast.isChecked() and rs:
            rs = rs[-1:]
        return rs

    def refresh(self):
        self.fig.clear()
        self.ax = self.fig.add_subplot(111)
        self._style_axes(self.ax)
        self.ax2 = None
        xk, y1, y2 = self.cx.currentData(), self.cy1.currentData(), self.cy2.currentData()
        chmap = {c.key: c for c in self.channels}
        if self.mapmode.isChecked() and self.ykey and y1 and self._visible():
            self._draw_map(self._visible()[-1][1], y1, chmap)
            self.canvas.draw_idle()
            return
        if xk and y1:
            marker = "o" if self.points.isChecked() else None
            for idx, run in self._visible():
                if xk not in run.data or y1 not in run.data:
                    continue
                n = min(len(run.data[xk]), len(run.data[y1]))
                if n == 0:
                    continue
                x = np.asarray(run.data[xk][:n], float)
                y = np.asarray(run.data[y1][:n], float)
                col = style.CURVES[idx % len(style.CURVES)]
                self.ax.plot(x, y, color=col, lw=1.4, marker=marker, ms=3, label=run.label)
            self.ax.set_xlabel(chmap[xk].title if xk in chmap else xk)
            self.ax.set_ylabel(chmap[y1].title if y1 in chmap else y1)
            if y2:
                self.ax2 = self.ax.twinx()
                self._style_axes(self.ax2)
                self.ax2.grid(False)
                for idx, run in self._visible():
                    if y2 not in run.data:
                        continue
                    n = min(len(run.data[xk]), len(run.data[y2]))
                    if n == 0:
                        continue
                    self.ax2.plot(np.asarray(run.data[xk][:n]), np.asarray(run.data[y2][:n]),
                                  color=style.CURVES[idx % len(style.CURVES)], lw=1.2, ls="--", alpha=0.85)
                self.ax2.set_ylabel((chmap[y2].title if y2 in chmap else y2) + "  (kesikli)")
            try:
                if self.logx.isChecked():
                    self.ax.set_xscale("log")
                if self.logy.isChecked():
                    self.ax.set_yscale("log")
                    if self.ax2:
                        self.ax2.set_yscale("log")
            except ValueError:
                pass
            if self.legend.isChecked() and 0 < len(self._visible()) <= 15:
                leg = self.ax.legend(fontsize=8, loc="best", framealpha=0.3)
                for t in leg.get_texts():
                    t.set_color(self.c["text"])
        self.canvas.draw_idle()

    def _draw_map(self, run, zk, chmap):
        """Raster veriyi (ny × nx) ısı haritası olarak çizer; ölçüm sürerken dolmamış satırlar boş kalır."""
        xkey = self.channels[0].key
        x = np.asarray(run.data[xkey], float)
        y = np.asarray(run.data[self.ykey], float)
        z = np.asarray(run.data[zk], float)
        n = min(len(x), len(y), len(z))
        if n == 0:
            return
        if len(getattr(run, "shape", ()) or ()) == 2:
            ny, nx = run.shape
        else:
            ch = np.where(np.diff(y[:n]) != 0)[0]
            nx = int(ch[0] + 1) if len(ch) else n
            ny = int(np.ceil(n / nx))
        Z = np.full(ny * nx, np.nan)
        Z[:n] = z[:n]
        Z = Z.reshape(ny, nx)
        rows = y[:n:nx]
        dy = rows[1] - rows[0] if len(rows) > 1 else 1.0
        y0, y1 = rows[0], rows[0] + dy * (ny - 1)
        x0, x1 = x[0], x[min(nx, n) - 1]
        im = self.ax.imshow(Z, origin="lower", aspect="auto", cmap=self.cmap.currentText(), interpolation="nearest",
                            extent=[min(x0, x1), max(x0, x1), min(y0, y1), max(y0, y1)])
        cb = self.fig.colorbar(im, ax=self.ax)
        cb.set_label(chmap[zk].title if zk in chmap else zk, color=self.c["text"])
        cb.ax.tick_params(colors=self.c["text"])
        self.ax.set_xlabel(chmap[xkey].title if xkey in chmap else xkey)
        self.ax.set_ylabel(chmap[self.ykey].title if self.ykey in chmap else self.ykey)
        self.ax.grid(False)
        self.ax.set_title(run.label, fontsize=9, color=self.c["text"])

    def save_png(self, path):
        self.fig.savefig(path, dpi=200, facecolor=self.fig.get_facecolor())


# -----------------------------------------------------------------------------
# Diyaloglar
# -----------------------------------------------------------------------------
class LoopDialog(QtWidgets.QDialog):
    """Parametre döngüsü: bir parametreyi değer listesi üzerinde tarar."""

    def __init__(self, m: Measurement, parent=None, level: int = 1):
        super().__init__(parent)
        self.setWindowTitle("Parametre döngüsü ekle" + (f" — {level}. seviye (iç döngü)" if level > 1 else " — dış döngü"))
        self.m = m
        lay = QtWidgets.QFormLayout(self)
        self.cp = QtWidgets.QComboBox()
        for prm in m.params:
            if prm.kind in ("float", "int", "choice", "bool"):
                self.cp.addItem(f"{prm.label} [{prm.unit}]  ({prm.key})" if prm.unit else f"{prm.label}  ({prm.key})", prm.key)
        self.mode = QtWidgets.QComboBox()
        self.mode.addItems(["Doğrusal (başlangıç, bitiş, adım sayısı)", "Logaritmik (başlangıç, bitiş, adım sayısı)", "Liste (virgülle)"])
        self.a = QtWidgets.QLineEdit("10")
        self.b = QtWidgets.QLineEdit("300")
        self.n = QtWidgets.QSpinBox()
        self.n.setRange(1, 10000)
        self.n.setValue(5)
        self.lst = QtWidgets.QLineEdit("")
        self.lst.setPlaceholderText("ör. 2, 5, 10, 50, 100, 300   (seçenekli parametrelerde: hepsi)")
        lay.addRow("Taranacak parametre", self.cp)
        lay.addRow("Yöntem", self.mode)
        lay.addRow("Başlangıç", self.a)
        lay.addRow("Bitiş", self.b)
        lay.addRow("Adım sayısı", self.n)
        lay.addRow("Liste", self.lst)
        self.preview = QtWidgets.QLabel()
        self.preview.setObjectName("muted")
        self.preview.setWordWrap(True)
        lay.addRow("Önizleme", self.preview)
        bb = QtWidgets.QDialogButtonBox(QtWidgets.QDialogButtonBox.Ok | QtWidgets.QDialogButtonBox.Cancel)
        bb.accepted.connect(self.accept)
        bb.rejected.connect(self.reject)
        lay.addRow(bb)
        for w in (self.a, self.b, self.lst):
            w.textChanged.connect(self._upd)
        self.n.valueChanged.connect(self._upd)
        self.mode.currentIndexChanged.connect(self._upd)
        self.cp.currentIndexChanged.connect(self._upd)
        self._upd()

    def values(self):
        prm = self.m.param(self.cp.currentData())
        if prm.kind == "choice":
            if self.lst.text().strip():
                want = [s.strip() for s in self.lst.text().split(",")]
                return [c for c in prm.choices if str(c) in want]
            return list(prm.choices)
        if prm.kind == "bool":
            return [False, True]
        mode = self.mode.currentIndex()
        if mode == 2:
            vals = [float(s) for s in self.lst.text().replace(";", ",").split(",") if s.strip()]
        else:
            a, b, n = float(self.a.text()), float(self.b.text()), self.n.value()
            vals = list(np.geomspace(a, b, n)) if mode == 1 else list(np.linspace(a, b, n))
        if prm.kind == "int":
            vals = [int(round(v)) for v in vals]
        return [float(f"{v:.8g}") if isinstance(v, float) else v for v in vals]

    def _upd(self):
        try:
            v = self.values()
            self.preview.setText(", ".join(f"{x:g}" if isinstance(x, (int, float)) and not isinstance(x, bool) else str(x) for x in v[:20])
                                 + (" …" if len(v) > 20 else "") + f"   ({len(v)} koşu)")
        except Exception as ex:
            self.preview.setText(f"Hata: {ex}")

    def result_step(self):
        return self.cp.currentData(), self.values()


class EnvDialog(QtWidgets.QDialog):
    """Ortam değişkeni ayarla: sonraki ölçümlerde geçerli parametre değerleri."""

    def __init__(self, m: Measurement, current: dict, parent=None):
        super().__init__(parent)
        self.setWindowTitle("Ortam değişkeni ayarla (sonraki tüm ölçümler için)")
        lay = QtWidgets.QVBoxLayout(self)
        lay.addWidget(QtWidgets.QLabel("İşaretlediğiniz parametreler, dizide bu adımdan sonraki tüm ölçümlerde bu değerle zorlanır\n"
                                       "(ör. T = 10 K ayarla → bekle → R(H) ölç)."))
        self.table = QtWidgets.QTableWidget(0, 3)
        self.table.setHorizontalHeaderLabels(["Kullan", "Parametre", "Değer"])
        self.table.horizontalHeader().setStretchLastSection(True)
        for prm in m.params:
            if prm.kind not in ("float", "int"):
                continue
            r = self.table.rowCount()
            self.table.insertRow(r)
            chk = QtWidgets.QTableWidgetItem()
            chk.setCheckState(QtCore.Qt.Unchecked)
            self.table.setItem(r, 0, chk)
            it = QtWidgets.QTableWidgetItem(f"{prm.label} [{prm.unit}] ({prm.key})")
            it.setData(QtCore.Qt.UserRole, prm.key)
            it.setFlags(it.flags() & ~QtCore.Qt.ItemIsEditable)
            self.table.setItem(r, 1, it)
            self.table.setItem(r, 2, QtWidgets.QTableWidgetItem(_fmt(current.get(prm.key, prm.default))))
        self.table.resizeColumnsToContents()
        lay.addWidget(self.table)
        bb = QtWidgets.QDialogButtonBox(QtWidgets.QDialogButtonBox.Ok | QtWidgets.QDialogButtonBox.Cancel)
        bb.accepted.connect(self.accept)
        bb.rejected.connect(self.reject)
        lay.addWidget(bb)
        self.resize(560, 420)

    def env(self):
        out = {}
        for r in range(self.table.rowCount()):
            if self.table.item(r, 0).checkState() == QtCore.Qt.Checked:
                key = self.table.item(r, 1).data(QtCore.Qt.UserRole)
                txt = self.table.item(r, 2).text().replace(",", ".")
                out[key] = float(txt) if "." in txt or "e" in txt.lower() else int(txt)
        return out


def markdown_browser(md: str) -> QtWidgets.QTextBrowser:
    tb = QtWidgets.QTextBrowser()
    tb.setOpenExternalLinks(True)
    tb.document().setDefaultStyleSheet("pre, code { font-family: monospace; } table { border-collapse: collapse; } td, th { padding: 4px 8px; }")
    tb.setMarkdown(md)
    return tb
