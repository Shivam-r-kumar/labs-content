(() => {
  const topic = Number(document.body.dataset.topic);
  const lab = window.SolutionLab;
  const canvas = document.getElementById('coordination-view');
  const title = document.getElementById('coordination-name');
  const formula = document.getElementById('coordination-formula');
  const colors = { Co: '#d88724', Pt: '#64798b', Fe: '#bb5849', Cu: '#318a93', Ni: '#408267', Cr: '#6681bb', Rh: '#8a6ab0', Au: '#d3a82c', Ca: '#5d93a7', C: '#34495e', N: '#3974b8', O: '#d94f45', Cl: '#2b9b76', F: '#68a85d', Br: '#a94b3f', P: '#8b5e3c' };
  const ctx = canvas.getContext('2d');
  let width = 0, height = 0, rotationX = -0.3, rotationY = 0.45, dragging = null, autoRotate = false, frame = 0;

  function elementForLigand(ligand) {
    if (ligand.indexOf('NO₂-N') === 0 || ligand.indexOf('N(en)') === 0 || ligand.indexOf('N(phen)') === 0) return 'N';
    if (ligand.indexOf('ONO') === 0) return 'O';
    if (ligand.indexOf('Cl') >= 0) return 'Cl';
    if (ligand.indexOf('F') >= 0) return 'F';
    if (ligand.indexOf('Br') >= 0) return 'Br';
    if (ligand.indexOf('P') >= 0) return 'P';
    if (ligand.indexOf('O') >= 0 || ligand.indexOf('EDTA') >= 0 || ligand.indexOf('H₂O') >= 0) return 'O';
    if (ligand.indexOf('CN') >= 0 || ligand.indexOf('CO') >= 0) return 'C';
    return 'N';
  }

  function positions(geometry) {
    if (geometry === 'tetrahedral') return [[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]];
    if (geometry === 'square planar') return [[1,0,0],[0,1,0],[-1,0,0],[0,-1,0]];
    if (geometry === 'trigonal bipyramidal') return [[1,0,0],[-0.5,0.87,0],[-0.5,-0.87,0],[0,0,1.3],[0,0,-1.3]];
    if (geometry === 'linear') return [[1,0,0],[-1,0,0]];
    return [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
  }

  function complex(name, formulaText, metal, ligands, geometry, twist) {
    const sites = positions(geometry);
    const atoms = [{ element: metal, x: 0, y: 0, z: 0, label: metal }];
    const bonds = [];
    ligands.forEach((ligand, index) => {
      const point = sites[index % sites.length];
      const angle = (twist || 0) + index * 0.04;
      const x = point[0] * Math.cos(angle) - point[1] * Math.sin(angle);
      const y = point[0] * Math.sin(angle) + point[1] * Math.cos(angle);
      atoms.push({ element: elementForLigand(ligand), x, y, z: point[2], label: ligand });
      bonds.push([0, index + 1]);
    });
    return { name, formula: formulaText, metal, atoms, bonds, geometry };
  }

  function currentModels() {
    const readout = (id) => document.getElementById(id).textContent.trim();
    const value = (id) => document.getElementById(id) && document.getElementById(id).value;
    const shownFormula = readout('formula');
    let m, name;
    if (topic === 1) {
      const count = Number(value('complex'));
      const chlorides = 6 - count;
      const outside = count - 3;
      const ligands = Array(count).fill('NH₃').concat(Array(chlorides).fill('Cl⁻'));
      name = count === 6 ? 'Hexaamminecobalt(III)' : count === 5 ? 'Pentaamminechloridocobalt(III)' : count === 4 ? 'Tetraamminedichloridocobalt(III)' : 'Triamminetrichloridocobalt(III)';
      m = complex(name, shownFormula, 'Co', ligands, 'octahedral');
      if (outside < 0) m.formula = shownFormula;
    } else if (topic === 2) {
      const key = value('complex');
      const map = {
        co: ['Pentaamminechloridocobalt(III)', '[Co(NH₃)₅Cl]²⁺', 'Co', ['NH₃','NH₃','NH₃','NH₃','NH₃','Cl⁻'], 'octahedral'],
        fe: ['Hexacyanidoferrate(II)', '[Fe(CN)₆]⁴⁻', 'Fe', Array(6).fill('CN⁻'), 'octahedral'],
        cu: ['Tetraamminecopper(II)', '[Cu(NH₃)₄]²⁺', 'Cu', Array(4).fill('NH₃'), 'square planar'],
        pt: ['Diamminedichloridoplatinum(II)', '[Pt(NH₃)₂Cl₂]', 'Pt', ['NH₃','Cl⁻','NH₃','Cl⁻'], 'square planar']
      }[key];
      m = complex(map[0], map[1], map[2], map[3], map[4]);
    } else if (topic === 3) {
      const map = {
        co: ['Hexaamminecobalt(III)', '[Co(NH₃)₆]³⁺', 'Co', Array(6).fill('NH₃'), 'octahedral'],
        fe: ['Hexacyanidoferrate(II)', '[Fe(CN)₆]⁴⁻', 'Fe', Array(6).fill('CN⁻'), 'octahedral'],
        cu: ['Tetraamminecopper(II)', '[Cu(NH₃)₄]²⁺', 'Cu', Array(4).fill('NH₃'), 'square planar'],
        pt: ['Cisplatin', 'cis-[Pt(NH₃)₂Cl₂]', 'Pt', ['NH₃','NH₃','Cl⁻','Cl⁻'], 'square planar'],
        cr: ['Tetraaquadichloridochromium(III)', '[Cr(H₂O)₄Cl₂]⁺', 'Cr', ['H₂O','H₂O','H₂O','H₂O','Cl⁻','Cl⁻'], 'octahedral']
      }[value('compound')];
      m = complex(map[0], map[1], map[2], map[3], map[4]);
    } else if (topic === 4) {
      const kind = value('kind');
      if (kind === 'geo') {
        const cis = complex('cis-[Pt(NH₃)₂Cl₂]', 'cis-[Pt(NH₃)₂Cl₂]', 'Pt', ['NH₃','NH₃','Cl⁻','Cl⁻'], 'square planar');
        const trans = complex('trans-[Pt(NH₃)₂Cl₂]', 'trans-[Pt(NH₃)₂Cl₂]', 'Pt', ['NH₃','Cl⁻','NH₃','Cl⁻'], 'square planar');
        return { pair: [cis, trans], name: 'Cis / trans platinum isomers', formula: shownFormula };
      }
      if (kind === 'opt') m = complex('Δ / Λ-[Co(en)₃]³⁺', shownFormula, 'Co', ['N(en)','N(en)','N(en)','N(en)','N(en)','N(en)'], 'octahedral', rotationY);
      else if (kind === 'link') m = complex('Nitro / nitrito linkage isomers', shownFormula, 'Co', ['NH₃','NH₃','NH₃','NH₃','NH₃', value('kind') === 'link' ? 'NO₂-N' : 'ONO'], 'octahedral');
      else m = complex('Coordination / ionisation isomer pair', shownFormula, 'Co', ['NH₃','NH₃','NH₃','NH₃','NH₃','Br⁻'], 'octahedral');
    } else if (topic === 5) {
      const map = {
        cof: ['Hexafluoridocobaltate(III)', '[CoF₆]³⁻', 'Co', Array(6).fill('F⁻'), 'octahedral'],
        con: ['Hexaamminecobalt(III)', '[Co(NH₃)₆]³⁺', 'Co', Array(6).fill('NH₃'), 'octahedral'],
        nic: ['Tetracyanonickelate(II)', '[Ni(CN)₄]²⁻', 'Ni', Array(4).fill('CN⁻'), 'square planar'],
        nicl: ['Tetrachloridonickelate(II)', '[NiCl₄]²⁻', 'Ni', Array(4).fill('Cl⁻'), 'tetrahedral']
      }[value('complex')];
      m = complex(map[0], map[1], map[2], map[3], map[4]);
    } else if (topic === 6) {
      const electrons = Number(value('electrons'));
      const ligand = Number(value('s0')) >= 1 ? 'NH₃' : 'F⁻';
      m = complex('Octahedral d' + electrons + ' coordination complex', '[M(' + ligand + ')₆]', 'Fe', Array(6).fill(ligand), 'octahedral');
    } else if (topic === 7) {
      const map = {
        ni: ['Nickel tetracarbonyl', 'Ni(CO)₄', 'Ni', Array(4).fill('CO'), 'tetrahedral'],
        fe: ['Iron pentacarbonyl', 'Fe(CO)₅', 'Fe', Array(5).fill('CO'), 'trigonal bipyramidal'],
        cr: ['Chromium hexacarbonyl', 'Cr(CO)₆', 'Cr', Array(6).fill('CO'), 'octahedral']
      }[value('carbonyl')];
      m = complex(map[0], map[1], map[2], map[3], map[4]);
    } else {
      const map = {
        pt: ['Cisplatin', 'cis-[Pt(NH₃)₂Cl₂]', 'Pt', ['NH₃','NH₃','Cl⁻','Cl⁻'], 'square planar'],
        edta: ['Calcium–EDTA chelate', '[Ca(EDTA)]²⁻', 'Ca', Array(6).fill('EDTA–O'), 'octahedral'],
        b12: ['Vitamin B₁₂ cobalt centre', 'Cobalt coordination complex', 'Co', ['N','N','N','N','N','N'], 'octahedral'],
        rh: ['Wilkinson catalyst', '[RhCl(PPh₃)₃]', 'Rh', ['Cl⁻','PPh₃','PPh₃','PPh₃'], 'square planar'],
        au: ['Dicyanoaurate(I)', '[Au(CN)₂]⁻', 'Au', ['CN⁻','CN⁻'], 'linear'],
        fe: ['Tris(phenanthroline)iron(II)', '[Fe(phen)₃]²⁺', 'Fe', ['N(phen)','N(phen)','N(phen)','N(phen)','N(phen)','N(phen)'], 'octahedral']
      }[value('app')];
      m = complex(map[0], map[1], map[2], map[3], map[4]);
    }
    return { model: m, name: m.name, formula: m.formula };
  }

  function rotate(point) {
    const x = point.x * Math.cos(rotationY) - point.z * Math.sin(rotationY);
    const z = point.x * Math.sin(rotationY) + point.z * Math.cos(rotationY);
    return { x, y: point.y * Math.cos(rotationX) - z * Math.sin(rotationX), z: point.y * Math.sin(rotationX) + z * Math.cos(rotationX) };
  }

  function drawModel(model, cx, cy, maxWidth, maxHeight) {
    const points = model.atoms.map(rotate);
    const projected = points.map((point) => ({ x: cx + point.x * Math.min(maxWidth / 3.2, maxHeight / 3.1, 50), y: cy + point.y * Math.min(maxWidth / 3.2, maxHeight / 3.1, 50), z: point.z }));
    model.bonds.forEach(([a, b]) => {
      const from = projected[a], to = projected[b];
      ctx.beginPath();
      ctx.setLineDash((from.z + to.z) / 2 < 0 ? [4, 4] : []);
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.strokeStyle = '#6f8290';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.setLineDash([]);
    });
    projected.map((point, index) => ({ point, atom: model.atoms[index] })).sort((a, b) => a.point.z - b.point.z).forEach(({ point, atom }) => {
      const color = colors[atom.element] || '#718393';
      lab.particle(ctx, point.x, point.y, atom.element === model.metal ? 18 : 13, color);
      lab.text(ctx, atom.label, point.x, point.y, atom.label.length > 3 ? 8 : 10, atom.element === model.metal ? '#fff' : '#fff', 'center', 700);
    });
    lab.pill(ctx, model.geometry.toUpperCase(), cx, cy + maxHeight * 0.44, lab.ink);
  }

  function paint() {
    const selected = currentModels();
    const models = selected.pair || [selected.model];
    ctx.clearRect(0, 0, width, height);
    ctx.__labW = width;
    ctx.__labH = height;
    if (models.length > 1) {
      drawModel(models[0], width * 0.27, height * 0.43, width * 0.45, height * 0.7);
      drawModel(models[1], width * 0.73, height * 0.43, width * 0.45, height * 0.7);
    } else drawModel(models[0], width / 2, height * 0.43, width * 0.9, height * 0.72);
    title.textContent = selected.name;
    formula.textContent = selected.formula;
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    if (!width || !height) return;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    paint();
  }

  function animate() {
    if (!autoRotate) { frame = 0; return; }
    rotationY += 0.008;
    paint();
    frame = requestAnimationFrame(animate);
  }

  canvas.addEventListener('pointerdown', (event) => {
    dragging = { x: event.clientX, y: event.clientY };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    rotationY += (event.clientX - dragging.x) * 0.012;
    rotationX += (event.clientY - dragging.y) * 0.012;
    dragging = { x: event.clientX, y: event.clientY };
    paint();
  });
  canvas.addEventListener('pointerup', (event) => {
    dragging = null;
    if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointercancel', () => { dragging = null; });
  document.querySelectorAll('select,input').forEach((control) => control.addEventListener('change', paint));
  document.querySelectorAll('input').forEach((control) => control.addEventListener('input', paint));
  document.getElementById('toggle').addEventListener('click', () => {
    autoRotate = !autoRotate;
    if (autoRotate && !frame) frame = requestAnimationFrame(animate);
  });
  document.getElementById('reset').addEventListener('click', () => {
    autoRotate = false;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    rotationX = -0.3;
    rotationY = 0.45;
    paint();
  });
  new ResizeObserver(resize).observe(canvas);
  window.addEventListener('resize', resize);
  resize();
  paint();
})();
