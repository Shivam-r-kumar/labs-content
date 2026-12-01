(() => {
  const help = (title, description, controls, visuals) => ({ title, description, controls: controls.map(([label, text]) => ({ label, text })), visuals: visuals.map(([label, text]) => ({ label, text })) });
  const experiment = (title, items, calculate, guide, challenge, extra) => Object.assign({ title, items, calculate, guide, challenge }, extra || {});
  const compounds = [
    { value: 'fluoromethane', label: 'Fluoromethane · b.p. −78 °C', name: 'Fluoromethane', bp: -78, density: 0.56, formula: 'CH₃F', solubility: 'Very low water solubility' },
    { value: 'chloromethane', label: 'Chloromethane · b.p. −24 °C', name: 'Chloromethane', bp: -24, density: 0.92, formula: 'CH₃Cl', solubility: 'Very low water solubility' },
    { value: 'bromomethane', label: 'Bromomethane · b.p. 4 °C', name: 'Bromomethane', bp: 4, density: 1.73, formula: 'CH₃Br', solubility: 'Very low water solubility' },
    { value: 'iodomethane', label: 'Iodomethane · b.p. 42 °C', name: 'Iodomethane', bp: 42, density: 2.28, formula: 'CH₃I', solubility: 'Very low water solubility' },
    { value: 'chloroethane', label: 'Chloroethane · b.p. 12 °C', name: 'Chloroethane', bp: 12, density: 0.90, formula: 'C₂H₅Cl', solubility: 'Very low water solubility' },
    { value: 'chlorobenzene', label: 'Chlorobenzene · b.p. 132 °C', name: 'Chlorobenzene', bp: 132, density: 1.11, formula: 'C₆H₅Cl', solubility: 'Practically insoluble in water' }
  ];
  const liquids = [
    { value: 'bromoethane', label: 'Bromoethane · 38 °C', name: 'Bromoethane', formula: 'C₂H₅Br', bp: 38 },
    { value: 'chloropropane', label: '1-Chloropropane · 47 °C', name: '1-Chloropropane', formula: 'C₃H₇Cl', bp: 47 },
    { value: 'chloroform', label: 'Chloroform · 61 °C', name: 'Chloroform', formula: 'CHCl₃', bp: 61 },
    { value: 'carbon-tet', label: 'Carbon tetrachloride · 77 °C', name: 'Carbon tetrachloride', formula: 'CCl₄', bp: 77 },
    { value: 'chlorobenzene', label: 'Chlorobenzene · 132 °C', name: 'Chlorobenzene', formula: 'C₆H₅Cl', bp: 132 },
    { value: 'bromobenzene', label: 'Bromobenzene · 156 °C', name: 'Bromobenzene', formula: 'C₆H₅Br', bp: 156 },
    { value: 'iodobenzene', label: 'Iodobenzene · 188 °C', name: 'Iodobenzene', formula: 'C₆H₅I', bp: 188 }
  ];
  const experiments = {
    beakers: experiment('Heat two halo-compounds', liquids, (sampleA, sampleB, temperature) => {
      const sampleAIsBoiling = temperature >= sampleA.bp;
      const sampleBIsBoiling = temperature >= sampleB.bp;
      const state = (sample, boiling) => sample.name + (boiling ? ' boiling / overflowing' : ' below boiling');
      return {
        readout: [sampleA.name + ' · b.p. ' + sampleA.bp + ' °C', sampleB.name + ' · b.p. ' + sampleB.bp + ' °C', 'At ' + temperature + ' °C: A ' + (sampleAIsBoiling ? 'boils' : 'is below b.p.') + '; B ' + (sampleBIsBoiling ? 'boils' : 'is below b.p.')],
        starting: state(sampleA, sampleAIsBoiling), product: state(sampleB, sampleBIsBoiling),
        visualType: 'beakers', temperature, sampleA, sampleB,
        equation: 'At about 1 atm, a liquid boils when its vapour pressure reaches atmospheric pressure.',
        detail: 'Move the temperature slider through each liquid’s approximate normal boiling point. Bubbles appear and the model shows vapour/liquid spilling above the boiling point; this is a visualisation, not a real heating experiment.',
        metric: 'Temperature: ' + temperature + ' °C'
      };
    }, help('Compare boiling in two beakers', 'Select a different halo-compound in each beaker, then raise the temperature to compare their approximate normal boiling points.', [['Beaker A', 'Choose the liquid in the left beaker.'], ['Beaker B', 'Choose the liquid in the right beaker.'], ['Temperature', 'Raise the slider; boiling and overflow appear at or above the selected boiling point.']], [['Liquid level', 'Drops slightly during the illustrative boil-over animation.'], ['Bubbles and droplets', 'Show boiling and overflow, not actual measured evaporation or a laboratory procedure.']]),
      { question: 'At the same pressure, which selected liquid boils first as temperature rises?', options: ['The liquid with the lower boiling point', 'The liquid with the higher boiling point', 'Both must boil at exactly 100 °C'], correct: 0, explanation: 'At the same pressure, the liquid with the lower boiling point reaches its boiling condition first.' },
      { itemLabel: 'Beaker A · liquid', conditionLabel: 'Beaker B · liquid', conditions: liquids, slider: { label: 'Temperature', min: 0, max: 200, step: 1, value: 25, unit: ' °C' }, readoutLabels: ['Beaker A', 'Beaker B', 'At current temperature'] }),
    boiling: experiment('Boiling point trends', compounds, (item) => ({
      readout: [item.name + ' · ' + item.formula, 'b.p. ≈ ' + item.bp + ' °C', 'Molecular mass and dispersion forces'],
      starting: item.name, product: item.bp + ' °C', visualType: 'scale',
      bars: [{ label: 'Boiling point', value: Math.max(12, Math.min(95, (item.bp + 90) / 2.5)), note: item.bp + ' °C' }, { label: 'Increasing C-chain', value: 72, note: 'trend' }],
      equation: 'For a homologous series, boiling points generally rise with molecular size and polarizability.',
      detail: 'The heavier halogen increases molar mass and dispersion forces; molecular shape also affects the exact value.',
      metric: 'Approximate normal boiling-point trend'
    }), help('Compare boiling points', 'Relate molecular mass and polarizability to approximate boiling-point changes.', [['Compound', 'Select a haloalkane or haloarene.'], ['Scale', 'Approximate normal boiling points are shown; the bars are qualitative.']], [['Bar', 'Places the selected compound on an illustrative boiling-point scale.'], ['Trend', 'Larger, more polarizable molecules often have stronger dispersion forces.']]),
      { question: 'Why do boiling points often rise down a haloalkane series from F to I?', options: ['Molar mass and polarizability increase', 'C–X bond polarity becomes exactly zero', 'Hydrogen bonding becomes dominant'], correct: 0, explanation: 'Larger halogens increase molar mass and polarizability, strengthening dispersion forces.' },
      { itemLabel: 'Halo compound', readoutLabels: ['Compound', 'Approximate boiling point', 'Main trend'] }),
    density: experiment('Density and the halogen atom', compounds.slice(0, 4), (item) => ({
      readout: [item.name, 'Relative density ≈ ' + item.density, item.density > 1 ? 'Denser than water (reference)' : 'Less dense than water (reference)'],
      starting: item.formula, product: item.density > 1 ? 'Below water layer' : 'Above water layer', visualType: 'scale',
      bars: [{ label: item.name, value: Math.min(100, item.density / 2.4 * 100), note: 'relative density' }, { label: 'Water reference', value: 42, note: '1.0' }],
      equation: 'Density often increases with heavier halogen substitution, though phase and structure matter.',
      detail: 'Replacing a light halogen with a heavier one can increase density; the plotted values are approximate comparisons.',
      metric: 'Approximate relative density'
    }), help('Predict the density trend', 'Compare how substituting heavier halogens changes approximate density.', [['Haloalkane', 'Choose a methyl halide.'], ['Water line', 'The display compares density with water at about 1 g cm⁻³.']], [['Bar', 'Illustrates relative density only.'], ['Layer label', 'Indicates whether the selected liquid would be above or below water in a simplified comparison.']]),
      { question: 'Which methyl halide is generally densest among CH₃F, CH₃Cl, CH₃Br and CH₃I?', options: ['CH₃I', 'CH₃F', 'CH₃Cl'], correct: 0, explanation: 'The iodine atom is heaviest, so iodomethane has the greatest density in this comparison.' },
      { itemLabel: 'Methyl halide', readoutLabels: ['Compound', 'Approximate density', 'Water comparison'] }),
    solubility: experiment('Water solubility', compounds, (item) => ({
      readout: [item.name, 'Polar C–X bond, non-polar framework', item.solubility],
      starting: item.formula, reaction: 'Mix with water', product: 'Separate liquid phase (model)', status: 'Low water solubility',
      equation: 'Haloalkanes and haloarenes are generally insoluble or only sparingly soluble in water.',
      detail: 'Although C–X bonds are polar, the molecules do not form strong hydrogen bonds with water; they mix better with many organic solvents.'
    }), help('Explain limited water solubility', 'Connect the C–X bond dipole with the overall intermolecular attractions in water.', [['Compound', 'Select a haloalkane or haloarene.'], ['Solubility', 'The result gives the general trend, not an exact solubility.']], [['Water comparison', 'Shows a separate phase for the qualitative low-solubility model.'], ['Molecular interactions', 'A polar bond alone does not guarantee high water solubility.']]),
      { question: 'Why are most haloalkanes poorly soluble in water?', options: ['They cannot form strong hydrogen-bond interactions with water', 'They are all ionic salts', 'They react instantly with water'], correct: 0, explanation: 'Their overall interactions with water are not strong enough to compensate for disrupting water–water hydrogen bonds.' },
      { itemLabel: 'Halo compound', conditions: [{ value: 'water', label: 'Water · qualitative model' }], conditionLabel: 'Solvent', readoutLabels: ['Compound', 'Structural feature', 'Water solubility'] })
  };
  window.HalideLabConfig = { chapterNo: 6, topicNo: 4, title: 'Physical properties', description: 'Explore boiling points with two beakers, then compare density and water-solubility trends.', labTitle: 'Halo compound properties lab', glyph: 'T', initialExperiment: 'beakers', keys: ['Halogen size', 'Temperature · phase change', 'Boiling · density · solubility'], experiments };
  window.HalideExperimentGuide = { note: 'Physical-property values are approximate classroom references; actual values depend on phase and pressure. Beaker visuals are conceptual and not laboratory instructions.', experiments: Object.fromEntries(Object.entries(experiments).map(([key, value]) => [key, value.guide])) };
})();
