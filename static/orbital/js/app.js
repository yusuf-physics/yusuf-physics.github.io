/* Uygulama girişi: sekme yönetimi ve başlatma */
(function (root) {
  'use strict';
  var AOS = root.AOS = root.AOS || {};

  AOS.showTab = function (name) {
    document.querySelectorAll('#tabs button').forEach(function (b) { b.classList.toggle('active', b.dataset.tab === name); });
    document.querySelectorAll('.tab-page').forEach(function (p) { p.classList.toggle('active', p.id === 'page-' + name); });
    if (history.replaceState) history.replaceState(null, '', '#' + name);
    // gizliyken boyutlanamayan grafikleri yenile
    setTimeout(function () {
      if (name === 'atom' && AOS.AtomTab) AOS.AtomTab.render();
      if (name === 'molecule' && AOS.MoleculeTab) AOS.MoleculeTab.refresh();
      if (name === 'periodic' && AOS.PeriodicTab) AOS.PeriodicTab.refresh();
    }, 30);
  };

  function start() {
    AOS.initElements();
    document.querySelectorAll('#tabs button').forEach(function (b) {
      b.addEventListener('click', function () { AOS.showTab(b.dataset.tab); });
    });
    document.getElementById('theory-content').innerHTML = AOS.THEORY_HTML;
    var steps = [['Atom', AOS.AtomTab], ['Molekül', AOS.MoleculeTab], ['Periyodik', AOS.PeriodicTab]];
    steps.forEach(function (s) {
      try { s[1].init(); } catch (e) { console.error(s[0] + ' sekmesi başlatılamadı:', e); }
    });
    var h = (location.hash || '').replace('#', '');
    if (['atom', 'molecule', 'periodic', 'theory'].indexOf(h) >= 0) AOS.showTab(h);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})(typeof window !== 'undefined' ? window : globalThis);
