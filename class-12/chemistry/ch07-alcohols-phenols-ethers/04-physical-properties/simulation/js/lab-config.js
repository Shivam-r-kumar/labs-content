(() => {
  const help = (title, description, controls, visuals) => ({ title, description, controls: controls.map(([label, text]) => ({ label, text })), visuals: visuals.map(([label, text]) => ({ label, text })) });
  const experiment = (title, items, calculate, guide, challenge, extra) => Object.assign({ title, items, calculate, guide, challenge }, extra || {});
  const compounds = [
    { value: 'methanol', label: 'Methanol · b.p. 64.7 °C', name: 'Methanol', bp: 64.7, sol: 100, type: 'Alcohol', hbond: 'donor + acceptor' },
    { value: 'ethanol', label: 'Ethanol · b.p. 78.4 °C', name: 'Ethanol', bp: 78.4, sol: 100, type: 'Alcohol', hbond: 'donor + acceptor' },
    { value: 'propanol', label: 'Propan-1-ol · b.p. 97.2 °C', name: 'Propan-1-ol', bp: 97.2, sol: 90, type: 'Alcohol', hbond: 'donor + acceptor' },
    { value: 'butanol', label: 'Butan-1-ol · b.p. 117.7 °C', name: 'Butan-1-ol', bp: 117.7, sol: 55, type: 'Alcohol', hbond: 'donor + acceptor' },
    { value: 'ether', label: 'Dimethyl ether · b.p. −24.8 °C', name: 'Dimethyl ether', bp: -24.8, sol: 45, type: 'Ether', hbond: 'acceptor only' },
    { value: 'diethyl', label: 'Diethyl ether · b.p. 34.6 °C', name: 'Diethyl ether', bp: 34.6, sol: 28, type: 'Ether', hbond: 'acceptor only' },
    { value: 'phenol', label: 'Phenol · b.p. 181.7 °C', name: 'Phenol', bp: 181.7, sol: 30, type: 'Phenol', hbond: 'donor + acceptor' }
  ];
  const experiments = {
    boiling: experiment('Boiling point and intermolecular forces', compounds, (item) => ({
      readout: [item.name, '≈ ' + item.bp + ' °C at 1 atm', item.hbond],
      starting: item.name, reaction: 'Intermolecular attraction', product: item.bp + ' °C', status: 'Approximate normal boiling point',
      visualType: 'scale', bars: [{ label: item.name, value: Math.max(12, Math.min(95, (item.bp + 30) / 2.2)), note: item.bp + ' °C' }, { label: 'Water reference', value: 55, note: '100 °C' }],
      equation: 'Alcohols hydrogen-bond to each other; ethers cannot donate H-bonds, so isomeric ethers often boil lower.',
      detail: item.type === 'Ether' ? 'Ether molecules cannot donate hydrogen bonds to each other; their boiling points are lower than comparable alcohols.' : 'Hydrogen bonding raises boiling points; greater molecular size also strengthens dispersion forces.',
      metric: 'Illustrative boiling-point comparison'
    }), help('Compare boiling points', 'Relate observed boiling-point trends to hydrogen bonding and molecular size.', [['Compound', 'Choose an alcohol, phenol or ether.'], ['Reference', 'Approximate normal boiling points are shown; bar lengths are only comparative.']], [['Bar position', 'Shows an approximate boiling point along a relative scale.'], ['Molecular forces', 'O–H groups enable self hydrogen bonding; ethers cannot donate H-bonds.']]),
      { question: 'Why does ethanol boil at a higher temperature than dimethyl ether?', options: ['Ethanol molecules hydrogen-bond to each other', 'Ether molecules have O–H donors', 'Ethanol has no intermolecular forces'], correct: 0, explanation: 'Ethanol has an O–H bond and forms intermolecular hydrogen bonds; dimethyl ether cannot donate them.' },
      { itemLabel: 'Compound', readoutLabels: ['Compound', 'Normal boiling point', 'Hydrogen-bond role'] }),
    solubility: experiment('Water solubility and carbon-chain length', compounds.filter((item) => ['methanol', 'ethanol', 'propanol', 'butanol', 'ether', 'diethyl'].includes(item.value)), (item) => ({
      readout: [item.name, item.hbond, item.sol > 75 ? 'High water affinity' : item.sol > 40 ? 'Moderate / limited' : 'Lower water affinity'],
      starting: item.name, reaction: 'Mixing with water', product: item.sol > 75 ? 'More soluble' : 'Less soluble', status: 'Qualitative trend',
      visualType: 'scale', bars: [{ label: 'Water affinity', value: item.sol, note: 'relative model' }, { label: 'Small alcohol reference', value: 100, note: 'high' }],
      equation: 'Hydrogen bonding favours mixing; a larger non-polar hydrocarbon group reduces water solubility.',
      detail: 'Small alcohols mix well with water; as the hydrophobic carbon chain grows, water solubility decreases. Ethers can accept, but not donate, H-bonds.',
      metric: 'Qualitative relative water affinity'
    }), help('Explore water solubility', 'Predict how the polar oxygen group and the size of the carbon chain affect mixing with water.', [['Compound', 'Compare alcohols of increasing size with ethers.'], ['Solubility', 'The bars show a qualitative trend, not measured solubility values.']], [['Water-affinity bar', 'Indicates the relative trend used in this learning model.'], ['Carbon chain', 'The hydrophobic portion becomes more important as it grows.']]),
      { question: 'What usually happens to alcohol water solubility as the carbon chain gets longer?', options: ['It decreases', 'It always increases', 'It stays exactly constant'], correct: 0, explanation: 'The growing non-polar hydrocarbon group weakens the effect of the polar –OH group relative to the whole molecule.' },
      { itemLabel: 'Compound', readoutLabels: ['Compound', 'Hydrogen bonding', 'Solubility trend'] })
  };
  window.OxygenLabConfig = { topicNo: 4, title: 'Physical properties', description: 'Explore boiling points, hydrogen bonding and the solubility trends of alcohols, phenols and ethers.', labTitle: 'Physical properties lab', glyph: 'H', initialExperiment: 'boiling', keys: ['Molecular size', 'Hydrogen bonding', 'Boiling point · solubility'], experiments };
  window.OxygenExperimentGuide = { note: 'The property bars are qualitative teaching aids; exact values depend on conditions and structure.', experiments: Object.fromEntries(Object.entries(experiments).map(([key, value]) => [key, value.guide])) };
})();
