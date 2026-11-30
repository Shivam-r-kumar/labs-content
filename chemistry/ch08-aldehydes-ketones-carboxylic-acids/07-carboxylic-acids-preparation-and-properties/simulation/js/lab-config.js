(() => {
  const guide = (title, description, controls, visuals) => ({ title, description, controls: controls.map(([label, text]) => ({ label, text })), visuals: visuals.map(([label, text]) => ({ label, text })) });
  const exp = (title, items, calculate, help, extra) => Object.assign({ title, items, calculate, guide: help }, extra || {});
  const experiments = {
    oxidation: exp('Oxidation to a carboxylic acid', [
      { value: 'ethanol', label: 'Ethanol → ethanoic acid', name: 'Ethanol', formula: 'CH₃CH₂OH', product: 'Ethanoic acid' },
      { value: 'propanol', label: 'Propan-1-ol → propanoic acid', name: 'Propan-1-ol', formula: 'CH₃CH₂CH₂OH', product: 'Propanoic acid' },
      { value: 'ethanal', label: 'Ethanal → ethanoic acid', name: 'Ethanal', formula: 'CH₃CHO', product: 'Ethanoic acid' }
    ], (item) => ({
      readout: [item.name, 'Oxidation · model', item.product], starting: item.formula, reaction: '[O]', product: item.product, status: 'Carboxylic acid formed',
      equation: item.name === 'Ethanal' ? 'CH₃CHO + [O] → CH₃COOH.' : 'RCH₂OH + 2[O] → RCOOH + H₂O (overall).',
      detail: 'Strong oxidation of a primary alcohol or oxidation of an aldehyde can produce the corresponding carboxylic acid.', suitable: true
    }), guide('Prepare an acid by oxidation', 'Model oxidation of a primary alcohol or aldehyde to a carboxylic acid.', [['Starting material', 'Select a primary alcohol or aldehyde.'], ['Oxidant', 'The model shows the product class; it does not prescribe a procedure.']], [['Reaction arrow', 'Represents oxidation to a carboxylic acid.'], ['Product box', 'Shows the corresponding acid name.']] ), {
      itemLabel: 'Starting material', conditionLabel: 'Oxidation route', conditions: [{ value: 'oxidation', label: 'Oxidation · conceptual' }],
      slider: { label: 'Model progress', min: 0, max: 100, step: 5, value: 60, unit: '%' }, readoutLabels: ['Starting material', 'Route', 'Product']
    }),
    nitrile: exp('Nitrile hydrolysis', [
      { value: 'ethanenitrile', label: 'Ethanenitrile → ethanoic acid', name: 'Ethanenitrile', formula: 'CH₃CN', product: 'Ethanoic acid' },
      { value: 'propanenitrile', label: 'Propanenitrile → propanoic acid', name: 'Propanenitrile', formula: 'CH₃CH₂CN', product: 'Propanoic acid' },
      { value: 'butanenitrile', label: 'Butanenitrile → butanoic acid', name: 'Butanenitrile', formula: 'CH₃CH₂CH₂CN', product: 'Butanoic acid' }
    ], (item) => ({
      readout: [item.name, 'Hydrolysis · conceptual', item.product], starting: item.formula, reaction: 'H₂O · hydrolysis', product: item.product, status: 'Nitrile carbon retained',
      equation: 'R–C≡N + 2H₂O → R–COOH + NH₃ (overall hydrolysis representation).',
      detail: 'Hydrolysis converts the nitrile group into a carboxylic acid; the nitrile carbon becomes the carboxyl carbon.', suitable: true
    }), guide('Convert a nitrile to an acid', 'Explore the carbon-skeleton relationship between a nitrile and the carboxylic acid formed by hydrolysis.', [['Nitrile', 'Choose a nitrile; its carbon count includes the nitrile carbon.'], ['Hydrolysis', 'Shown as a conceptual transformation.']], [['Nitrile carbon', 'Becomes the carboxyl carbon in the product.'], ['Product', 'Displays the matching acid name.']] ), {
      itemLabel: 'Nitrile', conditionLabel: 'Transformation', conditions: [{ value: 'hydrolysis', label: 'Hydrolysis · conceptual' }],
      slider: { label: 'Model progress', min: 0, max: 100, step: 5, value: 60, unit: '%' }, readoutLabels: ['Starting material', 'Route', 'Product']
    }),
    properties: exp('Physical properties of carboxylic acids', [
      { value: 'formic', label: 'Methanoic acid · b.p. 101 °C', name: 'Methanoic acid', formula: 'HCOOH', bp: 101, sol: 95 },
      { value: 'acetic', label: 'Ethanoic acid · b.p. 118 °C', name: 'Ethanoic acid', formula: 'CH₃COOH', bp: 118, sol: 90 },
      { value: 'propionic', label: 'Propanoic acid · b.p. 141 °C', name: 'Propanoic acid', formula: 'CH₃CH₂COOH', bp: 141, sol: 72 },
      { value: 'benzoic', label: 'Benzoic acid · b.p. approx. 249 °C', name: 'Benzoic acid', formula: 'C₆H₅COOH', bp: 249, sol: 18 }
    ], (item) => ({
      readout: [item.name + ' · ' + item.formula, 'b.p. ≈ ' + item.bp + ' °C', item.sol > 60 ? 'More water-soluble' : 'Limited water solubility'],
      starting: item.name, reaction: 'Hydrogen bonding', product: 'Strong intermolecular association', status: 'Qualitative comparison',
      visualType: 'scale', bars: [{ label: 'Boiling point trend', value: Math.max(25, Math.min(95, item.bp / 3)), note: item.bp + ' °C' }, { label: 'Water affinity', value: item.sol, note: 'qualitative' }],
      equation: 'Carboxylic acids form hydrogen-bonded pairs; solubility generally decreases as the hydrophobic group grows.', detail: 'The carboxyl group enables hydrogen bonding. Molecular size and structure influence boiling point and water solubility.', metric: 'Relative physical-property model'
    }), guide('Compare acid physical properties', 'Relate hydrogen bonding and molecular size to boiling point and water solubility.', [['Carboxylic acid', 'Choose an acid to inspect its approximate property trends.'], ['Comparison', 'Bar lengths are qualitative, not measured data.']], [['Boiling point', 'Shows the approximate boiling point as a relative bar.'], ['Water affinity', 'Illustrates the effect of hydrophobic molecular size.']] ), {
      itemLabel: 'Carboxylic acid', conditionLabel: 'Property view', conditions: [{ value: 'trends', label: 'Physical-property trends' }], slider: null,
      readoutLabels: ['Compound', 'Approximate b.p.', 'Water solubility']
    })
  };
  window.CarbonylLabConfig = { topicNo: 7, title: 'Carboxylic acids — preparation and physical properties', description: 'Model acid preparation and compare hydrogen bonding, boiling point and solubility.', labTitle: 'Carboxylic acid lab', glyph: 'C', initialExperiment: 'oxidation', keys: ['Carboxyl group', 'Hydrogen bonding', 'Preparation · physical trends'], experiments };
  window.CarbonylExperimentGuide = { note: 'Property bars are illustrative. Reaction models omit practical conditions and quantities.', experiments: Object.fromEntries(Object.entries(experiments).map(([key, value]) => [key, value.guide])) };
})();
