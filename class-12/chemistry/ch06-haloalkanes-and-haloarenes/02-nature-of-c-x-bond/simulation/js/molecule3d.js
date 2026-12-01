(() => {
  const colors = { C: '#34495e', H: '#f8fafc', O: '#d94f45', N: '#3974b8', F: '#68a85d', Cl: '#2b9b76', Br: '#a94b3f', I: '#8154a5', S: '#d4a72c' };
  const atom = (element, x, y, z, extra) => Object.assign({ element, x, y, z }, extra || {});

  function model(name, formula, atoms, bonds) {
    const graph = { name, formula, atoms, bonds };
    addHydrogens(graph);
    return graph;
  }

  function addHydrogens(graph) {
    const heavyCount = graph.atoms.length;
    for (let index = 0; index < heavyCount; index += 1) {
      const current = graph.atoms[index];
      const valence = current.element === 'C' ? 4 : current.element === 'O' && current.hydroxyl ? 2 : 0;
      if (!valence) continue;
      const attached = graph.bonds.filter((bond) => bond[0] === index || bond[1] === index);
      const used = attached.reduce((sum, bond) => sum + bond[2], 0);
      const missing = Math.max(0, Math.round(valence - used));
      const neighborDirections = attached.map((bond) => {
        const other = graph.atoms[bond[0] === index ? bond[1] : bond[0]];
        const dx = other.x - current.x, dy = other.y - current.y, dz = other.z - current.z;
        const length = Math.max(0.001, Math.hypot(dx, dy, dz));
        return [dx / length, dy / length, dz / length];
      });
      const candidates = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map((v) => {
        const length = Math.hypot(v[0], v[1], v[2]);
        return v.map((n) => n / length);
      });
      for (let hydrogen = 0; hydrogen < missing; hydrogen += 1) {
        let best = 0, bestScore = Infinity;
        candidates.forEach((direction, candidateIndex) => {
          const score = neighborDirections.reduce((sum, other) => sum + direction[0] * other[0] + direction[1] * other[1] + direction[2] * other[2], 0);
          if (score < bestScore) { best = candidateIndex; bestScore = score; }
        });
        const direction = candidates.splice(best, 1)[0] || [0, 0, 1];
        const hydrogenIndex = graph.atoms.length;
        graph.atoms.push(atom('H', current.x + direction[0] * 0.82, current.y + direction[1] * 0.82, current.z + direction[2] * 0.82));
        graph.bonds.push([index, hydrogenIndex, 1]);
        neighborDirections.push(direction);
      }
    }
    return graph;
  }

  function chain(name, formula, count, halogen, halogenAt, doubleAt) {
    const atoms = [], bonds = [];
    for (let i = 0; i < count; i += 1) atoms.push(atom('C', i * 1.25, i % 2 ? 0.32 : -0.32, i % 2 ? 0.22 : -0.22));
    for (let i = 0; i < count - 1; i += 1) bonds.push([i, i + 1, i === doubleAt ? 2 : 1]);
    if (halogen) {
      const carbon = atoms[halogenAt];
      const vector = halogenAt === 0 ? [-0.5, -0.4, 1] : halogenAt === count - 1 ? [0.5, 0.4, 1] : [0, -0.3, 1];
      const length = Math.hypot(vector[0], vector[1], vector[2]);
      const halogenIndex = atoms.length;
      atoms.push(atom(halogen, carbon.x + vector[0] / length * 1.35, carbon.y + vector[1] / length * 1.35, carbon.z + vector[2] / length * 1.35));
      bonds.push([halogenAt, halogenIndex, 1]);
    }
    return model(name, formula, atoms, bonds);
  }

  function tertButylHalide(name, halogen) {
    const atoms = [atom('C', 0, 0, 0), atom('C', -1.05, 0.48, 0), atom('C', 1.05, 0.48, 0), atom('C', 0, -1.05, 0)];
    const bonds = [[0, 1, 1], [0, 2, 1], [0, 3, 1]];
    const halogenIndex = atoms.length;
    atoms.push(atom(halogen, 0, 0.15, 1.35));
    bonds.push([0, halogenIndex, 1]);
    return model(name, 'C₄H₉' + halogen, atoms, bonds);
  }

  function aromatic(name, formula, halogen, extra) {
    const atoms = [], bonds = [];
    for (let i = 0; i < 6; i += 1) {
      const angle = Math.PI * 2 * i / 6;
      atoms.push(atom('C', Math.cos(angle) * 1.25, Math.sin(angle) * 1.25, i % 2 ? 0.08 : -0.08));
      bonds.push([i, (i + 1) % 6, 1.5]);
    }
    const attach = (element, ringIndex, vector, order) => {
      const origin = atoms[ringIndex];
      const length = Math.hypot(vector[0], vector[1], vector[2]);
      const next = atoms.length;
      atoms.push(atom(element, origin.x + vector[0] / length * 1.35, origin.y + vector[1] / length * 1.35, origin.z + vector[2] / length * 1.35, element === 'O' && extra && extra.hydroxyl ? { hydroxyl: true } : null));
      bonds.push([ringIndex, next, order || 1]);
      return next;
    };
    const halogenAt = 0;
    if (halogen) {
      const angle = Math.PI * 2 * halogenAt / 6;
      attach(halogen, halogenAt, [Math.cos(angle), Math.sin(angle), 0.9]);
    }
    if (extra && extra.methylAt !== undefined) {
      const angle = Math.PI * 2 * extra.methylAt / 6;
      attach('C', extra.methylAt, [Math.cos(angle), Math.sin(angle), 1]);
    }
    if (extra && extra.ethylAt !== undefined) {
      const angle = Math.PI * 2 * extra.ethylAt / 6;
      const firstCarbon = attach('C', extra.ethylAt, [Math.cos(angle), Math.sin(angle), 1]);
      const first = atoms[firstCarbon];
      const secondCarbon = atoms.length;
      atoms.push(atom('C', first.x + Math.cos(angle) * 1.15, first.y + Math.sin(angle) * 1.15, first.z + 0.15));
      bonds.push([firstCarbon, secondCarbon, 1]);
    }
    if (extra && extra.diazonium) {
      const nitrogen = attach('N', 0, [1, 0, 0.8]);
      const second = atoms.length;
      atoms.push(atom('N', atoms[nitrogen].x + 1.1, atoms[nitrogen].y, atoms[nitrogen].z + 0.25));
      bonds.push([nitrogen, second, 3]);
    }
    if (extra && extra.nitro) {
      const nitrogen = attach('N', 3, [0, -1, 0.9]);
      const oxygen1 = atoms.length;
      atoms.push(atom('O', atoms[nitrogen].x - 0.75, atoms[nitrogen].y - 0.65, atoms[nitrogen].z + 0.25));
      const oxygen2 = atoms.length;
      atoms.push(atom('O', atoms[nitrogen].x + 0.75, atoms[nitrogen].y - 0.65, atoms[nitrogen].z - 0.25));
      bonds.push([nitrogen, oxygen1, 1.5], [nitrogen, oxygen2, 1.5]);
    }
    return model(name, formula, atoms, bonds);
  }

  function alcohol(name, secondary) {
    if (!secondary) {
      return model(name, 'C₂H₆O', [atom('C', -0.7, 0, 0), atom('C', 0.55, 0.35, 0.2), atom('O', 1.55, -0.25, 0.3, { hydroxyl: true })], [[0, 1, 1], [1, 2, 1]]);
    }
    return model(name, 'C₃H₈O', [atom('C', -1.2, 0.4, -0.1), atom('C', 0, 0, 0), atom('C', 1.2, 0.4, 0.1), atom('O', 0, 1.25, 0.9, { hydroxyl: true })], [[0, 1, 1], [1, 2, 1], [1, 3, 1]]);
  }

  function tetrahalomethane(name, formula, substituents) {
    const atoms = [atom('C', 0, 0, 0)], bonds = [];
    const vectors = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]];
    substituents.forEach((element, index) => {
      const v = vectors[index], next = atoms.length;
      atoms.push(atom(element, v[0] * 1.15, v[1] * 1.15, v[2] * 1.15));
      bonds.push([0, next, 1]);
    });
    return model(name, formula, atoms, bonds);
  }

  function dihalide() {
    return model('1,2-Dichloroethane', 'C₂H₄Cl₂', [atom('C', -0.6, 0, -0.1), atom('C', 0.6, 0, 0.1), atom('Cl', -1.5, 0.8, 0.7), atom('Cl', 1.5, -0.8, 0.7)], [[0,1,1],[0,2,1],[1,3,1]]);
  }

  function hfc() {
    const atoms = [atom('C', -0.65, 0, 0), atom('C', 0.65, 0, 0)];
    const bonds = [[0, 1, 1]];
    const firstF = atoms.length;
    atoms.push(atom('F', -1.25, 0.9, 0.55));
    bonds.push([0, firstF, 1]);
    [[0.35, 0.9, 0.7], [1.5, 0.45, -0.55], [0.85, -1.1, 0.55]].forEach((point) => {
      const next = atoms.length;
      atoms.push(atom('F', point[0], point[1], point[2]));
      bonds.push([1, next, 1]);
    });
    return model('Hydrofluorocarbon · illustrative', 'C₂H₂F₄', atoms, bonds);
  }

  function ddt() {
    const atoms = [], bonds = [];
    function ring(offset, z, chlorine) {
      const start = atoms.length;
      for (let i = 0; i < 6; i += 1) {
        const angle = Math.PI * 2 * i / 6;
        atoms.push(atom('C', offset + Math.cos(angle) * 1.2, Math.sin(angle) * 1.2, z));
        bonds.push([start + i, start + (i + 1) % 6, 1.5]);
      }
      const cl = atoms.length;
      atoms.push(atom('Cl', offset + 2.4, 0, z + 0.8));
      bonds.push([start, cl, 1]);
      return start + 3;
    }
    const left = ring(-2.2, -0.15, true), right = ring(2.2, 0.15, true);
    const central = atoms.length;
    atoms.push(atom('C', 0, 0, 0.1), atom('C', 0, -1.35, 0.15));
    bonds.push([left, central, 1], [right, central, 1], [central, central + 1, 1]);
    ['Cl', 'Cl', 'Cl'].forEach((element, index) => {
      const angle = index * Math.PI * 2 / 3;
      const next = atoms.length;
      atoms.push(atom(element, Math.cos(angle) * 0.85, -1.35 + Math.sin(angle) * 0.85, 0.95));
      bonds.push([central + 1, next, 1]);
    });
    return model('DDT', 'C₁₄H₉Cl₅', atoms, bonds);
  }

  function moleculeFor(item, result, topicNo) {
    const value = item && item.value || '';
    const halogen = ({ fluoro: 'F', chloro: 'Cl', bromo: 'Br', iodo: 'I' })[value] || (item && item.halogen) || 'Cl';
    const choices = {
      1: {
        primary: () => chain('1-Chloropropane', 'C₃H₇Cl', 3, 'Cl', 0),
        secondary: () => chain('2-Bromopropane', 'C₃H₇Br', 3, 'Br', 1),
        tertiary: () => tertButylHalide('2-Chloro-2-methylpropane', 'Cl'),
        allyl: () => chain('3-Chloroprop-1-ene', 'C₃H₅Cl', 3, 'Cl', 2, 0),
        vinyl: () => chain('Chloroethene', 'C₂H₃Cl', 2, 'Cl', 1, 0),
        aryl: () => aromatic('Chlorobenzene', 'C₆H₅Cl', 'Cl'),
        chain: () => chain('2-Bromobutane', 'C₄H₉Br', 4, 'Br', 1),
        branch: () => tertButylHalide('2-Chloro-2-methylpropane', 'Cl'),
        twohalogens: () => dihalide(),
        aromatic: () => aromatic('1-Bromo-4-methylbenzene', 'C₇H₇Br', 'Br', { methylAt: 3 })
      },
      2: {
        fluoro: () => chain('Fluoroethane', 'C₂H₅F', 2, 'F', 1),
        chloro: () => chain('Chloroethane', 'C₂H₅Cl', 2, 'Cl', 1),
        bromo: () => chain('Bromoethane', 'C₂H₅Br', 2, 'Br', 1),
        iodo: () => chain('Iodoethane', 'C₂H₅I', 2, 'I', 1)
      },
      3: {
        ethanol: () => alcohol('Ethanol', false),
        propanol: () => alcohol('Propan-2-ol', true),
        ethyl: () => chain('Bromoethane', 'C₂H₅Br', 2, 'Br', 1),
        propyl: () => chain('1-Chloropropane', 'C₃H₇Cl', 3, 'Cl', 0),
        chloride: () => aromatic('Benzenediazonium ion', 'C₆H₅N₂⁺', null, { diazonium: true }),
        bromide: () => aromatic('Benzenediazonium ion', 'C₆H₅N₂⁺', null, { diazonium: true })
      },
      4: {
        bromoethane: () => chain('Bromoethane', 'C₂H₅Br', 2, 'Br', 1),
        chloropropane: () => chain('1-Chloropropane', 'C₃H₇Cl', 3, 'Cl', 0),
        chloroform: () => tetrahalomethane('Chloroform', 'CHCl₃', ['Cl','Cl','Cl','H']),
        'carbon-tet': () => tetrahalomethane('Carbon tetrachloride', 'CCl₄', ['Cl','Cl','Cl','Cl']),
        chlorobenzene: () => aromatic('Chlorobenzene', 'C₆H₅Cl', 'Cl'),
        bromobenzene: () => aromatic('Bromobenzene', 'C₆H₅Br', 'Br'),
        iodobenzene: () => aromatic('Iodobenzene', 'C₆H₅I', 'I'),
        fluoromethane: () => tetrahalomethane('Fluoromethane', 'CH₃F', ['F','H','H','H']),
        chloromethane: () => tetrahalomethane('Chloromethane', 'CH₃Cl', ['Cl','H','H','H']),
        bromomethane: () => tetrahalomethane('Bromomethane', 'CH₃Br', ['Br','H','H','H']),
        iodomethane: () => tetrahalomethane('Iodomethane', 'CH₃I', ['I','H','H','H'])
      },
      5: {
        methyl: () => chain('Methyl halide', 'CH₃X', 1, 'Cl', 0),
        primary: () => chain('Bromoethane', 'C₂H₅Br', 2, 'Br', 0),
        secondary: () => chain('2-Bromopropane', 'C₃H₇Br', 3, 'Br', 1),
        tertiary: () => tertButylHalide('2-Bromo-2-methylpropane', 'Br'),
        butane: () => chain('2-Bromobutane', 'C₄H₉Br', 4, 'Br', 1)
      },
      6: {
        ch3: () => chain('2-Bromobutane', 'C₄H₉Br', 4, 'Br', 1),
        achiral: () => chain('1-Bromobutane', 'C₄H₉Br', 4, 'Br', 0),
        tert: () => tertButylHalide('2-Bromo-2-methylpropane', 'Br'),
        r: () => chain('2-Bromobutane · enantiomer', 'C₄H₉Br', 4, 'Br', 1),
        s: () => chain('2-Bromobutane · enantiomer', 'C₄H₉Br', 4, 'Br', 1),
        racemate: () => chain('2-Bromobutane · chiral substrate', 'C₄H₉Br', 4, 'Br', 1),
        ionpair: () => chain('2-Bromobutane · chiral substrate', 'C₄H₉Br', 4, 'Br', 1)
      },
      7: {
        primary: () => chain('1-Bromobutane', 'C₄H₉Br', 4, 'Br', 0),
        secondary: () => chain('2-Bromobutane', 'C₄H₉Br', 4, 'Br', 1),
        tertiary: () => tertButylHalide('2-Bromo-2-methylpropane', 'Br')
      },
      8: {
        chlorobenzene: () => aromatic('Chlorobenzene', 'C₆H₅Cl', 'Cl'),
        bromobenzene: () => aromatic('Bromobenzene', 'C₆H₅Br', 'Br'),
        nitro: () => aromatic('p-Nitrochlorobenzene', 'C₆H₄ClNO₂', 'Cl', { nitro: true, halogenAt: 3 }),
        fittig: () => model('Biphenyl', 'C₁₂H₁₀', Array.from({length:12},(_,i)=>atom('C',Math.cos(i*Math.PI/3)*1.1+(i<6?-1.35:1.35),Math.sin(i*Math.PI/3)*1.1,0)), [[0,1,1.5],[1,2,1.5],[2,3,1.5],[3,4,1.5],[4,5,1.5],[5,0,1.5],[6,7,1.5],[7,8,1.5],[8,9,1.5],[9,10,1.5],[10,11,1.5],[11,6,1.5],[0,6,1]]),
        'wurtz-fittig': () => aromatic('Ethylbenzene', 'C₈H₁₀', null, { ethylAt: 0 })
      },
      9: {
        ddt: () => ddt(),
        cfcs: () => tetrahalomethane('Dichlorodifluoromethane (CFC)', 'CCl₂F₂', ['Cl','Cl','F','F']),
        chloroform: () => tetrahalomethane('Chloroform', 'CHCl₃', ['Cl','Cl','Cl','H']),
        'carbon-tet': () => tetrahalomethane('Carbon tetrachloride', 'CCl₄', ['Cl','Cl','Cl','Cl']),
        cfc: () => tetrahalomethane('Dichlorodifluoromethane (CFC)', 'CCl₂F₂', ['Cl','Cl','F','F']),
        'non-ozone': () => hfc(),
        low: () => ddt(),
        high: () => ddt()
      }
    };
    if (topicNo === 2 && !choices[2][value] && item) return chain(item.name || 'Haloalkane', 'C₂H₅' + halogen, 2, halogen, 1);
    const create = choices[topicNo] && choices[topicNo][value];
    if (create) return create();
    return chain(item && (item.name || item.label) || 'Haloalkane', item && item.formula || 'C₂H₅Cl', 2, halogen, 1);
  }

  function project(atomValue, rotationX, rotationY) {
    const x = atomValue.x * Math.cos(rotationY) - atomValue.z * Math.sin(rotationY);
    const z1 = atomValue.x * Math.sin(rotationY) + atomValue.z * Math.cos(rotationY);
    return { x, y: atomValue.y * Math.cos(rotationX) - z1 * Math.sin(rotationX), z: atomValue.y * Math.sin(rotationX) + z1 * Math.cos(rotationX) };
  }

  function drawOne(ctx, graph, cx, cy, width, height, rotationX, rotationY) {
    if (!graph || !graph.atoms.length) return;
    const points = graph.atoms.map((value) => project(value, rotationX, rotationY));
    const bounds = points.reduce((b, p) => ({ minX: Math.min(b.minX,p.x), maxX: Math.max(b.maxX,p.x), minY: Math.min(b.minY,p.y), maxY: Math.max(b.maxY,p.y) }), { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity });
    const scale = Math.min((width - 42) / Math.max(1.2, bounds.maxX - bounds.minX), (height - 34) / Math.max(1.2, bounds.maxY - bounds.minY), 38);
    const originX = cx - (bounds.minX + bounds.maxX) * scale / 2;
    const originY = cy - (bounds.minY + bounds.maxY) * scale / 2;
    const screen = points.map((p) => ({ x: originX + p.x * scale, y: originY + p.y * scale, z: p.z }));
    graph.bonds.slice().sort((a,b) => (screen[a[0]].z + screen[a[1]].z) - (screen[b[0]].z + screen[b[1]].z)).forEach((bond) => {
      const a = screen[bond[0]], b = screen[bond[1]];
      const isHydrogen = graph.atoms[bond[0]].element === 'H' || graph.atoms[bond[1]].element === 'H';
      const dx = b.x - a.x, dy = b.y - a.y, length = Math.max(1, Math.hypot(dx,dy));
      const offsetX = -dy / length * 2, offsetY = dx / length * 2;
      const count = bond[2] >= 2.5 ? 3 : bond[2] >= 1.5 ? 2 : 1;
      for (let line = 0; line < count; line += 1) {
        const shift = (line - (count - 1) / 2) * 4;
        ctx.beginPath();
        ctx.setLineDash((a.z + b.z) / 2 < -0.18 ? [3, 3] : []);
        ctx.moveTo(a.x + offsetX * shift, a.y + offsetY * shift);
        ctx.lineTo(b.x + offsetX * shift, b.y + offsetY * shift);
        ctx.strokeStyle = '#596c7a';
        ctx.lineWidth = isHydrogen ? 1.2 : 2;
        ctx.stroke();
        ctx.setLineDash([]);
      }
    });
    points.map((p,i)=>({p,i})).sort((a,b)=>a.p.z-b.p.z).forEach(({p,i}) => {
      const element = graph.atoms[i].element;
      const radius = element === 'H' ? 5 : element === 'C' ? 12 : 14;
      if (window.SolutionLab) window.SolutionLab.particle(ctx, p.x, p.y, radius, colors[element] || '#64798b');
      else { ctx.beginPath(); ctx.arc(p.x,p.y,radius,0,Math.PI*2); ctx.fillStyle=colors[element]||'#64798b'; ctx.fill(); }
      if (element !== 'H') {
        ctx.fillStyle = '#fff';
        ctx.font = '700 10px system-ui,sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(element, p.x, p.y);
      }
    });
  }

  function draw(ctx, width, height, selected, rotationX, rotationY) {
    ctx.clearRect(0, 0, width, height);
    if (selected && selected.pair) {
      drawOne(ctx, selected.pair[0], width * 0.27, height * 0.48, width * 0.48, height * 0.84, rotationX, rotationY);
      drawOne(ctx, selected.pair[1], width * 0.73, height * 0.48, width * 0.48, height * 0.84, rotationX, rotationY);
    } else drawOne(ctx, selected, width / 2, height * 0.5, width, height * 0.9, rotationX, rotationY);
  }

  function forItem(item, result, topicNo) {
    if (result && result.visualType === 'beakers') {
      const first = moleculeFor(result.sampleA, result, topicNo);
      const second = moleculeFor(result.sampleB, result, topicNo);
      return { pair: [first, second], name: first.name + '  |  ' + second.name, formula: first.formula + '  |  ' + second.formula };
    }
    return moleculeFor(item, result, topicNo);
  }

  window.HalideMolecule3D = { forItem, draw };
})();
