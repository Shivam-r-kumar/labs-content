(() => {
  const help = (title, description, controls, visuals) => ({ title, description, controls: controls.map(([label, text]) => ({ label, text })), visuals: visuals.map(([label, text]) => ({ label, text })) });
  const experiment = (title, items, calculate, guide, challenge, extra) => Object.assign({ title, items, calculate, guide, challenge }, extra || {});
  const halogens = [
    { value: 'fluoro', label: 'Fluoroethane · C–F', name: 'C–F bond', electronegativity: 4.0, bond: 1.39, strength: 100, leaving: 20 },
    { value: 'chloro', label: 'Chloroethane · C–Cl', name: 'C–Cl bond', electronegativity: 3.2, bond: 1.78, strength: 77, leaving: 55 },
    { value: 'bromo', label: 'Bromoethane · C–Br', name: 'C–Br bond', electronegativity: 3.0, bond: 1.94, strength: 65, leaving: 78 },
    { value: 'iodo', label: 'Iodoethane · C–I', name: 'C–I bond', electronegativity: 2.7, bond: 2.14, strength: 52, leaving: 100 }
  ];
  const experiments = {
    polarity: experiment('C–X bond polarity', halogens, (item) => ({
      readout: [item.name, 'Cδ+—Xδ−', 'Bond polarity varies with X'],
      starting: item.name, product: 'δ+ C → X δ−', visualType: 'structure',
      atoms: [{ label: 'Cδ+', color: 'teal' }, { label: item.name.slice(-1), color: 'red' }],
      equation: 'Halogens are more electronegative than carbon, so the C–X bond is polar.',
      detail: 'The carbon is electron-deficient relative to X; this partial positive character helps explain nucleophilic attack.',
      metric: 'Electronegativity (Pauling) of X ≈ ' + item.electronegativity
    }), help('Explore bond polarity', 'Compare halogens and relate electronegativity differences to partial charges in C–X.', [['Halogen', 'Choose F, Cl, Br or I.'], ['Electronegativity', 'The number is an approximate Pauling-scale value for the halogen.']], [['Bond diagram', 'δ+ on carbon and δ− on halogen represent partial charges.'], ['C–X bond', 'Polarity makes the carbon a possible target for nucleophiles.']]),
      { question: 'Which end of a typical alkyl C–X bond is partially positive?', options: ['Carbon', 'Halogen', 'Both are always uncharged'], correct: 0, explanation: 'The halogen withdraws electron density, leaving the bonded carbon with partial positive character.' },
      { itemLabel: 'Haloalkane bond', conditions: [{ value: 'polarity', label: 'Bond polarity · qualitative model' }], conditionLabel: 'View', readoutLabels: ['Bond', 'Partial charges', 'Interpretation'] }),
    strength: experiment('C–X bond strength and length', halogens, (item) => ({
      readout: [item.name, 'Bond length ≈ ' + item.bond + ' Å', 'Relative strength ' + item.strength + '/100'],
      starting: 'C–X', product: item.bond.toFixed(2) + ' Å', visualType: 'scale',
      bars: [{ label: 'Relative bond strength', value: item.strength, note: 'qualitative' }, { label: 'Bond length trend', value: Math.round(item.bond / 2.2 * 100), note: item.bond + ' Å' }],
      equation: 'Approximate trend: C–F > C–Cl > C–Br > C–I in bond strength; length increases down the group.',
      detail: 'The larger halogen has a longer C–X bond. C–I is weaker than C–F, which contributes to leaving-group trends.',
      metric: 'Bond strength / length comparison'
    }), help('Compare bond length and strength', 'Observe the approximate trends as the halogen atom increases in size from F to I.', [['Halogen', 'Select a carbon–halogen bond.'], ['Bars', 'Illustrative relative values show trends, not exact bond energies.']], [['Strength bar', 'Shows the relative order of C–X bond strengths.'], ['Length bar', 'Shows the increasing bond-length trend down the halogen group.']]),
      { question: 'Which bond is generally strongest?', options: ['C–F', 'C–I', 'C–Br'], correct: 0, explanation: 'The C–F bond is generally strongest; C–X bond strength decreases from F toward I.' },
      { itemLabel: 'C–X bond', readoutLabels: ['Bond', 'Approximate length', 'Relative strength'] }),
    leavingGroup: experiment('Leaving-group ability', halogens, (item) => ({
      readout: [item.name, 'Leaving-group ability', item.leaving > 70 ? 'Better leaving group' : 'Poorer leaving group'],
      starting: 'R–X', reaction: 'C–X bond cleavage', product: item.name.slice(-1) + '⁻', status: 'Relative leaving-group trend',
      equation: 'For common alkyl halides: I⁻ > Br⁻ > Cl⁻ ≫ F⁻ as leaving groups.',
      detail: 'A weaker C–X bond and a stable halide ion make departure easier; fluoride is a poor leaving group in ordinary substitution.',
      visualType: 'scale', bars: [{ label: item.name, value: item.leaving, note: 'relative ability' }, { label: 'C–X bond strength', value: item.strength, note: 'inverse trend' }], metric: 'Leaving-group ability (qualitative)'
    }), help('Predict the leaving-group order', 'Connect C–X bond strength and halide-ion stability with the ability of X to leave.', [['Halogen', 'Select F, Cl, Br or I.'], ['Relative ability', 'A qualitative trend compares leaving-group ability.']], [['Bars', 'Stronger leaving-group ability generally corresponds to easier C–X cleavage.'], ['Order', 'I⁻ > Br⁻ > Cl⁻ ≫ F⁻ in common alkyl substitution reactions.']]),
      { question: 'Which is usually the best leaving group among halides in alkyl substitution?', options: ['I⁻', 'F⁻', 'Cl⁻'], correct: 0, explanation: 'Iodide is a good leaving group because the C–I bond is relatively weak and I⁻ is stable.' },
      { itemLabel: 'Halide', conditions: [{ value: 'leaving', label: 'Leaving-group comparison' }], conditionLabel: 'Concept', readoutLabels: ['Bond', 'Property', 'Prediction'] })
  };
  window.HalideLabConfig = { chapterNo: 6, topicNo: 2, title: 'Nature of the C–X bond', description: 'Relate bond polarity, bond strength and halide leaving-group ability.', labTitle: 'C–X bond lab', glyph: 'C–X', initialExperiment: 'polarity', keys: ['Carbon δ+', 'Halogen X', 'Polarity · strength · length'], experiments };
  window.HalideExperimentGuide = { note: 'Bond-property bars communicate qualitative orders; they are not computed quantum-chemical values.', experiments: Object.fromEntries(Object.entries(experiments).map(([key, value]) => [key, value.guide])) };
})();
