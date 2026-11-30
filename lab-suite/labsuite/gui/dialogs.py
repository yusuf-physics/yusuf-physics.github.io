"""Bilgi bankası, veri görüntüleyici/analiz ve ayarlar diyalogları."""
from __future__ import annotations

import math
import os
import re

import numpy as np
from PySide6 import QtCore, QtWidgets
from scipy import optimize, signal

from ..core import registry
from ..core.storage import load_csv
from ..core.model import Ch
from ..instruments.common import loop_analysis, linfit
from .widgets import PlotPanel, markdown_browser

SECTIONS = [("Genel bakış", "md_overview"), ("Fizik & çalışma ilkesi", "physics"), ("Bileşenler", "md_components"),
            ("Kullanım kılavuzu", "manual"), ("Sorun giderme", "md_troubleshooting"), ("Sınırlar & güvenlik", "md_limits")]


def _section(inst, attr):
    v = getattr(inst, attr)
    return v() if callable(v) else (v or "_(boş)_")


class KnowledgeDialog(QtWidgets.QDialog):
    """Tüm cihazlarda arama yapılabilen bilgi bankası."""

    def __init__(self, parent=None, start_key=None):
        super().__init__(parent)
        self.setWindowTitle("Bilgi Bankası — fizik, bileşenler, kılavuzlar, sorun giderme")
        self.resize(1250, 800)
        lay = QtWidgets.QHBoxLayout(self)
        left = QtWidgets.QVBoxLayout()
        self.q = QtWidgets.QLineEdit()
        self.q.setPlaceholderText("Ara: ör. 'quench', 'Kiessig', 'Kapitza', 'ESD', 'lift-off', 'Berry'…")
        self.q.textChanged.connect(self._fill)
        self.tree = QtWidgets.QTreeWidget()
        self.tree.setHeaderHidden(True)
        self.tree.itemClicked.connect(self._show)
        left.addWidget(self.q)
        left.addWidget(self.tree, 1)
        lw = QtWidgets.QWidget()
        lw.setLayout(left)
        lw.setMaximumWidth(420)
        self.view = markdown_browser("Soldan bir cihaz ve bölüm seçin.")
        lay.addWidget(lw)
        lay.addWidget(self.view, 1)
        self._fill()
        if start_key:
            self._open(start_key, "physics")

    def _fill(self):
        t = self.q.text().strip().lower()
        self.tree.clear()
        for inst in registry.all_instruments():
            secs = []
            for title, attr in SECTIONS:
                txt = _section(inst, attr)
                if not t or t in txt.lower():
                    n = txt.lower().count(t) if t else 0
                    secs.append((title + (f"  ({n})" if n else ""), attr))
            if secs:
                top = QtWidgets.QTreeWidgetItem([f"{inst.icon} {inst.name}"])
                top.setData(0, QtCore.Qt.UserRole, (inst.key, "md_overview"))
                for title, attr in secs:
                    ch = QtWidgets.QTreeWidgetItem([title])
                    ch.setData(0, QtCore.Qt.UserRole, (inst.key, attr))
                    top.addChild(ch)
                self.tree.addTopLevelItem(top)
                if t:
                    top.setExpanded(True)

    def _open(self, key, attr):
        inst = registry.get(key)
        txt = _section(inst, attr)
        t = self.q.text().strip()
        if t and len(t) > 1:
            txt = re.sub(f"({re.escape(t)})", r"**\1**", txt, flags=re.IGNORECASE)
        self.view.setMarkdown(txt)

    def _show(self, it):
        self._open(*it.data(0, QtCore.Qt.UserRole))


class _R:
    """PlotPanel'e veri koşusu gibi davranan basit kap."""

    def __init__(self, rid, label, data):
        self.run_id, self.label, self.data = rid, label, data


FITS = ["Doğrusal", "Polinom (2. derece)", "Lorentz", "Gauss", "Üstel sönüm", "Sönümlü sinüs", "Histerezis analizi",
        "Antisimetrize (Hall)", "Simetrize (MR)", "Sayısal türev", "Tepe bulma"]


