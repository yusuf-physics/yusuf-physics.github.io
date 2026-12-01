"""GUI duman testi: sayfalar arasında gezinir, ölçüm çalıştırır, ekran görüntüsü alır (QT_QPA_PLATFORM=offscreen)."""
import os, sys, time, tempfile
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.environ.setdefault("QT_QPA_PLATFORM", "offscreen")
from PySide6 import QtCore, QtWidgets
import matplotlib; matplotlib.use("QtAgg")
from labsuite.core import registry
from labsuite.gui import style
from labsuite.gui.main_window import MainWindow
from labsuite.gui.dialogs import KnowledgeDialog, DataViewer

OUT = sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp()
app = QtWidgets.QApplication(sys.argv)
app.setStyle("Fusion"); c = style.DARK; app.setStyleSheet(style.qss(c))
s = QtCore.QSettings(os.path.join(OUT, "s.ini"), QtCore.QSettings.IniFormat)
s.setValue("data_folder", os.path.join(OUT, "data")); s.setValue("sim_speed", 50.0)
w = MainWindow(s, c); w.resize(1600, 980); w.show()

def pump(t=0.3):
    end = time.time() + t
    while time.time() < end:
        app.processEvents(); time.sleep(0.01)

def shot(name):
    pump(0.3); w.grab().save(os.path.join(OUT, name + ".png")); print("shot", name)

shot("1_home")
w.show_category("olcum"); shot("2_category")
w.show_instrument("moke"); shot("3_measurements")
w.open_workspace("moke", "loop"); ws = w.workspace
ws.add_measure()
ws.steps.append(__import__("labsuite.core.engine", fromlist=["Step"]).Step("loop", "loop", params=ws.form.values(), loop_param="Hc", loop_values=[10.0, 30.0, 60.0]))
ws._refresh_seq()
ws.run_sequence()
t0 = time.time()
while ws.busy() and time.time() - t0 < 60: pump(0.1)
pump(0.5); shot("4_workspace_moke")
print("runs:", len(ws.plot.runs), "files:", len(os.listdir(os.path.join(OUT, "data", "moke", time.strftime("%Y-%m-%d")))))
print("analysis:", ws.analysis.toPlainText()[:300])
ws.tabs.setCurrentIndex(1); shot("5_physics_tab")
ws.tabs.setCurrentIndex(3); shot("6_manual_tab")
ws.tabs.setCurrentIndex(4); shot("7_trouble_tab")

# farklı cihazlar
for ik, mk, name in [("ppms", "rh", "8_ppms_hall"), ("xrd", "xrr", "9_xrr"), ("dilution", "rabi", "10_rabi"), ("sputter", "deposition", "11_sputter"), ("vna", "kittel", "12_kittel")]:
    w.open_workspace(ik, mk); ws = w.workspace; ws.run_now()
    t0 = time.time()
    while ws.busy() and time.time() - t0 < 60: pump(0.1)
    pump(0.4); shot(name)
    if ws.worker.error: print("ERR", ik, ws.worker.error)

# iç içe döngü: transport R(B) — T ⊃ açı
from labsuite.core.engine import Step
w.open_workspace("ppms", "rh"); ws = w.workspace
base = ws.form.values(); base["points"] = 81
ws.steps = [Step("loop", "rh", params=base, loop_param="T", loop_values=[2.0, 50.0], loops=[["angle", [90.0, 45.0, 0.0]]])]
ws._refresh_seq(); ws.run_sequence(); t0 = time.time()
while ws.busy() and time.time() - t0 < 90: pump(0.1)
pump(0.4); shot("15_nested_loop"); print("nested runs:", len(ws.plot.runs))
# 2B haritalar
for ik, mk, name in [("afm", "image", "16_afm_map"), ("afm", "mfm_image", "17_mfm_map"), ("xrd", "rsm", "18_rsm"), ("raman", "ramanmap", "19_raman_map"),
                     ("kerr_microscope", "domain_image", "20_kerr_map"), ("optical_microscope", "contrast", "21_optical"), ("rga", "spectrum", "22_rga"),
                     ("dilution", "jj_switch", "23_jj"), ("transport", "ane_sse", "24_ane")]:
    w.open_workspace(ik, mk); ws = w.workspace; ws.run_now(); t0 = time.time()
    while ws.busy() and time.time() - t0 < 120: pump(0.1)
    pump(0.5); shot(name)
    if ws.worker.error: print("ERR", ik, ws.worker.error)
for ik, mk, name in [("resist_processing", "develop", "26_develop"), ("resist_processing", "strip", "27_strip"), ("oxidation", "barrier", "28_oxidation"),
                     ("plasma_cleaner", "clean", "29_plasma"), ("vacuum", "pumpdown", "30_vacuum"), ("oscilloscope", "capture", "31_scope")]:
    w.open_workspace(ik, mk); ws = w.workspace; ws.run_now(); t0 = time.time()
    while ws.busy() and time.time() - t0 < 120: pump(0.1)
    pump(0.5); shot(name)
    if ws.worker.error: print("ERR", ik, ws.worker.error)
w.show_category("destek"); shot("25_support_category")
w.show_category("litografi"); shot("32_litho_category")
kb = KnowledgeDialog(w, "dilution"); kb.q.setText("Kapitza"); kb.show(); pump(0.5); kb.grab().save(os.path.join(OUT, "13_kb.png")); kb.close()
dv = DataViewer(c, w)
import glob
files = sorted(glob.glob(os.path.join(OUT, "data", "moke", "*", "*.csv")))
dv.load(files[:4]); dv.show(); pump(0.3); dv.cfit.setCurrentText("Histerezis analizi"); dv.do_fit(); pump(0.3)
dv.grab().save(os.path.join(OUT, "14_viewer.png")); print("viewer:", dv.out.toPlainText()[:200]); dv.close()
# tüm cihazlarda çalışma alanını açabildiğimizi doğrula
for inst in registry.all_instruments():
    for m in inst.measurements:
        w.open_workspace(inst.key, m.key); pump(0.02)
print("ALL WORKSPACES OK")
w.close()
