/* 3D badge: a gold medal with a precision ruler emblem. Drag to spin. */
(function () {
  var canvas = document.getElementById('c');
  var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
  camera.position.set(0, 0, 5.6);

  // ── studio environment for metallic reflections (built in code, no image files) ──
  (function () {
    var env = new THREE.Scene();
    env.background = new THREE.Color(0x8e9bb0);
    function panel(w, h, color, x, y, z) {
      var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: color, side: THREE.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
    }
    panel(6, 3, new THREE.Color(3, 2.8, 2.5), 0, 6, 4);      // big soft key light, top front
    panel(3, 6, new THREE.Color(1.6, 1.8, 2.4), -7, 0, 2);   // cool fill, left
    panel(3, 6, new THREE.Color(2.4, 1.9, 1.2), 7, 1, 1);    // warm rim, right
    panel(8, 2, new THREE.Color(0.5, 0.7, 1.2), 0, -6, 2);   // floor bounce
    var pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(env, 0.04).texture;
    pmrem.dispose();
  })();
  var key = new THREE.DirectionalLight(0xffffff, 1.2); key.position.set(2, 3, 4); scene.add(key);
  scene.add(new THREE.AmbientLight(0x6080b0, 0.3));

  // ── face artwork (drawn on canvases) ──
  var S = 1024, C = S / 2;
  // Brand: Oxford blue #002147 (enamel, lettering), crimson #DC143C (+ charge, ring), yellow #FFC20E (lines, text on blue).
  var GOLD = { color: true, gold: '#f0b520', goldHi: '#ffe58c', goldLo: '#a37406', enamel: '#002147', enamelHi: '#0a3a73', text: '#002147', pos: '#DC143C', neg: '#3d9bff', line: '#FFC20E', ring: '#DC143C' };
  // Metal/roughness map: green = roughness, blue = metalness.
  var MR = { color: false, gold: 'rgb(0,80,255)', enamel: 'rgb(0,115,0)', text: 'rgb(0,150,40)', pos: 'rgb(0,40,0)', neg: 'rgb(0,40,0)', line: 'rgb(0,80,255)', ring: 'rgb(0,60,0)' };

  /** Thin crimson enamel ring around a centre disc. */
  function crimsonRing(ctx, p, R) {
    ctx.strokeStyle = p.ring; ctx.lineWidth = 18;
    ctx.beginPath(); ctx.arc(C, C, R + 9, 0, Math.PI * 2); ctx.stroke();
  }

  function arcText(ctx, text, radius, center, top, font, color) {
    ctx.save();
    ctx.font = font; ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var chars = text.split(''), widths = chars.map(function (c) { return ctx.measureText(c).width; });
    var total = widths.reduce(function (a, b) { return a + b; }, 0) + (chars.length - 1) * 6;
    var angle = center - (top ? 1 : -1) * (total / radius) / 2;
    chars.forEach(function (ch, i) {
      var a = angle + (top ? 1 : -1) * (widths[i] / 2) / radius;
      ctx.save();
      ctx.translate(C + Math.cos(a) * radius, C + Math.sin(a) * radius);
      ctx.rotate(a + (top ? Math.PI / 2 : -Math.PI / 2));
      ctx.fillText(ch, 0, 0);
      ctx.restore();
      angle += (top ? 1 : -1) * (widths[i] + 6) / radius;
    });
    ctx.restore();
  }

  function goldFill(ctx, p, r0, r1) {
    if (!p.color) return p.gold;
    var g = ctx.createRadialGradient(C - 140, C - 160, r0, C, C, r1);
    g.addColorStop(0, p.goldHi); g.addColorStop(0.55, p.gold); g.addColorStop(1, p.goldLo);
    return g;
  }

  function sphere(ctx, p, x, y, r, sign) {
    var base = sign > 0 ? p.pos : p.neg;
    if (p.color) {
      var g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
      g.addColorStop(0, '#ffffff'); g.addColorStop(0.25, base); g.addColorStop(1, sign > 0 ? '#6e0a1e' : '#0b3a7a');
      ctx.fillStyle = g;
    } else ctx.fillStyle = base;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = p.color ? '#ffffff' : p.text; ctx.lineWidth = 16; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - r * 0.42, y); ctx.lineTo(x + r * 0.42, y);
    if (sign > 0) { ctx.moveTo(x, y - r * 0.42); ctx.lineTo(x, y + r * 0.42); }
    ctx.stroke();
  }

  function drawFront(p) {
    var cv = document.createElement('canvas'); cv.width = cv.height = S;
    var ctx = cv.getContext('2d');
    ctx.fillStyle = goldFill(ctx, p, 20, C); ctx.fillRect(0, 0, S, S);
    // fine guilloché rings
    ctx.strokeStyle = p.color ? 'rgba(120,80,10,.35)' : p.text; ctx.lineWidth = 3;
    [C * 0.97, C * 0.93, C * 0.7].forEach(function (r) { ctx.beginPath(); ctx.arc(C, C, r, 0, Math.PI * 2); ctx.stroke(); });
    arcText(ctx, 'VECTORS AND MOTION', C * 0.815, -Math.PI / 2, true, '800 58px "Segoe UI", Arial, sans-serif', p.text);
    arcText(ctx, 'CLASS 11  PHYSICS', C * 0.815, Math.PI / 2, false, '800 54px "Segoe UI", Arial, sans-serif', p.text);
    [Math.PI, 0].forEach(function (a) { // star separators
      ctx.fillStyle = p.text; ctx.beginPath();
      for (var i = 0; i < 10; i++) { var rr = i % 2 ? 9 : 22, aa = -Math.PI / 2 + i * Math.PI / 5; ctx.lineTo(C + Math.cos(a) * C * 0.815 + Math.cos(aa) * rr, C + Math.sin(a) * C * 0.815 + Math.sin(aa) * rr); }
      ctx.fill();
    });
    // enamel centre
    var R = C * 0.66;
    if (p.color) {
      var eg = ctx.createRadialGradient(C, C - R * 0.4, R * 0.1, C, C, R);
      eg.addColorStop(0, p.enamelHi); eg.addColorStop(1, p.enamel); ctx.fillStyle = eg;
    } else ctx.fillStyle = p.enamel;
    ctx.beginPath(); ctx.arc(C, C, R, 0, Math.PI * 2); ctx.fill();
    crimsonRing(ctx, p, R);
    // Precision ruler and measurement marks
    ctx.save(); ctx.beginPath(); ctx.arc(C, C, R - 5, 0, Math.PI * 2); ctx.clip();
    var rx = C - 290, ry = C - 105, rw = 580, rh = 210;
    var rg = ctx.createLinearGradient(rx, ry, rx, ry + rh); rg.addColorStop(0, '#ffe58c'); rg.addColorStop(1, '#f0b520');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.roundRect(rx, ry, rw, rh, 24); ctx.fill();
    ctx.strokeStyle = '#7a5708'; ctx.lineWidth = 5; ctx.stroke();
    ctx.strokeStyle = '#002147'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (var tick = 0; tick <= 20; tick++) {
      var tx = rx + tick * rw / 20, th = tick % 10 === 0 ? 92 : tick % 5 === 0 ? 65 : 38;
      ctx.beginPath(); ctx.moveTo(tx, ry); ctx.lineTo(tx, ry + th); ctx.stroke();
      if (tick % 10 === 0) { ctx.fillStyle = '#002147'; ctx.font = '700 48px "Segoe UI", Arial, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(String(tick / 10), tx, ry + 154); }
    }
    ctx.fillStyle = '#DC143C'; ctx.beginPath(); ctx.arc(rx + rw * .63, ry + 142, 20, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#DC143C'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(rx + rw * .63, ry + 18); ctx.lineTo(rx + rw * .63, ry + 112); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = p.line; ctx.font = 'italic 800 76px Georgia, "Times New Roman", serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('R = A + B', C, C + 220);
    return cv;
  }

  function drawBack(p) {
    var cv = document.createElement('canvas'); cv.width = cv.height = S;
    var ctx = cv.getContext('2d');
    ctx.fillStyle = goldFill(ctx, p, 20, C); ctx.fillRect(0, 0, S, S);
    ctx.strokeStyle = p.color ? 'rgba(120,80,10,.35)' : p.text; ctx.lineWidth = 3;
    for (var r = C * 0.25; r < C * 0.97; r += 26) { ctx.beginPath(); ctx.arc(C, C, r, 0, Math.PI * 2); ctx.stroke(); }
    arcText(ctx, 'LABS BY CARAWIN', C * 0.84, -Math.PI / 2, true, '800 62px "Segoe UI", Arial, sans-serif', p.text);
    arcText(ctx, 'CHAPTER 1  TOPIC 1', C * 0.84, Math.PI / 2, false, '800 50px "Segoe UI", Arial, sans-serif', p.text);
    var R = C * 0.62;
    if (p.color) {
      var eg = ctx.createRadialGradient(C, C - R * 0.4, R * 0.1, C, C, R);
      eg.addColorStop(0, p.enamelHi); eg.addColorStop(1, p.enamel); ctx.fillStyle = eg;
    } else ctx.fillStyle = p.enamel;
    ctx.beginPath(); ctx.arc(C, C, R, 0, Math.PI * 2); ctx.fill();
    crimsonRing(ctx, p, R);
    ctx.fillStyle = p.line; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '800 84px "Segoe UI", Arial, sans-serif'; ctx.fillText('MASTERED', C, C - 78);
    ctx.font = '700 54px "Segoe UI", Arial, sans-serif';
    ctx.fillText('GRAPHICAL ADDITIO', C, C + 5);
    ctx.fillText('CLASS 11 PHYSICS', C, C + 70);
    ctx.fillStyle = p.line; ctx.font = 'italic 800 62px Georgia, serif'; ctx.fillText('m · kg · s', C, C + 174);
    return cv;
  }

  function tex(cv, color) {
    var t = new THREE.CanvasTexture(cv);
    if (color) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return t;
  }

  // ── medal ──
  var medal = new THREE.Group();
  var DEPTH = 0.16;
  var goldMat = new THREE.MeshStandardMaterial({ color: 0xf0b520, metalness: 1, roughness: 0.28 });
  function faceMat(draw) {
    return new THREE.MeshStandardMaterial({
      map: tex(draw(GOLD), true),
      metalnessMap: tex(draw(MR), false), roughnessMap: tex(draw(MR), false),
      metalness: 1, roughness: 1,
      bumpMap: tex(draw(GOLD), false), bumpScale: 1.2,
    });
  }
  var front = new THREE.Mesh(new THREE.CircleGeometry(0.97, 128), faceMat(drawFront));
  front.position.z = DEPTH / 2; medal.add(front);
  var back = new THREE.Mesh(new THREE.CircleGeometry(0.97, 128), faceMat(drawBack));
  back.rotation.y = Math.PI; back.position.z = -DEPTH / 2; medal.add(back);
  var edge = new THREE.Mesh(new THREE.CylinderGeometry(1.04, 1.04, DEPTH, 128, 1, true), goldMat);
  edge.rotation.x = Math.PI / 2; medal.add(edge);
  [DEPTH / 2, -DEPTH / 2].forEach(function (z) {
    var rim = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.055, 24, 160), goldMat);
    rim.position.z = z; medal.add(rim);
  });
  scene.add(medal);

  // ── orbiting calibration markers ──
  var orbitGroup = new THREE.Group();
  scene.add(orbitGroup);
  var electronMat = new THREE.MeshStandardMaterial({ color: 0x1f74d6, emissive: 0x0d4fa8, emissiveIntensity: 0.6, roughness: 0.25, metalness: 0.2 });
  var ringMat = new THREE.MeshBasicMaterial({ color: 0x002147, transparent: true, opacity: 0.22 });
  var orbits = [
    { tilt: new THREE.Euler(1.25, 0.0, 0.35), speed: 1.1, phase: 0 },
    { tilt: new THREE.Euler(1.25, 0.0, -0.75), speed: -0.85, phase: 2.1 },
    { tilt: new THREE.Euler(0.35, 0.0, 1.6), speed: 0.7, phase: 4.2 },
  ].map(function (o) {
    var g = new THREE.Group(); g.rotation.copy(o.tilt);
    g.add(new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.006, 6, 200), ringMat));
    var e = new THREE.Mesh(new THREE.SphereGeometry(0.06, 24, 16), electronMat);
    g.add(e);
    var glow = new THREE.PointLight(0x4da3ff, 0.6, 1.4); e.add(glow);
    orbitGroup.add(g);
    o.mesh = e; return o;
  });

  // ── interaction: drag to spin, idle auto-rotation ──
  var rotY = -0.5, rotX = 0, velY = 0, dragging = false, lastX = 0, lastY = 0, idle = 0;
  canvas.addEventListener('pointerdown', function (e) { dragging = true; lastX = e.clientX; lastY = e.clientY; velY = 0; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', function (e) {
    if (!dragging) return;
    var dx = e.clientX - lastX, dy = e.clientY - lastY;
    lastX = e.clientX; lastY = e.clientY;
    rotY += dx * 0.012; velY = dx * 0.012 * 60;
    rotX = Math.max(-0.6, Math.min(0.6, rotX + dy * 0.008));
  });
  function release() { dragging = false; idle = 0; }
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);

  function resize() {
    var w = canvas.clientWidth || window.innerWidth, h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // keep the whole badge in view in narrow frames
    camera.position.z = w < h ? 5.6 * (h / w) * 0.9 : 5.6;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  var clock = new THREE.Clock(), t = 0, intro = 0;
  function frame() {
    var dt = Math.min(clock.getDelta(), 0.05);
    t += dt; intro = Math.min(1, intro + dt / 1.2);
    if (!dragging) {
      idle += dt;
      velY *= Math.pow(0.04, dt);              // inertia after a flick
      var auto = idle > 1.5 ? 0.55 : 0;       // gentle auto spin
      rotY += (velY + auto) * dt;
      rotX += (0 - rotX) * Math.min(1, dt * 2);
    }
    var ease = 1 - Math.pow(1 - intro, 3);
    medal.scale.setScalar(0.6 + 0.4 * ease);
    medal.rotation.set(rotX + Math.sin(t * 0.9) * 0.05, rotY + (1 - ease) * 2.5, Math.sin(t * 0.7) * 0.03);
    medal.position.y = Math.sin(t * 1.3) * 0.04;
    orbits.forEach(function (o) {
      var a = o.phase + t * o.speed;
      o.mesh.position.set(Math.cos(a) * 1.36, Math.sin(a) * 1.36, 0);
    });
    orbitGroup.rotation.y = t * 0.15;
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  frame();
})();