class DataViewer(QtWidgets.QDialog):
    """Kaydedilmiş CSV dosyalarını açar, çizer ve fit/analiz uygular."""

    def __init__(self, colors, parent=None):
        super().__init__(parent)
        self.setWindowTitle("Veri Görüntüleyici & Analiz")
        self.resize(1300, 820)
        self.colors = colors
        self.files = []
        lay = QtWidgets.QHBoxLayout(self)
        left = QtWidgets.QVBoxLayout()
        b = QtWidgets.QPushButton("📂 CSV dosyaları aç…")
        b.setObjectName("primary")
        b.clicked.connect(self.open_files)
        left.addWidget(b)
        self.meta = QtWidgets.QPlainTextEdit()
        self.meta.setReadOnly(True)
        left.addWidget(QtWidgets.QLabel("Meta veri (ilk dosya)"))
        left.addWidget(self.meta, 1)
        gb = QtWidgets.QGroupBox("Analiz / fit (X ve Y1 üzerinde)")
        gl = QtWidgets.QVBoxLayout(gb)
        self.cfit = QtWidgets.QComboBox()
        self.cfit.addItems(FITS)
        bf = QtWidgets.QPushButton("Uygula")
        bf.clicked.connect(self.do_fit)
        gl.addWidget(self.cfit)
        gl.addWidget(bf)
        self.out = QtWidgets.QPlainTextEdit()
        self.out.setReadOnly(True)
        gl.addWidget(self.out, 1)
        left.addWidget(gb, 1)
        lw = QtWidgets.QWidget()
        lw.setLayout(left)
        lw.setMaximumWidth(400)
        lay.addWidget(lw)
        self.plot = PlotPanel(colors)
        lay.addWidget(self.plot, 1)

    def open_files(self):
        paths, _ = QtWidgets.QFileDialog.getOpenFileNames(self, "CSV aç", "", "CSV (*.csv *.txt *.dat);;Tümü (*)")
        if paths:
            self.load(paths)

    def load(self, paths):
        self.plot.clear()
        chans = None
        for i, p in enumerate(paths):
            meta, data = load_csv(p)
            if not data:
                continue
            if chans is None:
                units = [u.strip() for u in str(meta.get("units", "")).split(",")] if "units" in meta else []
                labels = [u.strip() for u in str(meta.get("labels", "")).split(",")] if "labels" in meta else []
                keys = list(data)
                chans = [Ch(k, labels[j] if j < len(labels) else k, units[j] if j < len(units) and units[j] != "-" else "")
                         for j, k in enumerate(keys)]
                self.meta.setPlainText("\n".join(f"{k} = {v}" for k, v in meta.items()))
                self.plot.channels = chans
                ykey = None
                try:  # kayıt bir 2B harita mı? (meta veriden ölçüm tanımını bul)
                    m = registry.get(meta.get("instrument_key", "")).measurement(meta.get("measurement_key", ""))
                    if m.is_map and m.y.key in data:
                        ykey = m.y.key
                except Exception:
                    pass
                zk = keys[2] if ykey and len(keys) > 2 else (keys[1] if len(keys) > 1 else keys[0])
                self.plot.set_channels(chans, keys[0], [zk], ykey=ykey)
            run = _R(i + 1, os.path.basename(p), {k: list(v) for k, v in data.items()})
            prm = meta.get("params", {}) if isinstance(meta.get("params"), dict) else {}
            if self.plot.ykey and "nx" in prm:
                nx = int(prm["nx"])
                run.shape = (len(next(iter(data.values()))) // nx, nx)
            self.plot.add_run(run)
        self.plot.refresh()

    def _xy(self):
        runs = self.plot._visible()
        if not runs:
            raise ValueError("Önce veri açın.")
        r = runs[-1][1]
        xk, yk = self.plot.cx.currentData(), self.plot.cy1.currentData()
        return np.asarray(r.data[xk], float), np.asarray(r.data[yk], float), r

    def do_fit(self):
        try:
            x, y, r = self._xy()
            name = self.cfit.currentText()
            txt, yfit = self._fit(name, x, y)
            if yfit is not None:
                self.plot.refresh()
                o = np.argsort(x) if name not in ("Histerezis analizi",) else np.arange(len(x))
                self.plot.ax.plot(x[o], yfit[o], color=self.colors["warn"], lw=2, ls="-", label=f"fit: {name}")
                self.plot.ax.legend(fontsize=8)
                self.plot.canvas.draw_idle()
            self.out.setPlainText(f"[{r.label}]  {name}\n\n{txt}")
        except Exception as ex:
            self.out.setPlainText(f"Hata: {ex}")

    def _fit(self, name, x, y):
        if name == "Doğrusal":
            m, c, r2 = linfit(x, y)
            return f"y = {m:.6g}·x + {c:.6g}\nR² = {r2:.6f}", m * x + c
        if name == "Polinom (2. derece)":
            c = np.polyfit(x, y, 2)
            return f"y = {c[0]:.6g}x² + {c[1]:.6g}x + {c[2]:.6g}", np.polyval(c, x)
        if name in ("Lorentz", "Gauss"):
            c0 = np.median(y)
            k = int(np.argmax(np.abs(y - c0)))
            f = (lambda t, a, x0, w, c: a * w**2 / ((t - x0) ** 2 + w**2) + c) if name == "Lorentz" else \
                (lambda t, a, x0, w, c: a * np.exp(-0.5 * ((t - x0) / w) ** 2) + c)
            p, cov = optimize.curve_fit(f, x, y, p0=[y[k] - c0, x[k], (x.max() - x.min()) / 20, c0], maxfev=20000)
            e = np.sqrt(np.diag(cov))
            wname = "HWHM" if name == "Lorentz" else "σ"
            return (f"Genlik = {p[0]:.6g} ± {e[0]:.2g}\nMerkez x0 = {p[1]:.6g} ± {e[1]:.2g}\n{wname} = {abs(p[2]):.6g} ± {e[2]:.2g}\n"
                    f"FWHM = {abs(p[2]) * (2 if name == 'Lorentz' else 2.3548):.6g}\nOfset = {p[3]:.6g}"), f(x, *p)
        if name == "Üstel sönüm":
            f = lambda t, a, tau, c: a * np.exp(-(t - x.min()) / tau) + c
            p, cov = optimize.curve_fit(f, x, y, p0=[y[0] - y[-1], (x.max() - x.min()) / 3, y[-1]], maxfev=20000)
            return f"y = A·exp(−(x−x0)/τ) + c\nA = {p[0]:.6g}, τ = {p[1]:.6g} ± {np.sqrt(cov[1, 1]):.2g}, c = {p[2]:.6g}", f(x, *p)
        if name == "Sönümlü sinüs":
            yy = y - np.mean(y)
            F = np.abs(np.fft.rfft(yy))
            fr = np.fft.rfftfreq(len(x), np.mean(np.diff(x)))
            f0 = fr[np.argmax(F[1:]) + 1]
            f = lambda t, a, fq, tau, phs, c: a * np.exp(-(t - x.min()) / tau) * np.cos(2 * np.pi * fq * t + phs) + c
            p, _ = optimize.curve_fit(f, x, y, p0=[np.ptp(y) / 2, f0, (x.max() - x.min()) / 2, 0, np.mean(y)], maxfev=40000)
            return f"Frekans = {abs(p[1]):.6g} (1/x birimi), sönüm τ = {abs(p[2]):.6g}, faz = {p[3]:.3f} rad", f(x, *p)
        if name == "Histerezis analizi":
            return loop_analysis(x, y, "", "M"), None
        if name in ("Antisimetrize (Hall)", "Simetrize (MR)"):
            xs = np.linspace(-np.max(np.abs(x)), np.max(np.abs(x)), 401)
            o = np.argsort(x)
            yi = np.interp(xs, x[o], y[o])
            res = 0.5 * (yi - yi[::-1]) if name.startswith("Anti") else 0.5 * (yi + yi[::-1])
            self.plot.refresh()
            self.plot.ax.plot(xs, res, color=self.colors["warn"], lw=2, label=name)
            self.plot.canvas.draw_idle()
            m, c, r2 = linfit(xs[np.abs(xs) > 0.6 * xs.max()], res[np.abs(xs) > 0.6 * xs.max()])
            return f"{name} tamamlandı. Yüksek-x eğimi = {m:.6g} (R²={r2:.4f}), kesişim = {c:.6g}", None
        if name == "Sayısal türev":
            o = np.argsort(x)
            d = np.gradient(y[o], x[o])
            self.plot.refresh()
            ax2 = self.plot.ax.twinx()
            ax2.plot(x[o], d, color=self.colors["warn"], lw=1.5)
            ax2.set_ylabel("dy/dx", color=self.colors["warn"])
            self.plot.canvas.draw_idle()
            k = int(np.argmax(np.abs(d)))
            return f"En büyük |dy/dx| = {d[k]:.6g} @ x = {x[o][k]:.6g}", None
        if name == "Tepe bulma":
            pk, pr = signal.find_peaks(y, prominence=np.ptp(y) * 0.05)
            rows = "\n".join(f"  x = {x[i]:.6g}, y = {y[i]:.6g}" for i in pk[np.argsort(pr['prominences'])[::-1][:25]])
            return f"{len(pk)} tepe bulundu:\n{rows}", None
        return "?", None


class SettingsDialog(QtWidgets.QDialog):
    def __init__(self, settings: QtCore.QSettings, parent=None):
        super().__init__(parent)
        self.s = settings
        self.setWindowTitle("Ayarlar")
        lay = QtWidgets.QFormLayout(self)
        self.folder = QtWidgets.QLineEdit(settings.value("data_folder", os.path.join(os.path.expanduser("~"), "LabSuite_data")))
        self.speed = QtWidgets.QDoubleSpinBox()
        self.speed.setRange(0.05, 1000)
        self.speed.setDecimals(2)
        self.speed.setValue(float(settings.value("sim_speed", 1.0)))
        self.speed.setToolTip("Simülasyon hız çarpanı: 1 = gerçekçi animasyon, 50 = çok hızlı.")
        self.theme = QtWidgets.QComboBox()
        self.theme.addItems(["Koyu", "Açık"])
        self.theme.setCurrentText(settings.value("theme", "Koyu"))
        self.hw = QtWidgets.QCheckBox("Gerçek donanım sürücülerini kullan (henüz devre dışı — labsuite/drivers)")
        self.hw.setEnabled(False)
        lay.addRow("Varsayılan veri klasörü", self.folder)
        lay.addRow("Simülasyon hızı", self.speed)
        lay.addRow("Tema (yeniden başlatınca)", self.theme)
        lay.addRow(self.hw)
        bb = QtWidgets.QDialogButtonBox(QtWidgets.QDialogButtonBox.Ok | QtWidgets.QDialogButtonBox.Cancel)
        bb.accepted.connect(self._ok)
        bb.rejected.connect(self.reject)
        lay.addRow(bb)

    def _ok(self):
        self.s.setValue("data_folder", self.folder.text())
        self.s.setValue("sim_speed", self.speed.value())
        self.s.setValue("theme", self.theme.currentText())
        self.accept()
