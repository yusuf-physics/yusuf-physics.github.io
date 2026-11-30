"""Arayüz teması (koyu / açık) ve matplotlib renkleri."""

DARK = {
    "bg": "#1b1f24", "panel": "#232931", "panel2": "#2b323b", "border": "#38414c", "text": "#e7eaee", "muted": "#9aa5b1",
    "accent": "#4ea1ff", "accent2": "#7cd992", "warn": "#ffb454", "err": "#ff6b6b", "plot_bg": "#1f242b", "grid": "#3a434e",
}
LIGHT = {
    "bg": "#f4f6f8", "panel": "#ffffff", "panel2": "#eef1f4", "border": "#d0d6dd", "text": "#1d232a", "muted": "#5c6773",
    "accent": "#1f6fd1", "accent2": "#1d8a4a", "warn": "#b36b00", "err": "#c62828", "plot_bg": "#ffffff", "grid": "#dde2e8",
}
# Okunabilir, renk körlüğüne dikkat eden eğri paleti
CURVES = ["#4ea1ff", "#ff8c42", "#7cd992", "#e05fd0", "#ffd166", "#5ce1e6", "#ff6b6b", "#b39ddb", "#a1887f", "#90a4ae"]


def qss(c):
    return f"""
    QWidget {{ background: {c['bg']}; color: {c['text']}; font-size: 13px; }}
    QMainWindow, QDialog {{ background: {c['bg']}; }}
    QToolBar {{ background: {c['panel']}; border: none; border-bottom: 1px solid {c['border']}; spacing: 6px; padding: 4px; }}
    QToolBar QToolButton {{ padding: 5px 10px; border-radius: 6px; }}
    QToolBar QToolButton:hover {{ background: {c['panel2']}; }}
    QGroupBox {{ background: {c['panel']}; border: 1px solid {c['border']}; border-radius: 8px; margin-top: 14px; padding: 8px 6px 6px 6px; }}
    QGroupBox::title {{ subcontrol-origin: margin; left: 10px; padding: 0 4px; color: {c['accent']}; font-weight: 600; }}
    QLineEdit, QSpinBox, QDoubleSpinBox, QComboBox, QPlainTextEdit, QTextEdit, QListWidget, QTableWidget, QTextBrowser {{
        background: {c['panel']}; border: 1px solid {c['border']}; border-radius: 6px; padding: 4px; selection-background-color: {c['accent']}; }}
    QLineEdit:focus, QComboBox:focus, QSpinBox:focus {{ border: 1px solid {c['accent']}; }}
    QLineEdit[invalid="true"] {{ border: 1px solid {c['err']}; }}
    QPushButton {{ background: {c['panel2']}; border: 1px solid {c['border']}; border-radius: 6px; padding: 6px 12px; }}
    QPushButton:hover {{ border: 1px solid {c['accent']}; }}
    QPushButton:disabled {{ color: {c['muted']}; }}
    QPushButton#primary {{ background: {c['accent']}; color: white; border: none; font-weight: 600; }}
    QPushButton#danger {{ background: {c['err']}; color: white; border: none; font-weight: 600; }}
    QPushButton#ok {{ background: {c['accent2']}; color: #10251a; border: none; font-weight: 600; }}
    QTabWidget::pane {{ border: 1px solid {c['border']}; border-radius: 8px; top: -1px; background: {c['panel']}; }}
    QTabBar::tab {{ background: {c['panel2']}; padding: 7px 14px; border-top-left-radius: 6px; border-top-right-radius: 6px; margin-right: 2px; }}
    QTabBar::tab:selected {{ background: {c['accent']}; color: white; }}
    QProgressBar {{ background: {c['panel2']}; border: 1px solid {c['border']}; border-radius: 6px; text-align: center; height: 18px; }}
    QProgressBar::chunk {{ background: {c['accent']}; border-radius: 6px; }}
    QScrollArea {{ border: none; }}
    QSplitter::handle {{ background: {c['border']}; }}
    QLabel#h1 {{ font-size: 26px; font-weight: 700; }}
    QLabel#h2 {{ font-size: 18px; font-weight: 600; }}
    QLabel#muted {{ color: {c['muted']}; }}
    QLabel#crumb {{ color: {c['muted']}; font-size: 13px; padding-left: 8px; }}
    QLabel#readout {{ font-family: monospace; font-size: 16px; font-weight: 600; color: {c['accent2']}; }}
    QFrame#card {{ background: {c['panel']}; border: 1px solid {c['border']}; border-radius: 12px; }}
    QFrame#card:hover {{ border: 1px solid {c['accent']}; background: {c['panel2']}; }}
    QLabel#cardicon {{ font-size: 30px; background: transparent; }}
    QLabel#cardtitle {{ font-size: 16px; font-weight: 700; background: transparent; }}
    QLabel#carddesc {{ color: {c['muted']}; background: transparent; }}
    QLabel#badge {{ background: {c['panel2']}; color: {c['accent']}; border-radius: 8px; padding: 2px 8px; font-size: 11px; }}
    QListWidget::item {{ padding: 5px; }}
    QListWidget::item:selected {{ background: {c['accent']}; color: white; }}
    QHeaderView::section {{ background: {c['panel2']}; border: none; padding: 4px; }}
    QToolTip {{ background: {c['panel2']}; color: {c['text']}; border: 1px solid {c['border']}; }}
    """
