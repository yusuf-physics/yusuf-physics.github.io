"""Cihaz çalışma alanı: parametreler, ölçüm dizisi, kayıt yeri, canlı grafik, log ve bilgi sekmeleri."""
from __future__ import annotations

import json
import os
import time

import numpy as np
from PySide6 import QtCore, QtGui, QtWidgets

from ..core.model import Instrument, Measurement
from ..core.engine import SequenceRunner, Step, STEP_TYPES
from .widgets import ParamForm, PlotPanel, LoopDialog, EnvDialog, markdown_browser


class Worker(QtCore.QThread):
    log = QtCore.Signal(str)
    run_started = QtCore.Signal(object)
    run_finished = QtCore.Signal(object)
    progress = QtCore.Signal(float)
    point = QtCore.Signal(object, object)

    def __init__(self, inst, steps, save, speed):
        super().__init__()
        self.runner = SequenceRunner(inst, steps, save, simulate=True, speed=speed,
                                     on_log=self.log.emit, on_run_start=self.run_started.emit,
                                     on_point=self._pt, on_run_end=self.run_finished.emit,
                                     on_progress=self.progress.emit)
        self._last = 0.0
        self.error = ""

    def _pt(self, run, row):
        now = time.time()
        if now - self._last > 0.05:  # GUI'yi boğmamak için seyrek bildirim
            self._last = now
            self.point.emit(run, row)

    def run(self):
        try:
            self.runner.run()
        except Exception as ex:  # noqa
            import traceback
            self.error = traceback.format_exc()
            self.log.emit(f"HATA: {ex}")


