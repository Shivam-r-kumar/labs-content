(() => {
  'use strict';
  const canvas = document.getElementById('badge');
  const ctx = canvas.getContext('2d');
  let angle = 0;
  let dragX = null;
  let frame = 0;

  function paint() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(rect.width * dpr));
    const h = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const width = rect.width, height = rect.height;
    ctx.clearRect(0, 0, width, height);
    const cx = width / 2, cy = height / 2;
    const r = Math.min(width, height) * .35;
    const squash = .78 + .22 * Math.abs(Math.cos(angle));
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(squash, 1);
    ctx.shadowColor = 'rgba(50,40,76,.28)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 12;
    const metal = ctx.createLinearGradient(-r, -r, r, r);
    metal.addColorStop(0, '#f5d28e'); metal.addColorStop(.45, '#e7ae56'); metal.addColorStop(1, '#bb7e35');
    ctx.fillStyle = metal;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    ctx.strokeStyle = '#fff2d6'; ctx.lineWidth = Math.max(2, r * .035);
    ctx.beginPath(); ctx.arc(0, 0, r * .91, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#32284c';
    ctx.beginPath(); ctx.arc(0, 0, r * .72, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#279a98'; ctx.lineWidth = Math.max(3, r * .045);
    ctx.beginPath(); ctx.arc(0, 0, r * .62, 0, Math.PI * 2); ctx.stroke();
    ctx.rotate(angle * .16);
    ctx.strokeStyle = '#e7ae56'; ctx.fillStyle = '#fff';
    ctx.lineWidth = Math.max(3, r * .025); ctx.lineCap = 'round';
    const x1 = -r * .3, x2 = r * .3;
    const ys = [-r * .32, 0, r * .32];
    ys.forEach((y, i) => {
      ctx.beginPath(); ctx.arc(x1, y, r * .065, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x2, ys[(i + 1) % ys.length], r * .065, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x1 + r * .07, y); ctx.lineTo(x2 - r * .07, ys[(i + 1) % ys.length]); ctx.stroke();
    });
    ctx.fillStyle = '#e7ae56'; ctx.font = `italic 800 ${r * .33}px Georgia, serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('f(x)', 0, 0);
    ctx.restore();
    ctx.fillStyle = '#50416f'; ctx.font = `700 ${Math.max(11, r * .11)}px system-ui, sans-serif`; ctx.textAlign = 'center';
    ctx.fillText('FUNCTIONS · CLASS 12 MATHEMATICS', cx, cy + r * 1.3);
    angle += .004;
    frame = requestAnimationFrame(paint);
  }

  canvas.addEventListener('pointerdown', event => { dragX = event.clientX; canvas.setPointerCapture(event.pointerId); });
  canvas.addEventListener('pointermove', event => {
    if (dragX === null) return;
    angle += (event.clientX - dragX) * .012;
    dragX = event.clientX;
  });
  canvas.addEventListener('pointerup', () => { dragX = null; });
  canvas.addEventListener('pointercancel', () => { dragX = null; });
  window.addEventListener('resize', () => { if (!frame) frame = requestAnimationFrame(paint); });
  paint();
})();
