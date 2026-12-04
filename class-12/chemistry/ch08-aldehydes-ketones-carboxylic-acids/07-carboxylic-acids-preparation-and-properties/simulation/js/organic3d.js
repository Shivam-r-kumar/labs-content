(() => {
  'use strict';
  const colors = { C: '#34495e', H: '#f8fafc', O: '#d94f45', Cl: '#2b9b76', Br: '#a94b3f', N: '#3974b8', Na: '#707b85' };
  const atom = (element, x, y, z, extra) => Object.assign({ element, x, y, z }, extra || {});

  function create(name, formula, atoms, bonds) {
    const graph = { name, formula, atoms, bonds };
    const heavyCount = atoms.length;
    for (let index = 0; index < heavyCount; index += 1) {
      const current = atoms[index];
      const valence = current.element === 'C' ? 4 : current.element === 'O' && current.hydroxyl ? 2 : 0;
      if (!valence) continue;
      const attached = bonds.filter((bond) => bond[0] === index || bond[1] === index);
      const used = attached.reduce((sum, bond) => sum + bond[2], 0);
      const missing = Math.max(0, Math.round(valence - used));
      const directions = attached.map((bond) => {
        const other = atoms[bond[0] === index ? bond[1] : bond[0]];
        const dx = other.x - current.x, dy = other.y - current.y, dz = other.z - current.z;
        const length = Math.max(0.001, Math.hypot(dx, dy, dz));
        return [dx / length, dy / length, dz / length];
      });
      const candidates = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map((vector) => {
        const length = Math.hypot(vector[0], vector[1], vector[2]);
        return vector.map((value) => value / length);
      });
      for (let hydrogen = 0; hydrogen < missing; hydrogen += 1) {
        let best = 0, bestScore = Infinity;
        candidates.forEach((direction, candidateIndex) => {
          const score = directions.reduce((sum, other) => sum + direction[0] * other[0] + direction[1] * other[1] + direction[2] * other[2], 0);
          if (score < bestScore) { best = candidateIndex; bestScore = score; }
        });
        const direction = candidates.splice(best, 1)[0] || [0, 0, 1];
        const next = atoms.length;
        atoms.push(atom('H', current.x + direction[0] * 0.78, current.y + direction[1] * 0.78, current.z + direction[2] * 0.78));
        bonds.push([index, next, 1]);
        directions.push(direction);
      }
    }
    return graph;
  }

  function chain(name, formula, count, doubleAt) {
    const atoms = [], bonds = [];
    for (let i = 0; i < count; i += 1) atoms.push(atom('C', i * 1.2, i % 2 ? 0.22 : -0.22, i % 2 ? 0.12 : -0.12));
    for (let i = 0; i < count - 1; i += 1) bonds.push([i, i + 1, i === doubleAt ? 2 : 1]);
    return { name, formula, atoms, bonds };
  }

  function alcohol(name, formula, count, at) {
    const graph = chain(name, formula, count);
    const carbon = graph.atoms[at];
    const oxygen = graph.atoms.length;
    graph.atoms.push(atom('O', carbon.x, carbon.y + 1.25, carbon.z + 0.35, { hydroxyl: true }));
    graph.bonds.push([at, oxygen, 1]);
    return create(name, formula, graph.atoms, graph.bonds);
  }

  function tertButanol() {
    const atoms = [
      atom('C', 0, 0, 0), atom('C', -1.05, 0.65, 0.2), atom('C', 1.05, 0.65, -0.2),
      atom('C', 0, -1.15, 0.2), atom('O', 0, 0.15, 1.3, { hydroxyl: true })
    ];
    return create('2-Methylpropan-2-ol', 'C₄H₁₀O', atoms, [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]]);
  }

  function carbonyl(name, formula, count, carbonIndex, aromatic) {
    if (aromatic) {
      const graph = ring(name, formula);
      const carbon = graph.atoms[0];
      const carbonylCarbon = graph.atoms.length;
      graph.atoms.push(atom('C', carbon.x + 1.12, carbon.y, carbon.z + 0.35));
      graph.bonds.push([0, carbonylCarbon, 1]);
      const oxygen = graph.atoms.length;
      graph.atoms.push(atom('O', carbon.x + 1.55, carbon.y - 0.85, carbon.z + 0.35));
      graph.bonds.push([carbonylCarbon, oxygen, 2]);
      return create(name, formula, graph.atoms, graph.bonds);
    }
    const graph = chain(name, formula, count);
    const carbon = graph.atoms[carbonIndex];
    const oxygen = graph.atoms.length;
    graph.atoms.push(atom('O', carbon.x, carbon.y + 1.2, carbon.z + 0.32));
    graph.bonds.push([carbonIndex, oxygen, 2]);
    return create(name, formula, graph.atoms, graph.bonds);
  }

  function acid(name, formula, count, aromatic) {
    const graph = aromatic ? ring(name, formula) : chain(name, formula, count);
    const index = aromatic ? 0 : graph.atoms.length - 1;
    const carbon = graph.atoms[index];
    const acidCarbon = graph.atoms.length;
    graph.atoms.push(atom('C', carbon.x + 1.15, carbon.y, carbon.z + 0.2));
    graph.bonds.push([index, acidCarbon, 1]);
    const oxygen = graph.atoms.length;
    graph.atoms.push(atom('O', carbon.x + 1.55, carbon.y + 0.95, carbon.z + 0.25));
    graph.bonds.push([acidCarbon, oxygen, 2]);
    const hydroxyl = graph.atoms.length;
    graph.atoms.push(atom('O', carbon.x + 1.55, carbon.y - 0.95, carbon.z - 0.25, { hydroxyl: true }));
    graph.bonds.push([acidCarbon, hydroxyl, 1]);
    return create(name, formula, graph.atoms, graph.bonds);
  }

  function chloroaceticAcid() {
    return create('Chloroethanoic acid', 'C₂H₃ClO₂', [
      atom('C', -0.65, 0, 0), atom('C', 0.65, 0, 0.15),
      atom('O', 1.25, 1.05, 0.3), atom('O', 1.25, -1.05, -0.3, { hydroxyl: true }),
      atom('Cl', -1.65, 0.55, 0.6)
    ], [[0, 1, 1], [1, 2, 2], [1, 3, 1], [0, 4, 1]]);
  }

  function dichloroaceticAcid() {
    return create('Dichloroethanoic acid', 'C₂H₂Cl₂O₂', [
      atom('C', -0.65, 0, 0), atom('C', 0.65, 0, 0.15),
      atom('O', 1.25, 1.05, 0.3), atom('O', 1.25, -1.05, -0.3, { hydroxyl: true }),
      atom('Cl', -1.65, 0.55, 0.6), atom('Cl', -1.65, -0.55, -0.6)
    ], [[0, 1, 1], [1, 2, 2], [1, 3, 1], [0, 4, 1], [0, 5, 1]]);
  }

  function methanoicAcid() {
    return create('Methanoic acid', 'CH₂O₂', [
      atom('C', 0, 0, 0), atom('O', 0.8, 1, 0.2), atom('O', 0.8, -1, -0.2, { hydroxyl: true })
    ], [[0, 1, 2], [0, 2, 1]]);
  }

  function nitrile(name, formula, carbonCount) {
    const atoms = [], bonds = [];
    for (let i = 0; i < carbonCount - 1; i += 1) atoms.push(atom('C', i * 1.1, i % 2 ? 0.15 : -0.15, 0));
    const nitrileCarbon = atoms.length;
    atoms.push(atom('C', nitrileCarbon * 1.1, 0, 0));
    if (nitrileCarbon > 0) bonds.push([nitrileCarbon - 1, nitrileCarbon, 1]);
    const nitrogen = atoms.length;
    atoms.push(atom('N', (nitrileCarbon + 1) * 1.1, 0, 0));
    bonds.push([nitrileCarbon, nitrogen, 3]);
    return create(name, formula, atoms, bonds);
  }

  function acylChloride(aromatic) {
    if (aromatic) {
      const graph = ring('Benzoyl chloride', 'C₇H₅ClO');
      const carbon = graph.atoms.length;
      graph.atoms.push(atom('C', 2.25, 0, 0.8), atom('O', 2.85, 0.95, 1), atom('Cl', 2.85, -0.95, 0.6));
      graph.bonds.push([0, carbon, 1], [carbon, carbon + 1, 2], [carbon, carbon + 2, 1]);
      return create('Benzoyl chloride', 'C₇H₅ClO', graph.atoms, graph.bonds);
    }
    return create('Ethanoyl chloride', 'C₂H₃ClO', [
      atom('C', -0.65, 0, 0), atom('C', 0.65, 0, 0.15), atom('O', 1.25, 1.05, 0.3), atom('Cl', 1.25, -1.05, -0.3)
    ], [[0, 1, 1], [1, 2, 2], [1, 3, 1]]);
  }

  function benzylAlcohol() {
    const graph = ring('Benzyl alcohol', 'C₇H₈O');
    const carbon = graph.atoms.length;
    graph.atoms.push(atom('C', 2.25, 0, 0.8), atom('O', 3.35, 0.2, 1, { hydroxyl: true }));
    graph.bonds.push([0, carbon, 1], [carbon, carbon + 1, 1]);
    return create('Benzyl alcohol', 'C₇H₈O', graph.atoms, graph.bonds);
  }

  function sodiumPhenoxide() {
    const graph = ring('Sodium phenoxide', 'C₆H₅ONa');
    const oxygen = graph.atoms.length;
    graph.atoms.push(atom('O', 2.25, 0, 0.8), atom('Na', 3.25, 0.2, 0.9));
    graph.bonds.push([0, oxygen, 1], [oxygen, oxygen + 1, 1]);
    return create('Sodium phenoxide', 'C₆H₅ONa', graph.atoms, graph.bonds);
  }

  function cumeneHydroperoxide() {
    const graph = ring('Cumene hydroperoxide', 'C₉H₁₂O₂');
    const center = graph.atoms.length;
    graph.atoms.push(atom('C', 2.2, 0, 0.8), atom('C', 3.1, 0.85, 0.9), atom('C', 3.1, -0.85, 0.7));
    graph.bonds.push([0, center, 1], [center, center + 1, 1], [center, center + 2, 1]);
    const firstO = graph.atoms.length;
    graph.atoms.push(atom('O', 2.65, 0.1, 2), atom('O', 3.55, 0.2, 2.1, { hydroxyl: true }));
    graph.bonds.push([center, firstO, 1], [firstO, firstO + 1, 1]);
    return create('Cumene hydroperoxide', 'C₉H₁₂O₂', graph.atoms, graph.bonds);
  }

  function citricAcid() {
    const atoms = [
      atom('C', -2.35, 0, 0), atom('C', -1.1, 0.1, 0.2), atom('C', 0.15, 0, 0),
      atom('C', 1.35, 0.1, 0.2), atom('C', 0.15, 1.35, 0.5), atom('C', 2.55, 0.85, 0.3),
      atom('O', -2.95, 1, 0.3), atom('O', -2.95, -1, -0.3, { hydroxyl: true }),
      atom('O', 0.75, 2.35, 0.7), atom('O', -0.45, 2.05, 0.3, { hydroxyl: true }),
      atom('O', 3.15, 1.8, 0.6), atom('O', 3.15, -0.1, 0, { hydroxyl: true }),
      atom('O', 0.15, -1.15, 0.3, { hydroxyl: true })
    ];
    const bonds = [[0, 1, 1], [1, 2, 1], [2, 3, 1], [2, 4, 1], [3, 5, 1], [0, 6, 2], [0, 7, 1], [4, 8, 2], [4, 9, 1], [5, 10, 2], [5, 11, 1], [2, 12, 1]];
    return create('Citric acid · illustrative', 'C₆H₈O₇', atoms, bonds);
  }

  function anisole() {
    const graph = ring('Anisole', 'C₇H₈O');
    const oxygen = graph.atoms.length;
    graph.atoms.push(atom('O', 2.25, 0, 0.8), atom('C', 3.35, 0.1, 0.8));
    graph.bonds.push([0, oxygen, 1], [oxygen, oxygen + 1, 1]);
    return create(graph.name, graph.formula, graph.atoms, graph.bonds);
  }

  function ring(name, formula, substituent) {
    const atoms = [], bonds = [];
    for (let i = 0; i < 6; i += 1) {
      const angle = Math.PI * 2 * i / 6;
      atoms.push(atom('C', Math.cos(angle) * 1.2, Math.sin(angle) * 1.2, i % 2 ? 0.12 : -0.12));
      bonds.push([i, (i + 1) % 6, 1.5]);
    }
    if (substituent === 'O') {
      atoms.push(atom('O', 2.25, 0, 0.8, { hydroxyl: true }));
      bonds.push([0, 6, 1]);
    }
    return { name, formula, atoms, bonds };
  }

  function ether(name, formula, leftCount, rightCount) {
    const atoms = [], bonds = [];
    for (let i = 0; i < leftCount; i += 1) atoms.push(atom('C', -1.35 - i * 1.05, i % 2 ? 0.2 : -0.2, 0));
    const oxygen = atoms.length;
    atoms.push(atom('O', 0, 0, 0.25));
    bonds.push([leftCount - 1, oxygen, 1]);
    for (let i = 0; i < rightCount; i += 1) atoms.push(atom('C', 1.25 + i * 1.05, i % 2 ? -0.2 : 0.2, 0.1));
    bonds.push([oxygen, oxygen + 1, 1]);
    for (let i = 0; i < leftCount - 1; i += 1) bonds.push([i, i + 1, 1]);
    for (let i = oxygen + 1; i < atoms.length - 1; i += 1) bonds.push([i, i + 1, 1]);
    return create(name, formula, atoms, bonds);
  }

  function halide(name, formula, count) {
    const graph = chain(name, formula, count);
    const index = graph.atoms.length;
    const last = graph.atoms[count - 1];
    graph.atoms.push(atom('Br', last.x + 0.2, last.y + 1.2, last.z + 0.6));
    graph.bonds.push([count - 1, index, 1]);
    return create(name, formula, graph.atoms, graph.bonds);
  }

  function build(chapter, topic, value) {
    const v = String(value || '').toLowerCase();
    if (chapter === 7) {
      if (v === 'phenoxide') return sodiumPhenoxide();
      if (v === 'cumene') return cumeneHydroperoxide();
      if (v === 'phenol') {
        const graph = ring('Phenol', 'C₆H₆O', 'O');
        return create(graph.name, graph.formula, graph.atoms, graph.bonds);
      }
      if (v === 'anisole') return anisole();
      if (v === 'ether') return topic === 1 ? ether('Methoxyethane', 'C₃H₈O', 1, 2) : ether('Dimethyl ether', 'C₂H₆O', 1, 1);
      if (v === 'methyl' && topic === 8) return halide('1-Bromopropane', 'C₃H₇Br', 3);
      if (v === 'methyl') return ether('Methoxyethane', 'C₃H₈O', 1, 2);
      if (v === 'diethyl') return ether('Diethyl ether', 'C₄H₁₀O', 2, 2);
      if (v === 'dimethyl') return ether('Dimethyl ether', 'C₂H₆O', 1, 1);
      if (v === 'diol') return create('Ethane-1,2-diol', 'C₂H₆O₂', [atom('C', -0.65, 0, 0), atom('C', 0.65, 0, 0.15), atom('O', -1.25, 1.05, 0.3, { hydroxyl: true }), atom('O', 1.25, 1.05, -0.3, { hydroxyl: true })], [[0, 1, 1], [0, 2, 1], [1, 3, 1]]);
      if (v === 'tert' || v === 'tertiary') return tertButanol();
      if (v === 'primary') return topic === 8 ? halide('Bromoethane', 'C₂H₅Br', 2) : alcohol('Ethanol', 'C₂H₆O', 2, 1);
      if (v === 'secondary') return alcohol('Propan-2-ol', 'C₃H₈O', 3, 1);
      if (v === 'propan2') return alcohol('Propan-2-ol', 'C₃H₈O', 3, 1);
      if (v === 'propanol') return /propan-1/i.test(item && (item.name || item.alcohol || item.label) || '') ? alcohol('Propan-1-ol', 'C₃H₈O', 3, 2) : alcohol('Propan-2-ol', 'C₃H₈O', 3, 1);
      if (v === 'butanol') return /butan-2/i.test(item && (item.name || item.alcohol || item.label) || '') ? alcohol('Butan-2-ol', 'C₄H₁₀O', 4, 1) : alcohol('Butan-1-ol', 'C₄H₁₀O', 4, 3);
      if (v === 'benzyl') return benzylAlcohol();
      if (v === 'ethene' || v === 'propene') {
        const graph = v === 'ethene' ? chain('Ethene', 'C₂H₄', 2, 0) : chain('Propene', 'C₃H₆', 3, 0);
        graph.bonds[0][2] = 2;
        return create(graph.name, graph.formula, graph.atoms, graph.bonds);
      }
      if (v === 'ethanal') return carbonyl('Ethanal', 'C₂H₄O', 2, 1, false);
      if (v === 'propanone' || v === 'acetone') return carbonyl('Propanone', 'C₃H₆O', 3, 1, false);
      if (v === 'bromoethane') return halide('Bromoethane', 'C₂H₅Br', 2);
      if (v === '2bromopropane') return halide('2-Bromopropane', 'C₃H₇Br', 3);
      if (v === 'ethanol') return alcohol('Ethanol', 'C₂H₆O', 2, 1);
      if (v === 'methanol') return alcohol('Methanol', 'CH₄O', 1, 0);
      return alcohol('Ethanol', 'C₂H₆O', 2, 1);
    }
    if (v === 'phenol' || v === 'benzaldehyde' || v.indexOf('benzoic') === 0 || v === 'benzoate') {
      if (v === 'benzaldehyde') return carbonyl('Benzaldehyde', 'C₇H₆O', 1, 0, true);
      if (v.indexOf('benzoic') === 0 || v === 'benzoate') return acid('Benzoic acid', 'C₇H₆O₂', 1, true);
      const graph = ring('Phenol', 'C₆H₆O', 'O');
      return create(graph.name, graph.formula, graph.atoms, graph.bonds);
    }
    if (v === 'chloroacetic') return chloroaceticAcid();
    if (v === 'dichloroacetic') return dichloroaceticAcid();
    if (v === 'formic' || v.indexOf('formic-') === 0 || v === 'methanoic') return methanoicAcid();
    if (v.indexOf('citric') === 0) return citricAcid();
    if (v === 'ethanoic' || v.indexOf('ethanoic-') === 0 || v === 'acetic' || v === 'acetate') return acid('Ethanoic acid', 'C₂H₄O₂', 1, false);
    if (v === 'ethanenitrile') return nitrile('Ethanenitrile', 'C₂H₃N', 1);
    if (v === 'propanenitrile') return nitrile('Propanenitrile', 'C₃H₅N', 2);
    if (v === 'butanenitrile') return nitrile('Butanenitrile', 'C₄H₇N', 3);
    if (v === 'ethanoyl') return acylChloride(false);
    if (v === 'benzoyl') return acylChloride(true);
    if (v.indexOf('acid') >= 0 || v === 'propionic' || v === 'propanoate' || v === 'benzoate') {
      if (v.indexOf('benzo') >= 0) return acid('Benzoic acid', 'C₇H₆O₂', 1, true);
      const count = v.indexOf('propano') >= 0 || v === 'propionic' ? 2 : v.indexOf('butano') >= 0 ? 3 : 1;
      const name = count === 2 ? 'Propanoic acid' : count === 3 ? 'Butanoic acid' : 'Ethanoic acid';
      const formula = count === 2 ? 'C₃H₆O₂' : count === 3 ? 'C₄H₈O₂' : 'C₂H₄O₂';
      return acid(name, formula, count, false);
    }
    if (v === 'methanal' || v === 'formaldehyde' || v === 'formalin' || v === 'resin') return carbonyl('Methanal', 'CH₂O', 1, 0, false);
    if (v === 'ethanal') return carbonyl('Ethanal', 'C₂H₄O', 2, 1, false);
    if (v === 'propanal') return carbonyl('Propanal', 'C₃H₆O', 3, 2, false);
    if (v === 'acetone' || v === 'propanone') return carbonyl('Propanone', 'C₃H₆O', 3, 1, false);
    if (v === 'butanone') return carbonyl('Butan-2-one', 'C₄H₈O', 4, 1, false);
    if (v === 'cyclohexanone') return carbonyl('Cyclohexanone', 'C₆H₁₀O', 6, 0, false);
    if (v === 'ethanol') return alcohol('Ethanol', 'C₂H₆O', 2, 1);
    if (v.indexOf('nitrile') >= 0) return create('Propanenitrile', 'C₃H₅N', [atom('C', -1, 0, 0), atom('C', 0.2, 0.2, 0), atom('C', 1.35, 0, 0), atom('N', 2.45, 0, 0)], [[0, 1, 1], [1, 2, 1], [2, 3, 3]]);
    return carbonyl('Ethanal', 'C₂H₄O', 2, 1, false);
  }

  function project(value, rotationX, rotationY) {
    const x = value.x * Math.cos(rotationY) - value.z * Math.sin(rotationY);
    const z1 = value.x * Math.sin(rotationY) + value.z * Math.cos(rotationY);
    return { x, y: value.y * Math.cos(rotationX) - z1 * Math.sin(rotationX), z: value.y * Math.sin(rotationX) + z1 * Math.cos(rotationX) };
  }

  function draw(ctx, width, height, graph, rotationX, rotationY) {
    ctx.clearRect(0, 0, width, height);
    if (!graph || !graph.atoms.length || width <= 0 || height <= 0) return;
    const points = graph.atoms.map((value) => project(value, rotationX, rotationY));
    const bounds = points.reduce((b, p) => ({ minX: Math.min(b.minX, p.x), maxX: Math.max(b.maxX, p.x), minY: Math.min(b.minY, p.y), maxY: Math.max(b.maxY, p.y) }), { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity });
    const scale = Math.min((width - 36) / Math.max(1.2, bounds.maxX - bounds.minX), (height - 28) / Math.max(1.2, bounds.maxY - bounds.minY), 38);
    const originX = width / 2 - (bounds.minX + bounds.maxX) * scale / 2;
    const originY = height / 2 - (bounds.minY + bounds.maxY) * scale / 2;
    const screen = points.map((p) => ({ x: originX + p.x * scale, y: originY + p.y * scale, z: p.z }));
    graph.bonds.slice().sort((a, b) => (screen[a[0]].z + screen[a[1]].z) - (screen[b[0]].z + screen[b[1]].z)).forEach((bond) => {
      const a = screen[bond[0]], b = screen[bond[1]];
      const dx = b.x - a.x, dy = b.y - a.y, length = Math.max(1, Math.hypot(dx, dy));
      const offsetX = -dy / length * 2, offsetY = dx / length * 2;
      const count = bond[2] >= 2.5 ? 3 : bond[2] >= 1.5 ? 2 : 1;
      for (let line = 0; line < count; line += 1) {
        const shift = (line - (count - 1) / 2) * 4;
        ctx.beginPath();
        ctx.moveTo(a.x + offsetX * shift, a.y + offsetY * shift);
        ctx.lineTo(b.x + offsetX * shift, b.y + offsetY * shift);
        ctx.strokeStyle = '#596c7a';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    });
    points.map((p, index) => ({ p, index })).sort((a, b) => a.p.z - b.p.z).forEach(({ p, index }) => {
      const element = graph.atoms[index].element;
      const radius = element === 'H' ? 5 : element === 'C' ? 12 : 14;
      const gradient = ctx.createRadialGradient(p.x - radius * 0.35, p.y - radius * 0.4, 1, p.x, p.y, radius * 1.2);
      gradient.addColorStop(0, '#fff');
      gradient.addColorStop(0.2, colors[element] || '#64798b');
      gradient.addColorStop(1, colors[element] || '#64798b');
      ctx.beginPath();
      ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();
      ctx.strokeStyle = 'rgba(23,50,77,.2)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      if (element !== 'H') {
        ctx.fillStyle = '#fff';
        ctx.font = '700 10px system-ui,sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(element, p.x, p.y);
      }
    });
  }

  function forItem(item, result, topicNo, chapterNo) {
    const graph = build(chapterNo, topicNo, item && item.value);
    return {
      ...graph,
      name: item && (item.name || item.alcohol || item.precursor) || graph.name,
      formula: item && (item.formula || item.structure || item.salt) || graph.formula
    };
  }

  window.OrganicMolecule3D = { forItem, draw };
})();