class Workspace(QtWidgets.QWidget):
    status = QtCore.Signal(str)

    def __init__(self, inst: Instrument, meas_key: str, settings: QtCore.QSettings, colors: dict, parent=None):
        super().__init__(parent)
        self.inst, self.settings, self.colors = inst, settings, colors
        self.worker: Worker | None = None
        self.steps: list[Step] = []
        self.current_run = None
        self.t_start = 0.0

        tabs = QtWidgets.QTabWidget()
        tabs.addTab(self._control_tab(), "🎛️ Kontrol && Ölçüm")
        tabs.addTab(markdown_browser(inst.physics or "_Fizik açıklaması henüz eklenmedi._"), "📘 Fizik && Çalışma İlkesi")
        tabs.addTab(markdown_browser(inst.md_components()), "🧩 Bileşenler")
        tabs.addTab(markdown_browser(inst.manual or "_Kılavuz henüz eklenmedi._"), "📖 Kullanım Kılavuzu")
        tabs.addTab(markdown_browser(inst.md_troubleshooting()), "🛠️ Sorun Giderme")
        tabs.addTab(markdown_browser(inst.md_limits()), "⚠️ Sınırlar && Güvenlik")
        tabs.addTab(markdown_browser(inst.md_overview()), "ℹ️ Genel Bakış")
        lay = QtWidgets.QVBoxLayout(self)
        lay.setContentsMargins(6, 6, 6, 6)
        lay.addWidget(tabs)
        self.tabs = tabs

        i = self.cmeas.findData(meas_key)
        self.cmeas.setCurrentIndex(max(i, 0))
        self._on_meas_changed()
        self.timer = QtCore.QTimer(self)
        self.timer.timeout.connect(self._tick)

    # ------------------------------------------------------------------ UI
    def _control_tab(self):
        w = QtWidgets.QWidget()
        split = QtWidgets.QSplitter(QtCore.Qt.Horizontal)

        # ---- Sol: ölçüm seçimi + parametreler
        left = QtWidgets.QWidget()
        ll = QtWidgets.QVBoxLayout(left)
        ll.setContentsMargins(4, 4, 4, 4)
        gb = QtWidgets.QGroupBox("1 · Ölçüm / proses")
        gl = QtWidgets.QVBoxLayout(gb)
        self.cmeas = QtWidgets.QComboBox()
        for m in self.inst.measurements:
            self.cmeas.addItem(f"{m.name}   ·  {m.kind}", m.key)
        self.cmeas.currentIndexChanged.connect(self._on_meas_changed)
        self.mdesc = QtWidgets.QLabel()
        self.mdesc.setWordWrap(True)
        self.mdesc.setObjectName("muted")
        gl.addWidget(self.cmeas)
        gl.addWidget(self.mdesc)
        ll.addWidget(gb)

        gp = QtWidgets.QGroupBox("2 · Parametreler (üzerine gelince açıklama)")
        gpl = QtWidgets.QVBoxLayout(gp)
        self.form = ParamForm()
        sc = QtWidgets.QScrollArea()
        sc.setWidgetResizable(True)
        sc.setHorizontalScrollBarPolicy(QtCore.Qt.ScrollBarAlwaysOff)
        sc.setWidget(self.form)
        gpl.addWidget(sc, 1)
        rowb = QtWidgets.QHBoxLayout()
        b_reset = QtWidgets.QPushButton("Varsayılanlar")
        b_reset.clicked.connect(self.form.reset)
        self.b_now = QtWidgets.QPushButton("▶ Hemen ölç")
        self.b_now.setObjectName("primary")
        self.b_now.setToolTip("Bu parametrelerle tek ölçüm çalıştırır (diziyi değiştirmez).")
        self.b_now.clicked.connect(self.run_now)
        rowb.addWidget(b_reset)
        rowb.addStretch(1)
        rowb.addWidget(self.b_now)
        gpl.addLayout(rowb)
        ll.addWidget(gp, 1)
        left.setMinimumWidth(360)
        left.setMaximumWidth(520)
        split.addWidget(left)

        # ---- Orta: dizi + kayıt
        mid = QtWidgets.QWidget()
        ml = QtWidgets.QVBoxLayout(mid)
        ml.setContentsMargins(4, 4, 4, 4)
        gs = QtWidgets.QGroupBox("3 · Ölçüm dizisi (adımlar)")
        gsl = QtWidgets.QVBoxLayout(gs)
        add = QtWidgets.QGridLayout()
        btns = [("＋ Ölçüm adımı", self.add_measure, "Formdaki parametrelerle bir ölçüm adımı ekler."),
                ("⟳ Parametre döngüsü", self.add_loop, "Bir parametreyi değer listesinde tarayıp her değer için ölçer (eğri ailesi)."),
                ("⚙ Ortam ayarla", self.add_env, "Sonraki ölçümler için T, B, açı gibi değerleri sabitler."),
                ("⏱ Bekle", self.add_wait, "Termal denge vb. için bekleme."),
                ("✎ Not", self.add_note, "Log'a not düşer.")]
        for i, (t, fn, tip) in enumerate(btns):
            b = QtWidgets.QPushButton(t)
            b.setToolTip(tip)
            b.clicked.connect(fn)
            add.addWidget(b, i // 2, i % 2)
        gsl.addLayout(add)
        self.seq = QtWidgets.QListWidget()
        self.seq.setDragDropMode(QtWidgets.QAbstractItemView.InternalMove)
        self.seq.model().rowsMoved.connect(self._reorder_from_list)
        self.seq.itemDoubleClicked.connect(self._load_step)
        self.seq.itemChanged.connect(self._toggle_step)
        self.seq.setWordWrap(True)
        self.seq.setToolTip("Çift tık: adımı forma yükle · sürükle-bırak: sırala · onay kutusu: adımı etkin/devre dışı")
        gsl.addWidget(self.seq, 1)
        edit = QtWidgets.QGridLayout()
        for i, (t, fn, tip) in enumerate((("↑ Yukarı", lambda: self._move(-1), ""), ("↓ Aşağı", lambda: self._move(1), ""),
                                          ("Kopyala", self._dup, ""), ("Sil", self._del, ""),
                                          ("Adımı güncelle", self._update_step, "Çift tıklayıp forma yüklediğiniz adımı formdaki değerlerle günceller."),
                                          ("Temizle", self._clear_seq, "Tüm adımları siler."))):
            b = QtWidgets.QPushButton(t)
            b.setToolTip(tip)
            b.clicked.connect(fn)
            edit.addWidget(b, i // 3, i % 3)
        gsl.addLayout(edit)
        io = QtWidgets.QHBoxLayout()
        b_s = QtWidgets.QPushButton("Diziyi kaydet…")
        b_s.clicked.connect(self.save_sequence)
        b_l = QtWidgets.QPushButton("Dizi yükle…")
        b_l.clicked.connect(self.load_sequence)
        io.addWidget(b_s)
        io.addWidget(b_l)
        io.addStretch(1)
        self.est = QtWidgets.QLabel("")
        self.est.setObjectName("muted")
        io.addWidget(self.est)
        gsl.addLayout(io)
        ml.addWidget(gs, 1)

        gk = QtWidgets.QGroupBox("4 · Kayıt yeri ve meta veri")
        kl = QtWidgets.QFormLayout(gk)
        self.folder = QtWidgets.QLineEdit(self.settings.value("data_folder", os.path.join(os.path.expanduser("~"), "LabSuite_data")))
        bf = QtWidgets.QPushButton("Gözat…")
        bf.clicked.connect(self._browse)
        fr = QtWidgets.QHBoxLayout()
        fr.addWidget(self.folder, 1)
        fr.addWidget(bf)
        frw = QtWidgets.QWidget()
        frw.setLayout(fr)
        fr.setContentsMargins(0, 0, 0, 0)
        self.sample = QtWidgets.QLineEdit(self.settings.value("sample", "numune1"))
        self.operator = QtWidgets.QLineEdit(self.settings.value("operator", ""))
        self.comment = QtWidgets.QLineEdit("")
        self.autosave = QtWidgets.QCheckBox("Her koşuyu otomatik kaydet (CSV + JSON)")
        self.autosave.setChecked(True)
        self.subfolder = QtWidgets.QCheckBox("Cihaz/tarih alt klasörü oluştur")
        self.subfolder.setChecked(True)
        kl.addRow("Klasör", frw)
        kl.addRow("Numune adı", self.sample)
        kl.addRow("Operatör", self.operator)
        kl.addRow("Yorum", self.comment)
        kl.addRow(self.autosave)
        kl.addRow(self.subfolder)
        ml.addWidget(gk)

        runrow = QtWidgets.QHBoxLayout()
        self.b_run = QtWidgets.QPushButton("▶▶ Diziyi çalıştır")
        self.b_run.setObjectName("ok")
        self.b_run.clicked.connect(self.run_sequence)
        self.b_pause = QtWidgets.QPushButton("⏸ Duraklat")
        self.b_pause.setCheckable(True)
        self.b_pause.setEnabled(False)
        self.b_pause.toggled.connect(self._pause)
        self.b_stop = QtWidgets.QPushButton("■ Durdur")
        self.b_stop.setObjectName("danger")
        self.b_stop.setEnabled(False)
        self.b_stop.clicked.connect(self.stop)
        runrow.addWidget(self.b_run, 2)
        runrow.addWidget(self.b_pause, 1)
        runrow.addWidget(self.b_stop, 1)
        ml.addLayout(runrow)
        self.prog = QtWidgets.QProgressBar()
        self.prog.setRange(0, 1000)
        self.eta = QtWidgets.QLabel("Hazır — SİMÜLASYON modu (cihaz bağlı değil)")
        self.eta.setObjectName("muted")
        ml.addWidget(self.prog)
        ml.addWidget(self.eta)
        mid.setMinimumWidth(320)
        mid.setMaximumWidth(470)
        split.addWidget(mid)

        # ---- Sağ: canlı okumalar + grafik + log/analiz/tablo
        right = QtWidgets.QWidget()
        rl = QtWidgets.QVBoxLayout(right)
        rl.setContentsMargins(4, 4, 4, 4)
        self.readout_box = QtWidgets.QGroupBox("Canlı okumalar")
        self.readout_grid = QtWidgets.QGridLayout(self.readout_box)
        self.readouts: dict[str, QtWidgets.QLabel] = {}
        rl.addWidget(self.readout_box)
        vs = QtWidgets.QSplitter(QtCore.Qt.Vertical)
        gplot = QtWidgets.QGroupBox("5 · Veri grafiği")
        gpl2 = QtWidgets.QVBoxLayout(gplot)
        self.plot = PlotPanel(self.colors)
        gpl2.addWidget(self.plot)
        prow = QtWidgets.QHBoxLayout()
        b_png = QtWidgets.QPushButton("Grafiği PNG kaydet…")
        b_png.clicked.connect(self._save_png)
        b_exp = QtWidgets.QPushButton("Seçili koşuyu CSV dışa aktar…")
        b_exp.clicked.connect(self._export_csv)
        prow.addStretch(1)
        prow.addWidget(b_exp)
        prow.addWidget(b_png)
        gpl2.addLayout(prow)
        vs.addWidget(gplot)
        bt = QtWidgets.QTabWidget()
        self.log = QtWidgets.QPlainTextEdit()
        self.log.setReadOnly(True)
        self.log.setMaximumBlockCount(5000)
        self.analysis = QtWidgets.QPlainTextEdit()
        self.analysis.setReadOnly(True)
        self.table = QtWidgets.QTableWidget()
        bt.addTab(self.log, "Log")
        bt.addTab(self.analysis, "Otomatik analiz")
        bt.addTab(self.table, "Veri tablosu (son koşu)")
        vs.addWidget(bt)
        vs.setSizes([620, 220])
        rl.addWidget(vs, 1)
        split.addWidget(right)

        split.setSizes([400, 400, 1100])
        split.setStretchFactor(2, 1)
        lay = QtWidgets.QVBoxLayout(w)
        lay.setContentsMargins(0, 0, 0, 0)
        lay.addWidget(split)
        return w

    # ------------------------------------------------------------ helpers
    def meas(self) -> Measurement:
        return self.inst.measurement(self.cmeas.currentData())

    def _on_meas_changed(self):
        m = self.meas()
        self.mdesc.setText(m.description + (f"\n\nİpucu: {m.notes}" if m.notes else ""))
        self.form.set_measurement(m)
        self.plot.set_channels(m.all_channels(), m.x.key, m.plot_y, m.logy, ykey=m.y.key if m.is_map else None)
        while self.readout_grid.count():
            it = self.readout_grid.takeAt(0)
            wdg = it.widget()
            if wdg is not None:
                wdg.hide()
                wdg.setParent(None)
                wdg.deleteLater()
        self.readouts.clear()
        for i, ch in enumerate(m.all_channels()[:8]):
            box = QtWidgets.QVBoxLayout()
            name = QtWidgets.QLabel(ch.title)
            name.setObjectName("muted")
            val = QtWidgets.QLabel("—")
            val.setObjectName("readout")
            cell = QtWidgets.QWidget()
            cl = QtWidgets.QVBoxLayout(cell)
            cl.setContentsMargins(4, 0, 4, 0)
            cl.addWidget(name)
            cl.addWidget(val)
            self.readout_grid.addWidget(cell, i // 4, i % 4)
            self.readouts[ch.key] = val
        self._update_estimate()

    def _logmsg(self, s):
        self.log.appendPlainText(time.strftime("[%H:%M:%S] ") + s)

    def _browse(self):
        d = QtWidgets.QFileDialog.getExistingDirectory(self, "Kayıt klasörü", self.folder.text())
        if d:
            self.folder.setText(d)

    def _save_cfg(self):
        folder = self.folder.text().strip() or "data"
        if self.subfolder.isChecked():
            folder = os.path.join(folder, self.inst.key, time.strftime("%Y-%m-%d"))
        self.settings.setValue("data_folder", self.folder.text())
        self.settings.setValue("sample", self.sample.text())
        self.settings.setValue("operator", self.operator.text())
        return {"enabled": self.autosave.isChecked(), "folder": folder, "sample": self.sample.text(),
                "operator": self.operator.text(), "comment": self.comment.text()}

    # ------------------------------------------------------------ sequence
    def _form_params(self):
        try:
            return self.form.values()
        except ValueError as ex:
            QtWidgets.QMessageBox.warning(self, "Geçersiz parametre", str(ex))
            return None

    def _refresh_seq(self):
        self.seq.blockSignals(True)
        self.seq.clear()
        for i, st in enumerate(self.steps, 1):
            it = QtWidgets.QListWidgetItem(f"{i}. {st.describe(self.inst)}")
            it.setFlags(it.flags() | QtCore.Qt.ItemIsUserCheckable)
            it.setCheckState(QtCore.Qt.Checked if st.enabled else QtCore.Qt.Unchecked)
            it.setData(QtCore.Qt.UserRole, i - 1)
            if st.type in ("measure", "loop"):
                diff = {k: v for k, v in st.params.items() if self.inst.measurement(st.measurement).param(k) and
                        v != self.inst.measurement(st.measurement).param(k).default}
                it.setToolTip("Varsayılandan farklı parametreler:\n" + "\n".join(f"  {k} = {v}" for k, v in diff.items()) if diff else "Varsayılan parametreler")
            self.seq.addItem(it)
        self.seq.blockSignals(False)
        self._update_estimate()

    def _update_estimate(self):
        try:
            r = SequenceRunner(self.inst, self.steps, {"enabled": False})
            plan = r._plan()
            npts = sum(m.npoints(p) for m, p, _ in plan)
            self.est.setText(f"{len(plan)} koşu · {npts} nokta")
        except Exception:
            self.est.setText("")

    def add_measure(self):
        p = self._form_params()
        if p is None:
            return
        self.steps.append(Step("measure", self.meas().key, params=p))
        self._refresh_seq()

    def add_loop(self):
        p = self._form_params()
        if p is None:
            return
        loops = []
        while len(loops) < 4:
            dlg = LoopDialog(self.meas(), self, level=len(loops) + 1)
            if dlg.exec() != QtWidgets.QDialog.Accepted:
                break
            try:
                loops.append(dlg.result_step())
            except Exception as ex:
                QtWidgets.QMessageBox.warning(self, "Döngü", str(ex))
                return
            r = QtWidgets.QMessageBox.question(
                self, "İç içe döngü", f"{len(loops)}. döngü eklendi ({loops[-1][0]}).\n"
                "Bunun İÇİNE bir döngü daha eklemek ister misiniz? (ör. her T için açı taraması)")
            if r != QtWidgets.QMessageBox.Yes:
                break
        if loops:
            (k0, v0), rest = loops[0], loops[1:]
            self.steps.append(Step("loop", self.meas().key, params=p, loop_param=k0, loop_values=v0, loops=[list(x) for x in rest]))
            self._refresh_seq()

    def add_env(self):
        dlg = EnvDialog(self.meas(), self.form.values(strict=False), self)
        if dlg.exec() == QtWidgets.QDialog.Accepted:
            try:
                env = dlg.env()
            except ValueError as ex:
                QtWidgets.QMessageBox.warning(self, "Ortam", str(ex))
                return
            if env:
                self.steps.append(Step("set", env=env))
                self._refresh_seq()

    def add_wait(self):
        s, ok = QtWidgets.QInputDialog.getDouble(self, "Bekle", "Bekleme süresi (s):\n(simülasyonda hız çarpanıyla kısalır)", 60.0, 0, 1e6, 1)
        if ok:
            self.steps.append(Step("wait", seconds=s))
            self._refresh_seq()

    def add_note(self):
        t, ok = QtWidgets.QInputDialog.getText(self, "Not", "Log'a yazılacak not:")
        if ok and t:
            self.steps.append(Step("note", text=t))
            self._refresh_seq()

    def _sel(self):
        r = self.seq.currentRow()
        return r if 0 <= r < len(self.steps) else None

    def _move(self, d):
        i = self._sel()
        if i is None:
            return
        j = i + d
        if 0 <= j < len(self.steps):
            self.steps[i], self.steps[j] = self.steps[j], self.steps[i]
            self._refresh_seq()
            self.seq.setCurrentRow(j)

    def _reorder_from_list(self, *_):
        order = [self.seq.item(i).data(QtCore.Qt.UserRole) for i in range(self.seq.count())]
        self.steps = [self.steps[k] for k in order]
        self._refresh_seq()

    def _dup(self):
        i = self._sel()
        if i is not None:
            self.steps.insert(i + 1, Step.from_dict(json.loads(json.dumps(self.steps[i].to_dict()))))
            self._refresh_seq()

    def _del(self):
        i = self._sel()
        if i is not None:
            del self.steps[i]
            self._refresh_seq()

    def _clear_seq(self):
        self.steps.clear()
        self._refresh_seq()

    def _toggle_step(self, it):
        i = it.data(QtCore.Qt.UserRole)
        if i is not None and i < len(self.steps):
            self.steps[i].enabled = it.checkState() == QtCore.Qt.Checked

    def _load_step(self, it):
        st = self.steps[it.data(QtCore.Qt.UserRole)]
        if st.type in ("measure", "loop"):
            self.cmeas.setCurrentIndex(self.cmeas.findData(st.measurement))
            self.form.set_values(st.params)
            self._logmsg(f"Adım {it.data(QtCore.Qt.UserRole) + 1} forma yüklendi — değiştirip 'Adımı güncelle'ye basın.")

    def _update_step(self):
        i = self._sel()
        if i is None or self.steps[i].type not in ("measure", "loop"):
            return
        p = self._form_params()
        if p is None:
            return
        self.steps[i].measurement = self.meas().key
        self.steps[i].params = p
        self._refresh_seq()
        self.seq.setCurrentRow(i)

    def save_sequence(self):
        path, _ = QtWidgets.QFileDialog.getSaveFileName(self, "Diziyi kaydet", f"{self.inst.key}_dizi.json", "JSON (*.json)")
        if path:
            with open(path, "w", encoding="utf-8") as f:
                json.dump({"instrument": self.inst.key, "steps": [s.to_dict() for s in self.steps]}, f, ensure_ascii=False, indent=2)
            self._logmsg(f"Dizi kaydedildi: {path}")

    def load_sequence(self):
        path, _ = QtWidgets.QFileDialog.getOpenFileName(self, "Dizi yükle", "", "JSON (*.json)")
        if not path:
            return
        with open(path, encoding="utf-8") as f:
            d = json.load(f)
        if d.get("instrument") != self.inst.key:
            QtWidgets.QMessageBox.warning(self, "Dizi", f"Bu dizi başka bir cihaz için: {d.get('instrument')}")
            return
        self.steps = [Step.from_dict(s) for s in d["steps"]]
        self._refresh_seq()

    # ------------------------------------------------------------ running
    def run_now(self):
        p = self._form_params()
        if p is None:
            return
        self._start([Step("measure", self.meas().key, params=p)])

    def run_sequence(self):
        if not self.steps:
            QtWidgets.QMessageBox.information(self, "Dizi boş", "Önce '＋ Ölçüm adımı' veya '⟳ Parametre döngüsü' ile adım ekleyin\n(ya da 'Hemen ölç' kullanın).")
            return
        self._start(list(self.steps))

    def _start(self, steps):
        if self.worker and self.worker.isRunning():
            return
        save = self._save_cfg()
        speed = float(self.settings.value("sim_speed", 1.0))
        self.worker = Worker(self.inst, steps, save, speed)
        errs = self.worker.runner.validate()
        if errs:
            QtWidgets.QMessageBox.warning(self, "Parametre sınırları", "\n".join(errs[:20]))
            return
        w = self.worker
        w.log.connect(self._logmsg)
        w.run_started.connect(self._on_run_start)
        w.run_finished.connect(self._on_run_end)
        w.progress.connect(lambda f: self.prog.setValue(int(f * 1000)))
        w.point.connect(self._on_point)
        w.finished.connect(self._on_done)
        self.b_run.setEnabled(False)
        self.b_now.setEnabled(False)
        self.b_stop.setEnabled(True)
        self.b_pause.setEnabled(True)
        self.t_start = time.time()
        self.timer.start(120)
        self.status.emit(f"{self.inst.name}: ölçüm çalışıyor…")
        w.start()

    def _pause(self, on):
        if self.worker:
            self.worker.runner.pause(on)
            self.b_pause.setText("▶ Devam" if on else "⏸ Duraklat")

    def stop(self):
        if self.worker:
            self.worker.runner.stop()

    def _on_run_start(self, run):
        self.current_run = run
        if run.measurement.key != self.meas().key:
            self.cmeas.blockSignals(True)
            self.cmeas.setCurrentIndex(self.cmeas.findData(run.measurement.key))
            self.cmeas.blockSignals(False)
            m = run.measurement
            self.plot.set_channels(m.all_channels(), m.x.key, m.plot_y, m.logy, ykey=m.y.key if m.is_map else None)
        self.plot.add_run(run)

    def _on_point(self, run, row):
        for k, v in row.items():
            if k in self.readouts:
                self.readouts[k].setText(f"{v:.6g}")

    def _on_run_end(self, run):
        if run.analysis:
            self.analysis.appendPlainText(f"── {run.label} ──\n{run.analysis}\n")
        self.plot.refresh()
        self._fill_table(run)

    def _tick(self):
        self.plot.refresh()
        el = time.time() - self.t_start
        f = self.prog.value() / 1000
        eta = el * (1 - f) / f if f > 0.01 else 0
        self.eta.setText(f"Geçen {el:.1f} s · kalan ~{eta:.1f} s · {self.current_run.label if self.current_run else ''}")

    def _on_done(self):
        self.timer.stop()
        self.plot.refresh()
        self.b_run.setEnabled(True)
        self.b_now.setEnabled(True)
        self.b_stop.setEnabled(False)
        self.b_pause.setChecked(False)
        self.b_pause.setEnabled(False)
        if self.worker and self.worker.error:
            QtWidgets.QMessageBox.critical(self, "Hata", self.worker.error[-2000:])
        self.eta.setText(f"Tamamlandı ({time.time() - self.t_start:.1f} s). Dosyalar: {self._save_cfg()['folder'] if self.autosave.isChecked() else 'kaydedilmedi'}")
        self.status.emit("Hazır")

    def _fill_table(self, run):
        keys = list(run.data.keys())
        n = len(run.data[keys[0]]) if keys else 0
        rows = min(n, 500)
        self.table.clear()
        self.table.setColumnCount(len(keys))
        self.table.setRowCount(rows)
        chmap = {c.key: c for c in run.measurement.all_channels()}
        self.table.setHorizontalHeaderLabels([chmap[k].title if k in chmap else k for k in keys])
        for r in range(rows):
            for c, k in enumerate(keys):
                self.table.setItem(r, c, QtWidgets.QTableWidgetItem(f"{run.data[k][n - rows + r]:.6g}"))

    def _save_png(self):
        path, _ = QtWidgets.QFileDialog.getSaveFileName(self, "Grafiği kaydet", f"{self.inst.key}.png", "PNG (*.png);;PDF (*.pdf);;SVG (*.svg)")
        if path:
            self.plot.save_png(path)

    def _export_csv(self):
        it = self.plot.runlist.currentItem()
        runs = {r.run_id: r for r in self.plot.runs}
        run = runs.get(it.data(QtCore.Qt.UserRole)) if it else (self.plot.runs[-1] if self.plot.runs else None)
        if not run:
            return
        path, _ = QtWidgets.QFileDialog.getSaveFileName(self, "CSV dışa aktar", f"{self.inst.key}_{run.measurement.key}.csv", "CSV (*.csv)")
        if path:
            keys = list(run.data)
            arr = np.column_stack([np.asarray(run.data[k]) for k in keys])
            np.savetxt(path, arr, delimiter=",", header=",".join(keys), comments="")

    def busy(self):
        return bool(self.worker and self.worker.isRunning())
