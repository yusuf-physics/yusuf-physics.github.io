"""Uygulama giriş noktası:  python -m labsuite   veya   python run.py"""
from __future__ import annotations

import sys


def main(argv=None):
    from PySide6 import QtCore, QtGui, QtWidgets
    import matplotlib
    matplotlib.use("QtAgg")

    from .core import registry
    from .gui import style
    from .gui.main_window import MainWindow

    QtWidgets.QApplication.setHighDpiScaleFactorRoundingPolicy(QtCore.Qt.HighDpiScaleFactorRoundingPolicy.PassThrough)
    app = QtWidgets.QApplication(argv or sys.argv)
    app.setApplicationName("LabSuite")
    app.setOrganizationName("QuantumMetrologyLab")
    app.setStyle("Fusion")
    settings = QtCore.QSettings("QuantumMetrologyLab", "LabSuite")
    colors = style.LIGHT if settings.value("theme", "Koyu") == "Açık" else style.DARK
    app.setStyleSheet(style.qss(colors))
    registry.load_all()
    w = MainWindow(settings, colors)
    w.show()
    return app.exec()


if __name__ == "__main__":
    sys.exit(main())
