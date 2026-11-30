(() => {
  const guide = (title, description, controls, visuals) => ({ title, description, controls: controls.map(([label, text]) => ({ label, text })), visuals: visuals.map(([label, text]) => ({ label, text })) });
  const exp = (title, items, calculate, help, extra) => Object.assign({ title, items, calculate, guide: help }, extra || {});
  const compounds = [
    { value: 'methanal', label: 'Methanal · b.p. −19 °C', name: 'Methanal', bp: -19, sol: 100, group: 'Aldehyde', formula: 'HCHO' },
    { value: 'ethanal', label: 'Ethanal · b.p. 20 °C', name: 'Ethanal', bp: 20, sol: 92, group: 'Aldehyde', formula: 'CH₃CHO' },
    { value: 'propanal', label: 'Propanal · b.p. 49 °C', name: 'Propanal', bp: 49, sol: 78, group: 'Aldehyde', formula: 'CH₃CH₂CHO' },
    { value: 'acetone', label: 'Propanone · b.p. 56 °C', name: 'Propanone', bp: 56, sol: 84, group: 'Ketone', formula: 'CH₃COCH₃' },
    { value: 'butanone', label: 'Butan-2-one · b.p. 80 °C', name: 'Butan-2-one', bp: 80, sol: 55, group: 'Ketone', formula: 'CH₃COCH₂CH₃' }
  ];
  const experiments = {
    boiling: exp('Boiling point and intermolecular forces', compounds, (item) => ({
      readout: [item.name + ' · ' + item.formula, 'b.p. ≈ ' + item.bp + ' °C', 'Dipole–dipole forces'],
      starting: item.name, reaction: 'Intermolecular forces', product: item.bp + ' °C', status: 'Approximate normal boiling point',
      visualType: 'scale', bars: [{ label: 'Relative b.p.', value: Math.max(12, Math.min(95, item.bp + 25)), note: item.bp + ' °C' }, { label: 'Water reference', value: 100, note: '100 °C' }],
      equation: 'Carbonyls are polar and show dipole–dipole attraction; they do not hydrogen-bond to each other like alcohols.', detail: 'Boiling point generally rises with molar mass. Water is a reference only; this is a qualitative comparison.', metric: 'Relative boiling-point position'
    }), guide('Compare boiling points', 'Compare approximate boiling points and relate intermolecular forces to the trend.', [['Compound', 'Select an aldehyde or ketone.'], ['Series', 'Molecular size and shape also influence boiling point.']], [['Bar', 'Shows a qualitative position using the approximate boiling point.'], ['Water bar', 'Provides a familiar reference, not a direct intermolecular-force match.']] ), { itemLabel: 'Carbonyl compound', conditionLabel: 'Comparison', conditions: [{ value: 'normal', label: 'Approximate normal boiling point' }], slider: null, readoutLabels: ['Compound', 'Property', 'Dominant attraction'] }),
    solubility: exp('Water solubility', compounds, (item) => ({
      readout: [item.name, 'Carbonyl oxygen accepts H-bonds', item.sol > 75 ? 'High for lower members' : 'Decreases as chain grows'],
      starting: item.formula, reaction: 'Hydrogen bonding with water', product: item.sol > 75 ? 'More soluble' : 'Less soluble', status: 'Qualitative trend',
      visualType: 'scale', bars: [{ label: item.name, value: item.sol, note: 'relative model' }, { label: 'Small carbonyl', value: 100, note: 'reference' }],
      equation: 'The carbonyl oxygen can accept hydrogen bonds from water; a larger hydrocarbon part lowers solubility.', detail: 'Lower aldehydes and ketones are appreciably water-soluble; solubility decreases as the non-polar carbon chain grows.', metric: 'Relative water solubility (qualitative)'
    }), guide('Explore water solubility', 'Relate the carbonyl oxygen and hydrocarbon-chain size to water solubility.', [['Compound', 'Select a molecule to compare its qualitative trend.'], ['Comparison', 'Values are illustrative rankings, not measured solubility data.']], [['Relative bars', 'Show the trend as the hydrophobic carbon chain becomes larger.'], ['Oxygen', 'Can accept hydrogen bonds from water molecules.']] ), { itemLabel: 'Carbonyl compound', conditionLabel: 'Trend', conditions: [{ value: 'water', label: 'Water solubility · qualitative' }], slider: null, readoutLabels: ['Compound', 'Interaction with water', 'Trend'] })
  };
  window.CarbonylLabConfig = { topicNo: 3, title: 'Physical properties', description: 'Explore polarity, boiling points and water solubility of carbonyl compounds.', labTitle: 'Physical properties lab', glyph: 'P', initialExperiment: 'boiling', keys: ['Carbonyl dipole', 'Water H-bonding', 'Qualitative trends'], experiments };
  window.CarbonylExperimentGuide = { note: 'Bar lengths are qualitative learning aids, not experimental measurements.', experiments: Object.fromEntries(Object.entries(experiments).map(([key, value]) => [key, value.guide])) };
})();
