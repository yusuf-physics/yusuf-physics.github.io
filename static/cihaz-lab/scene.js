// 3 boyutlu sahne: kamera, sürükleme, seçme. Atölye ve serbest tezgah aynı sahneyi kullanır.
// Sayfa kaydırılabiliyorsa tekerlek sayfayı kaydırır, Ctrl + tekerlek yakınlaştırır
const kayar = () => document.documentElement.scrollHeight > innerHeight + 4;
const G3 = {
  ok: false, root: null, th: .6, ph: 1.25, d: 12, tg: null, objs: {}, anims: [], on: {}, still: matchMedia('(prefers-reduced-motion:reduce)').matches,
  init(cv) {
    if (!window.THREE) return; try { this.r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }) } catch (e) { return }
    this.cv = cv; this.ok = true; mats(); const r = this.r; r.outputEncoding = THREE.sRGBEncoding; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    const s = this.s = new THREE.Scene(); this.c = new THREE.PerspectiveCamera(38, 1, .1, 100); this.tg = new THREE.Vector3(0, 2, 0);
    // yansıma için küçük ışık odası
    const e = new THREE.Scene(), lp = (w, h, x, y, z, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k * .96, k * .88), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m) }; e.background = new THREE.Color(.035, .075, .08); lp(7, 2.5, 0, 7, 0, 6); lp(2, 7, 7, 2, 3, 4); lp(2, 7, -7, 1, 4, 2.5); lp(6, 1.5, 0, 1, -8, 2); lp(12, 12, 0, -6, 0, .04);
    s.environment = new THREE.PMREMGenerator(r).fromScene(e, .03).texture;
    const L1 = new THREE.DirectionalLight(0xfff0d8, 2.1); L1.position.set(5, 11, 7); L1.castShadow = true; L1.shadow.mapSize.set(1024, 1024); Object.assign(L1.shadow.camera, { left: -7, right: 7, top: 9, bottom: -7, far: 30 }); L1.shadow.bias = -.0006; L1.shadow.normalBias = .03; s.add(L1, new THREE.HemisphereLight(0xcdeef0, 0x0a2a2e, .5));
    const fl = new THREE.Mesh(new THREE.CircleGeometry(9, 64), new THREE.MeshStandardMaterial({ color: new THREE.Color(0x174c53).convertSRGBToLinear(), roughness: .9, metalness: 0 })); fl.rotation.x = -Math.PI / 2; fl.position.y = -.16; fl.receiveShadow = true; s.add(fl); this.floor = fl;
    this.root = new THREE.Group(); s.add(this.root); this.gm = new THREE.MeshBasicMaterial({ color: 0xff9a5c, transparent: true, opacity: .32, depthWrite: false }); this.ray = new THREE.Raycaster(); this.bind(); new ResizeObserver(() => this.size()).observe(cv.parentNode); this.size()
  },
  size() { const p = this.cv.parentNode, w = p.clientWidth, h = p.clientHeight; if (!w || !h) return; this.w = w; this.h = h; this.r.setSize(w, h, false); this.c.aspect = w / h; this.c.updateProjectionMatrix() },
  grp(ms) { const g = new THREE.Group(); ms.forEach(m => { g.add(m) }); g.traverse(o => { if (o.isMesh) { o.castShadow = !o.material.transparent; o.receiveShadow = !o.material.transparent } }); return g },
  ghost(g) { const c = g.clone(true); c.traverse(o => { if (o.isMesh) { o.material = this.gm; o.castShadow = o.receiveShadow = false } }); return c },
  center(o) { o.updateWorldMatrix(true, true); return new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()) },
  clear() { const free = o => o.traverse(m => m.geometry && m.geometry.dispose()); while (this.root.children.length) { const o = this.root.children[0]; free(o); this.root.remove(o) } this.objs = {}; this.anims = [] },
  ndc(x, y) { const b = this.cv.getBoundingClientRect(); return new THREE.Vector2((x - b.left) / b.width * 2 - 1, -((y - b.top) / b.height * 2 - 1)) },
  scr(v) { const p = v.clone().project(this.c), b = this.cv.getBoundingClientRect(); return [b.left + (p.x + 1) / 2 * b.width, b.top + (1 - p.y) / 2 * b.height] },
  cam() { const d = this.d * (this.c.aspect < 1 ? Math.min(1.75, .55 + .5 / this.c.aspect) : 1), sp = Math.sin(this.ph); this.c.position.set(this.tg.x + d * sp * Math.sin(this.th), this.tg.y + d * Math.cos(this.ph), this.tg.z + d * sp * Math.cos(this.th)); this.c.lookAt(this.tg); this.c.updateMatrixWorld() },
  pick(x, y, list) { this.ray.setFromCamera(this.ndc(x, y), this.c); const h = this.ray.intersectObjects(list || Object.values(this.objs), true); const f = h.find(q => !q.object.material.transparent) || h[0]; if (!f) return null; let o = f.object; while (o && !o.userData.id) o = o.parent; return o },
  plane(x, y, n, p) { this.ray.setFromCamera(this.ndc(x, y), this.c); const o = new THREE.Vector3(); return this.ray.ray.intersectPlane(new THREE.Plane().setFromNormalAndCoplanarPoint(n, p), o) },
  bind() {
    const P = new Map(); let mode = null, st = null, mv = 0; const cv = this.cv;
    cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); mv = 0; if (P.size === 1) { st = this.on.down && this.on.down(e.clientX, e.clientY); mode = st ? 'drag' : 'orbit' } else { if (mode === 'drag' && this.on.up) this.on.up(st, 99); mode = 'pinch' } });
    cv.addEventListener('pointermove', e => {
      const o = P.get(e.pointerId); if (!o) return; const dx = e.clientX - o[0], dy = e.clientY - o[1]; mv += Math.abs(dx) + Math.abs(dy);
      if (mode === 'pinch' && P.size === 2) { const q = [...P.entries()].find(k => k[0] !== e.pointerId)[1], a = Math.hypot(o[0] - q[0], o[1] - q[1]), b = Math.hypot(e.clientX - q[0], e.clientY - q[1]); this.zoom(a / (b || 1)); this.pan(dx / 2, dy / 2) }
      else if (mode === 'drag') { if (mv > 5) this.on.move && this.on.move(st, e.clientX, e.clientY) } else if (mode === 'orbit') { if (e.shiftKey || e.buttons === 2) this.pan(dx, dy); else { this.th -= dx * .008; this.ph = Math.max(.12, Math.min(1.62, this.ph - dy * .008)) } } P.set(e.pointerId, [e.clientX, e.clientY])
    });
    const up = e => { if (!P.has(e.pointerId)) return; P.delete(e.pointerId); if (mode === 'drag') this.on.up && this.on.up(st, mv, e.clientX, e.clientY); else if (mode === 'orbit' && mv < 8) this.on.tap && this.on.tap(e.clientX, e.clientY); if (!P.size) mode = null; else mode = 'wait' }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('contextmenu', e => e.preventDefault());
    cv.addEventListener('wheel', e => { if (kayar() && !e.ctrlKey) return; e.preventDefault(); this.zoom(Math.exp(e.deltaY * .001)) }, { passive: false })
  },
  zoom(k) { this.d = Math.max(2.5, Math.min(22, this.d * k)) },
  pan(dx, dy) { const k = this.d * .0014, r = new THREE.Vector3().setFromMatrixColumn(this.c.matrix, 0), u = new THREE.Vector3().setFromMatrixColumn(this.c.matrix, 1); this.tg.addScaledVector(r, -dx * k).addScaledVector(u, dy * k); this.tg.clampLength(0, 8) },
  tween(o, to, sc, ms, done) { this.anims.push({ o, a: o.position.clone(), b: to.clone(), sa: o.scale.x, sb: sc, t: 0, ms: this.still ? 1 : ms, done }) },
  frame(dt, t) { for (const a of [...this.anims]) { a.t += dt * 1000 / a.ms; const k = Math.min(1, a.t), e = 1 - Math.pow(1 - k, 3); a.o.position.lerpVectors(a.a, a.b, e); a.o.scale.setScalar(a.sa + (a.sb - a.sa) * e); if (k === 1) { this.anims.splice(this.anims.indexOf(a), 1); a.done && a.done() } } this.gm.opacity = .28 + .14 * Math.sin(t * 4); this.on.frame && this.on.frame(t); this.cam(); this.r.render(this.s, this.c) }
};
