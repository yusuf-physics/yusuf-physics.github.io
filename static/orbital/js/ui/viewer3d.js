/* Three.js tabanlı genel 3B görüntüleyici (etiket katmanı, döndürme, seçim) */
(function (root) {
  'use strict';
  var AOS = root.AOS = root.AOS || {};

  function Viewer3D(container, overlay) {
    var self = this;
    this.container = container;
    this.overlay = overlay;
    this.ok = !!(root.THREE && (function () { try { var c = document.createElement('canvas'); return !!(c.getContext('webgl') || c.getContext('experimental-webgl')); } catch (e) { return false; } })());
    if (!this.ok) {
      var msg = document.createElement('div');
      msg.style.cssText = 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#ffa94d;padding:20px;text-align:center';
      msg.textContent = 'WebGL desteklenmiyor veya Three.js yüklenemedi – 3B görünüm kullanılamıyor. Diğer görünümler çalışmaya devam eder.';
      container.appendChild(msg);
      return;
    }
    var THREE = root.THREE;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.insertBefore(this.renderer.domElement, container.firstChild);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(40, 1, 0.01, 5000);
    this.camera.position.set(0, 0, 10);
    this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.scene.add(new THREE.AmbientLight(0xffffff, 0.55));
    var d1 = new THREE.DirectionalLight(0xffffff, 0.85); d1.position.set(5, 8, 10); this.scene.add(d1);
    var d2 = new THREE.DirectionalLight(0x99aaff, 0.35); d2.position.set(-8, -4, -6); this.scene.add(d2);
    this.root = new THREE.Group();
    this.scene.add(this.root);
    this.labels = [];
    this.frameCbs = [];
    this.autoRotate = true;
    this.rotSpeed = 0.15;
    this._last = performance.now();
    this._userInteracting = false;
    this.controls.addEventListener('start', function () { self._userInteracting = true; });
    this.controls.addEventListener('end', function () { self._userInteracting = false; });
    var ro = new ResizeObserver(function () { self.resize(); });
    ro.observe(container);
    this.resize();
    function loop(now) {
      requestAnimationFrame(loop);
      if (!container.offsetParent) return; // görünmüyorsa çizme
      var dt = Math.min(0.1, (now - self._last) / 1000); self._last = now;
      if (self.autoRotate && !self._userInteracting) self.root.rotation.y += self.rotSpeed * dt;
      self.frameCbs.forEach(function (cb) { cb(dt); });
      self.controls.update();
      self.renderer.render(self.scene, self.camera);
      self.updateLabels();
    }
    requestAnimationFrame(loop);
  }

  Viewer3D.prototype.resize = function () {
    if (!this.ok) return;
    var w = this.container.clientWidth, h = this.container.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  };

  Viewer3D.prototype.clear = function () {
    if (!this.ok) return;
    var r = this.root;
    while (r.children.length) {
      var c = r.children.pop();
      c.traverse(function (o) {
        if (o.geometry) o.geometry.dispose();
        if (o.material) { (Array.isArray(o.material) ? o.material : [o.material]).forEach(function (m) { m.dispose(); }); }
      });
    }
    this.clearLabels();
  };

  Viewer3D.prototype.fit = function (radius, keepDir) {
    if (!this.ok) return;
    var dist = radius / Math.sin(this.camera.fov * Math.PI / 360) * 1.05;
    var dir = keepDir ? this.camera.position.clone().sub(this.controls.target).normalize() : new root.THREE.Vector3(0.35, 0.3, 1).normalize();
    this.controls.target.set(0, 0, 0);
    this.camera.position.copy(dir.multiplyScalar(dist));
    this.camera.near = dist / 100; this.camera.far = dist * 20;
    this.camera.updateProjectionMatrix();
  };

  /** Etiket: pos → THREE.Vector3 (root koordinatlarında) */
  Viewer3D.prototype.addLabel = function (html, pos, cls) {
    var el = document.createElement('div');
    el.className = 'lbl3d ' + (cls || '');
    el.innerHTML = html;
    this.overlay.appendChild(el);
    var lab = { el: el, pos: pos };
    this.labels.push(lab);
    return lab;
  };
  Viewer3D.prototype.clearLabels = function () {
    this.labels.forEach(function (l) { l.el.remove(); });
    this.labels = [];
  };
  Viewer3D.prototype.updateLabels = function () {
    if (!this.labels.length) return;
    var THREE = root.THREE;
    var w = this.container.clientWidth, h = this.container.clientHeight;
    this.root.updateMatrixWorld();
    var v = new THREE.Vector3();
    for (var i = 0; i < this.labels.length; i++) {
      var l = this.labels[i];
      v.copy(l.pos).applyMatrix4(this.root.matrixWorld).project(this.camera);
      if (v.z > 1 || l.hidden) { l.el.style.display = 'none'; continue; }
      l.el.style.display = '';
      l.el.style.left = ((v.x + 1) / 2 * w) + 'px';
      l.el.style.top = ((1 - v.y) / 2 * h) + 'px';
    }
  };

  Viewer3D.prototype.pick = function (evt, objects) {
    if (!this.ok) return null;
    var THREE = root.THREE;
    var rect = this.renderer.domElement.getBoundingClientRect();
    var m = new THREE.Vector2(((evt.clientX - rect.left) / rect.width) * 2 - 1, -((evt.clientY - rect.top) / rect.height) * 2 + 1);
    var rc = new THREE.Raycaster();
    rc.setFromCamera(m, this.camera);
    var hits = rc.intersectObjects(objects, false);
    return hits.length ? hits[0].object : null;
  };

  /** Basit "tıklama" algılama (sürüklemeden ayırt eder) */
  Viewer3D.prototype.onClick = function (cb) {
    if (!this.ok) return;
    var el = this.renderer.domElement, down = null;
    el.addEventListener('pointerdown', function (e) { down = [e.clientX, e.clientY]; });
    el.addEventListener('pointerup', function (e) {
      if (down && Math.abs(e.clientX - down[0]) + Math.abs(e.clientY - down[1]) < 5) cb(e);
      down = null;
    });
  };

  AOS.Viewer3D = Viewer3D;
})(typeof window !== 'undefined' ? window : globalThis);
