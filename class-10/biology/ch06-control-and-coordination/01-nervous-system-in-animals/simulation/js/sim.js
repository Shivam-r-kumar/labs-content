(function(){var P=CanvasRenderingContext2D.prototype,a=P.arc,e=P.ellipse;if(P.__safeArc)return;P.__safeArc=1;P.arc=function(x,y,r,s,t,cc){return a.call(this,x,y,Math.max(0,r),s,t,cc)};P.ellipse=function(x,y,rx,ry,ro,s,t,cc){return e.call(this,x,y,Math.max(0,rx),Math.max(0,ry),ro,s,t,cc)};})();
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Model constants (approximate textbook-level values, ms and m)
  var T_RECEPTOR = 1, T_SYN = 1, T_MUSCLE = 10, T_BRAIN = 150, CORD_BRAIN = 0.5, EYE_NERVE = 0.05;
  var SENS = '#1f74d6', MOT = '#dc143c', RELAY = '#7a3db8', CNS = '#13875b';
  var STIM = {
    heat: { name: 'heat', receptor: 'Heat receptors in skin', reflexResp: 'Hand jerks away', volResp: 'Hand moved away after thinking' },
    pin: { name: 'pain', receptor: 'Pain receptors in skin', reflexResp: 'Finger withdrawn', volResp: 'Finger moved after thinking' },
    sight: { name: 'light', receptor: 'Photoreceptors in eye', reflexResp: 'Eye blinks', volResp: 'Hands raised to catch ball' }
  };
  function f(x, d) { return Number(x.toFixed(d)).toString(); }

  // Pathway as timed segments: nerves (length / speed) and stations (fixed delay)
  function build(path, stim, v, d) {
    var s = [], eye = stim === 'sight';
    function nerve(k, len, lab, col) { s.push({ k: k, len: len, ms: len / v * 1000, lab: lab, col: col }); }
    function stn(k, ms, lab) { s.push({ k: k, ms: ms, lab: lab }); }
    stn('rec', T_RECEPTOR, 'Receptor converts stimulus to impulse');
    if (eye) {
      nerve('opt', EYE_NERVE, 'Sensory (optic) nerve to brain', SENS);
      stn('syn1', T_SYN, 'Synapse in brain');
      if (path === 'reflex') {
        stn('relay', T_SYN, 'Reflex centre in brain stem'); stn('syn2', T_SYN, 'Synapse');
        nerve('eyelid', EYE_NERVE, 'Motor nerve to eyelid muscle', MOT);
      } else {
        stn('brain', T_BRAIN, 'Forebrain thinks and decides');
        nerve('down', CORD_BRAIN, 'Down the spinal cord', CNS); stn('syn2', T_SYN, 'Synapse');
        nerve('motor', d, 'Motor neuron to arm muscle', MOT);
      }
    } else {
      nerve('sens', d, 'Sensory neuron to spinal cord', SENS);
      stn('syn1', T_SYN, 'Synapse in spinal cord');
      if (path === 'reflex') {
        stn('relay', T_SYN, 'Relay neuron in spinal cord'); stn('syn2', T_SYN, 'Synapse');
      } else {
        nerve('up', CORD_BRAIN, 'Up the spinal cord to brain', CNS);
        stn('brain', T_BRAIN, 'Forebrain thinks and decides');
        nerve('down', CORD_BRAIN, 'Down the spinal cord', CNS); stn('syn2', T_SYN, 'Synapse');
      }
      nerve('motor', d, 'Motor neuron to muscle', MOT);
    }
    stn('mus', T_MUSCLE, 'Muscle (effector) contracts');
    var t = 0; s.forEach(function (x) { x.t0 = t; t += x.ms; x.t1 = t; });
    return s;
  }
  function calc(path, stim, v, d) {
    var seg = build(path, stim, v, d), tot = seg[seg.length - 1].t1, nerveMs = 0, syn = 0, len = 0;
    seg.forEach(function (x) { if (x.len) { nerveMs += x.ms; len += x.len; } if (/^syn/.test(x.k)) syn++; });
    var eye = stim === 'sight';
    return { path: path, stim: stim, v: v, d: d, seg: seg, total: tot, nerveMs: nerveMs, syn: syn, len: len,
      centre: path === 'reflex' ? (eye ? 'Brain stem (reflex)' : 'Spinal cord') : 'Brain (forebrain)',
      resp: path === 'reflex' ? STIM[stim].reflexResp : STIM[stim].volResp };
  }
  function val() { return calc($('path').value, $('stim').value, +$('x').value, +$('y').value); }
  function ival() { return calc($('ipath').value, 'heat', +$('ix').value, +$('iy').value); }

  function resize(c) {
    var r = c.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    var dp = Math.min(window.devicePixelRatio || 1, 2), w = r.width, h = r.height;
    if (c.width !== Math.round(w * dp) || c.height !== Math.round(h * dp)) { c.width = Math.round(w * dp); c.height = Math.round(h * dp); }
    var g = c.getContext('2d'); g.setTransform(dp, 0, 0, dp, 0, 0);
    return { g: g, w: w, h: h };
  }
  function text(g, s, x, y, col, size, align, bold) {
    g.font = (bold ? '700 ' : '600 ') + size + 'px system-ui'; g.textAlign = align || 'center';
    g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.92)'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y);
  }

  function geo(w, h) {
    var cordX = w * 0.74, br = Math.max(18, Math.min(w * 0.11, h * 0.1));
    return {
      cordX: cordX, cordT: h * 0.36, cordB: h * 0.94, brain: [cordX, h * 0.22], brainR: br,
      skin: [w * 0.13, h * 0.62], muscle: [w * 0.16, h * 0.84], gang: [w * 0.55, h * 0.6],
      dorsal: [cordX - 8, h * 0.62], ventral: [cordX - 8, h * 0.8],
      eye: [cordX - br * 2.3, h * 0.2], lid: [cordX - br * 2.3, h * 0.2 - 22]
    };
  }
  function line(G, k) {
    var B = G.brain, up = G.cordX + 8, dn = G.cordX - 2;
    switch (k) {
      case 'sens': return [G.skin, G.gang, G.dorsal];
      case 'motor': return [G.ventral, [G.muscle[0] + 30, G.muscle[1]], G.muscle];
      case 'up': return [[up, G.dorsal[1]], [up, B[1] + G.brainR * 0.5]];
      case 'down': return [[dn, B[1] + G.brainR * 0.5], [dn, G.ventral[1]]];
      case 'opt': return [G.eye, [B[0] - G.brainR * 0.5, B[1]]];
      case 'eyelid': return [[B[0] - G.brainR * 0.5, B[1] - 6], G.lid];
    }
    return null;
  }
  function stationPt(G, k, v) {
    var B = G.brain, eye = v.stim === 'sight';
    if (k === 'rec') return eye ? G.eye : G.skin;
    if (k === 'mus') return eye && v.path === 'reflex' ? G.lid : G.muscle;
    if (k === 'brain') return B;
    if (k === 'relay') return eye ? [B[0], B[1] + G.brainR * 0.5] : [G.cordX - 8, (G.dorsal[1] + G.ventral[1]) / 2];
    if (k === 'syn1') return eye ? [B[0] - G.brainR * 0.5, B[1]] : G.dorsal;
    if (k === 'syn2') return eye && v.path === 'reflex' ? [B[0] - G.brainR * 0.5, B[1] - 6] : G.ventral;
    return B;
  }
  function along(pts, q) {
    var L = [], tot = 0, i;
    for (i = 1; i < pts.length; i++) { L.push(Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); tot += L[i - 1]; }
    var dd = Math.max(0, Math.min(1, q)) * tot;
    for (i = 0; i < L.length; i++) {
      if (dd <= L[i] || i === L.length - 1) { var k = L[i] ? Math.min(1, dd / L[i]) : 0; return [pts[i][0] + k * (pts[i + 1][0] - pts[i][0]), pts[i][1] + k * (pts[i + 1][1] - pts[i][1])]; }
      dd -= L[i];
    }
    return pts[0];
  }
  function poly(g, pts) { g.beginPath(); pts.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.stroke(); }

  var simT = 0, last = 0, SCALE = 12, PAUSE = 900; // 1 ms of nerve time shown over 12 ms

  function drawModel(v) {
    var o = resize($('model')); if (!o) return null;
    var g = o.g, w = o.w, h = o.h, G = geo(w, h), fs = Math.max(10, Math.min(13, w * 0.022)), eye = v.stim === 'sight';
    g.clearRect(0, 0, w, h);
    var bg = g.createLinearGradient(0, 0, w, h); bg.addColorStop(0, '#fff'); bg.addColorStop(1, '#eef3f9'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = '#002147'; g.font = '700 ' + Math.max(14, Math.min(19, w * 0.034)) + 'px system-ui'; g.textAlign = 'left';
    g.fillText(v.path === 'reflex' ? 'Reflex arc' : 'Voluntary action', 16, 28, w * 0.5);
    g.fillStyle = '#63758b'; g.font = '12px system-ui'; g.fillText('Receptor → sensory neuron → CNS → motor neuron → effector', 16, 46, w * 0.55);

    // CNS
    g.fillStyle = '#dff3ea'; g.strokeStyle = CNS; g.lineWidth = 2;
    g.fillRect(G.cordX - 16, G.cordT, 32, G.cordB - G.cordT); g.strokeRect(G.cordX - 16, G.cordT, 32, G.cordB - G.cordT);
    g.fillRect(G.cordX - 10, G.brain[1], 20, G.cordT - G.brain[1]);
    g.beginPath(); g.ellipse(G.brain[0], G.brain[1], G.brainR * 1.25, G.brainR, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    text(g, 'Brain', G.brain[0] + G.brainR * 1.3, G.brain[1] - G.brainR * 0.6, CNS, fs, 'left', true);
    text(g, 'Spinal cord', G.cordX + 22, G.cordB - 6, CNS, fs, 'left', true);
    // limb
    g.fillStyle = '#f5dcc4'; g.beginPath(); g.ellipse(G.skin[0], (G.skin[1] + G.muscle[1]) / 2, w * 0.07, (G.muscle[1] - G.skin[1]) * 0.85, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#e9a0a0'; g.beginPath(); g.ellipse(G.muscle[0], G.muscle[1], w * 0.045, 10, 0, 0, Math.PI * 2); g.fill();
    text(g, eye ? 'Arm' : (v.stim === 'heat' ? 'Hand on hot plate' : 'Finger on pin'), G.skin[0], G.skin[1] - (G.muscle[1] - G.skin[1]) * 0.5 - 8, '#7a4b10', fs, 'center', true);
    text(g, 'Muscle (effector)', G.muscle[0], G.muscle[1] + 26, '#8a1022', fs, 'center', true);
    if (!eye) { g.fillStyle = '#ffc20e'; g.beginPath(); g.arc(G.skin[0], G.skin[1], 5, 0, Math.PI * 2); g.fill(); text(g, 'Receptor', G.skin[0] + 10, G.skin[1] + 18, '#002147', fs - 1, 'left', false); }
    // eye
    g.fillStyle = '#fff'; g.strokeStyle = '#002147'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(G.eye[0], G.eye[1], 14, 9, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = '#002147'; g.beginPath(); g.arc(G.eye[0], G.eye[1], 4, 0, Math.PI * 2); g.fill();
    text(g, 'Eye', G.eye[0] - 20, G.eye[1] + 4, '#002147', fs, 'right', true);

    var tNow = Math.min(simT, v.total), cur = null;
    v.seg.forEach(function (s) {
      if (s.t0 <= tNow && tNow < s.t1) cur = s;
      var pts = line(G, s.k); if (!pts) return;
      g.strokeStyle = s.col; g.lineWidth = s.col === CNS ? 3 : 4; g.lineCap = 'round';
      g.globalAlpha = tNow >= s.t0 ? 1 : 0.4; poly(g, pts); g.globalAlpha = 1;
    });
    if (!cur) cur = v.seg[v.seg.length - 1];
    if (!eye) {
      g.fillStyle = SENS; g.beginPath(); g.arc(G.gang[0], G.gang[1], 6, 0, Math.PI * 2); g.fill();
      text(g, 'Sensory neuron', (G.skin[0] + G.gang[0]) / 2 + 10, G.skin[1] - 8, SENS, fs, 'center', true);
      if (v.path === 'reflex') { g.strokeStyle = RELAY; g.lineWidth = 4; poly(g, [G.dorsal, G.ventral]); text(g, 'Relay neuron', G.cordX + 22, (G.dorsal[1] + G.ventral[1]) / 2, RELAY, fs, 'left', true); }
    } else {
      text(g, 'Optic nerve', (G.eye[0] + G.brain[0]) / 2 - 4, G.eye[1] + 22, SENS, fs, 'center', true);
      if (v.path === 'reflex') text(g, 'Eyelid muscle', G.lid[0] - 10, G.lid[1] - 4, MOT, fs, 'right', true);
    }
    if (v.path === 'voluntary' || !eye) text(g, 'Motor neuron', (G.muscle[0] + G.ventral[0]) / 2, G.muscle[1] - 8, MOT, fs, 'center', true);
    v.seg.forEach(function (s) { if (/^syn/.test(s.k)) { var p = stationPt(G, s.k, v); g.fillStyle = '#ffc20e'; g.strokeStyle = '#002147'; g.lineWidth = 1; g.beginPath(); g.arc(p[0], p[1], 4.5, 0, Math.PI * 2); g.fill(); g.stroke(); } });
    if (v.path === 'voluntary') text(g, 'Thinking', G.brain[0], G.brain[1] + 4, '#0b5c3c', fs - 1, 'center', false);

    var pts = line(G, cur.k), pos = pts ? along(pts, (tNow - cur.t0) / Math.max(1e-6, cur.ms)) : stationPt(G, cur.k, v);
    var glow = cur.k === 'brain' ? 10 + 4 * Math.sin(simT / 20) : 8;
    g.fillStyle = 'rgba(255,194,14,.35)'; g.beginPath(); g.arc(pos[0], pos[1], glow + 6, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffc20e'; g.strokeStyle = '#002147'; g.lineWidth = 2; g.beginPath(); g.arc(pos[0], pos[1], 7, 0, Math.PI * 2); g.fill(); g.stroke();

    var done = simT >= v.total;
    g.fillStyle = done ? '#13875b' : '#002147'; g.font = '800 ' + Math.max(13, Math.min(18, w * 0.033)) + 'px system-ui'; g.textAlign = 'left';
    g.fillText('t = ' + f(tNow, 0) + ' ms' + (done ? '  ✓ ' + v.resp : ''), 16, h - 14, w * 0.6);
    return done ? 'Response complete' : cur.lab;
  }

  var trials = [];
  function drawInvestigation() {
    var o = resize($('investigation')); if (!o) return;
    var g = o.g, w = o.w, h = o.h;
    g.clearRect(0, 0, w, h); var bg = g.createLinearGradient(0, 0, w, h); bg.addColorStop(0, '#fff'); bg.addColorStop(1, '#eef3f9'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = '#002147'; g.font = '700 ' + Math.max(14, Math.min(18, w * 0.033)) + 'px system-ui'; g.textAlign = 'left';
    g.fillText('Withdrawal from a hot plate: response time', 16, 28, w - 32);
    var list = trials.concat([ival()]), mx = 50;
    list.forEach(function (t) { mx = Math.max(mx, t.total); }); mx = Math.ceil(mx / 50) * 50;
    var L = 58, R = w - 16, T = 56, B = h - 50, n = list.length, bw = (R - L) / n, step = mx / 5;
    g.strokeStyle = '#dce4ee'; g.lineWidth = 1; g.fillStyle = '#63758b'; g.font = '11px system-ui';
    for (var c = 0; c <= mx + 0.1; c += step) { var y = B - c / mx * (B - T); g.beginPath(); g.moveTo(L, y); g.lineTo(R, y); g.stroke(); g.textAlign = 'right'; g.fillText(f(c, 0), L - 6, y + 4); }
    g.save(); g.translate(16, (T + B) / 2); g.rotate(-Math.PI / 2); g.textAlign = 'center'; g.fillStyle = '#182c46'; g.font = '600 12px system-ui'; g.fillText('Response time (ms)', 0, 0); g.restore();
    list.forEach(function (t, i) {
      var x = L + i * bw + bw * 0.18, bh = Math.max(0, t.total / mx * (B - T)), isCur = i === n - 1;
      g.fillStyle = t.path === 'reflex' ? MOT : SENS; g.globalAlpha = isCur ? 0.4 : 1;
      g.fillRect(x, B - bh, bw * 0.64, bh); g.globalAlpha = 1;
      g.fillStyle = '#002147'; g.textAlign = 'center'; g.font = '700 11px system-ui';
      g.fillText(f(t.total, 0), x + bw * 0.32, B - bh - 5);
      g.fillText(isCur ? 'now' : 'T' + (i + 1), x + bw * 0.32, B + 15);
      g.font = '10px system-ui'; g.fillText(t.path === 'reflex' ? 'reflex' : 'volunt.', x + bw * 0.32, B + 28);
    });
  }

  function update() {
    var v = val();
    $('xout').textContent = v.v + ' m/s'; $('yout').textContent = f(v.d, 2) + ' m';
    $('ixout').textContent = $('ix').value + ' m/s'; $('iyout').textContent = f(+$('iy').value, 2) + ' m';
    $('r1').textContent = f(v.total, 1) + ' ms';
    $('r2').textContent = f(v.nerveMs, 1) + ' ms';
    $('r3').textContent = String(v.syn);
    $('r4').textContent = v.centre;
    $('state').textContent = v.resp;
    var proc = v.path === 'voluntary' ? T_BRAIN : T_SYN;
    $('equation').textContent = 't = length ÷ speed + synapses + processing + receptor & muscle = ' + f(v.len, 2) + ' m ÷ ' + v.v + ' m/s + ' + v.syn + ' × ' + T_SYN + ' + ' + proc + ' + ' + (T_MUSCLE + T_RECEPTOR) + ' ≈ ' + f(v.total, 0) + ' ms';
    $('caption').textContent = STIM[v.stim].receptor + ' → ' + v.centre + ' → ' + v.resp;
    var ins = v.path === 'reflex'
      ? 'In a <strong>reflex arc</strong> the impulse goes from the receptor to the ' + (v.stim === 'sight' ? 'brain stem' : 'spinal cord') + ', where a <strong>relay neuron</strong> passes it straight to a motor neuron. No thinking is needed, so the response takes only about <strong>' + f(v.total, 0) + ' ms</strong>. The message also travels on to the brain, so we become aware of the ' + STIM[v.stim].name + ' afterwards.'
      : 'In a <strong>voluntary action</strong> the impulse must reach the <strong>forebrain</strong>, which interprets the ' + STIM[v.stim].name + ' and decides what to do (about ' + T_BRAIN + ' ms), then sends an impulse down to the muscle. Total ≈ <strong>' + f(v.total, 0) + ' ms</strong>, much slower than a reflex.';
    ins += v.v < 15 ? ' At only ' + v.v + ' m/s the nerves alone take ' + f(v.nerveMs, 0) + ' ms: slow conduction delays the response.'
      : ' At each synapse the electrical impulse releases chemicals that cross the gap and start a new impulse in the next neuron, so impulses travel in one direction only.';
    $('insight').innerHTML = ins;
    if (reduce) { simT = v.total; var ph = drawModel(v); if (ph) $('phase').textContent = ph; }
    drawInvestigation();
  }
  function restart() { simT = 0; }

  function frame(ts) {
    var dt = last ? Math.min(50, ts - last) : 0; last = ts;
    var v = val();
    simT += dt / SCALE;
    if (simT > v.total + PAUSE / SCALE) simT = 0;
    if (!$('explore').hidden) { var ph = drawModel(v); if (ph && $('phase').textContent !== ph) $('phase').textContent = ph; }
    requestAnimationFrame(frame);
  }

  ['x', 'y', 'path', 'stim'].forEach(function (id) { $(id).addEventListener('input', function () { restart(); update(); }); $(id).addEventListener('change', function () { restart(); update(); }); });
  ['ix', 'iy', 'ipath'].forEach(function (id) { $(id).addEventListener('input', update); $(id).addEventListener('change', update); });
  $('fire').addEventListener('click', function () { restart(); update(); });
  document.querySelectorAll('[data-page]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('[data-page]').forEach(function (t) { t.setAttribute('aria-selected', t === b ? 'true' : 'false'); });
      document.querySelectorAll('.lab').forEach(function (p) { p.hidden = p.id !== b.dataset.page; });
      update();
    });
  });

  function render() {
    var body = $('trials'); body.textContent = '';
    if (!trials.length) { var td = body.insertRow().insertCell(); td.colSpan = 6; td.textContent = 'No readings yet'; return; }
    trials.forEach(function (t, i) {
      var tr = body.insertRow();
      [i + 1, t.path === 'reflex' ? 'Reflex arc' : 'Voluntary', t.v, f(t.d, 2), t.syn, f(t.total, 1)].forEach(function (c) { tr.insertCell().textContent = String(c); });
    });
  }
  $('record').addEventListener('click', function () {
    var v = ival(); trials.push(v); if (trials.length > 8) trials.shift(); render(); drawInvestigation();
    var pick = document.querySelector('input[name=pred]:checked'), msg = 'Trial recorded: ' + f(v.total, 0) + ' ms.';
    var r = trials.filter(function (t) { return t.path === 'reflex'; }).pop(), vo = trials.filter(function (t) { return t.path === 'voluntary'; }).pop();
    if (r && vo) {
      msg = 'Reflex: ' + f(r.total, 0) + ' ms; voluntary: ' + f(vo.total, 0) + ' ms (about ' + f(vo.total / r.total, 1) + '× longer). ';
      if (r.v !== vo.v || r.d !== vo.d) msg += 'Speed or distance differed, so keep them equal for a fair test. ';
      msg += pick ? (pick.value === 'reflex' ? 'Your prediction was correct: the reflex skips the thinking brain.' : 'Check your prediction: the reflex arc is faster because the spinal cord responds without waiting for the brain.') : 'Now choose a prediction to compare.';
    } else msg += r ? ' Now record a voluntary trial.' : ' Now record a reflex trial.';
    $('feedback').textContent = msg;
  });
  $('clear').addEventListener('click', function () { trials = []; render(); drawInvestigation(); $('feedback').textContent = 'Readings cleared. Start a new investigation.'; });

  window.addEventListener('resize', update);
  update();
  if (!reduce) requestAnimationFrame(frame);
})();
