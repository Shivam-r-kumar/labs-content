(() => {
  const help = (title, description, controls, visuals) => ({ title, description, controls: controls.map(([label, text]) => ({ label, text })), visuals: visuals.map(([label, text]) => ({ label, text })) });
  const experiment = (title, items, calculate, guide, challenge, extra) => Object.assign({ title, items, calculate, guide, challenge }, extra || {});
  const alcohols = [
    { value: 'methanol', label: 'Methanol · CH₃OH', name: 'Methanol', formula: 'CH₃OH', bp: 64.7, hazard: 'Highly toxic; ingestion can cause blindness, organ injury or death.', uses: 'Solvent, fuel and chemical feedstock.' },
    { value: 'ethanol', label: 'Ethanol · C₂H₅OH', name: 'Ethanol', formula: 'C₂H₅OH', bp: 78.4, hazard: 'Intoxicating CNS depressant; flammable and harmful in excess.', uses: 'Solvent, fuel, antiseptic formulations and beverage alcohol.' }
  ];
  const experiments = {
    compare: experiment('Compare methanol and ethanol', alcohols, (item) => ({
      readout: [item.name + ' · ' + item.formula, 'b.p. ≈ ' + item.bp + ' °C', item.uses],
      starting: item.formula, product: item.name, visualType: 'scale',
      bars: [{ label: item.name + ' boiling point', value: item.bp, note: item.bp + ' °C' }, { label: 'Ethanol reference', value: 78.4, note: '78.4 °C' }],
      equation: item.hazard + ' Applications do not make a substance safe to drink or handle.',
      detail: item.name + ': ' + item.uses + ' The temperature and use are learning facts, not handling instructions.',
      metric: 'Approximate normal boiling point'
    }), help('Compare two important alcohols', 'Compare formula, boiling point and uses while keeping the safety differences clear.', [['Alcohol', 'Choose methanol or ethanol.'], ['Property bars', 'Approximate boiling points are shown for comparison.']], [['Formula and temperature', 'Identify the compound and its approximate normal boiling point.'], ['Safety note', 'Methanol is highly toxic; never taste or smell laboratory chemicals.']]),
      { question: 'Which statement about methanol is correct?', options: ['It is highly toxic and must never be consumed', 'It is safe to drink in small amounts', 'It is the same substance as ethanol'], correct: 0, explanation: 'Methanol is highly toxic and can cause blindness, organ injury or death.' },
      { itemLabel: 'Alcohol', conditions: [{ value: 'comparison', label: 'Properties and applications overview' }], conditionLabel: 'View', readoutLabels: ['Alcohol', 'Boiling point', 'Common uses'] }),
    ethanolProduction: experiment('How ethanol is produced', [
      { value: 'fermentation', label: 'Fermentation of sugars', equation: 'C₆H₁₂O₆ → 2C₂H₅OH + 2CO₂', detail: 'Yeast enzymes convert sugars to ethanol and carbon dioxide under suitable fermentation conditions.' },
      { value: 'hydration', label: 'Hydration of ethene', equation: 'CH₂=CH₂ + H₂O ⇌ CH₃CH₂OH', detail: 'Industrial hydration adds water across ethene to produce ethanol.' }
    ], (item) => ({
      readout: [item.label, 'Production route · model', 'Ethanol'],
      starting: item.label, reaction: 'Conversion pathway', product: 'Ethanol', status: 'Two different feedstocks',
      equation: item.equation, detail: item.detail
    }), help('Compare ethanol production routes', 'Connect the reactants and overall equations for fermentation and ethene hydration.', [['Production route', 'Switch between a biological route and an industrial hydration route.'], ['Equation', 'The displayed equation is an overall simplified representation.']], [['Starting material', 'Sugars or ethene are the carbon source.'], ['Ethanol product', 'Both routes produce ethanol through different chemistry.']]),
      { question: 'Which process produces carbon dioxide along with ethanol?', options: ['Fermentation of glucose', 'Hydration of ethene', 'Oxidation of ethanol'], correct: 0, explanation: 'Glucose fermentation forms ethanol and carbon dioxide: C₆H₁₂O₆ → 2C₂H₅OH + 2CO₂.' },
      { itemLabel: 'Production route', conditions: [{ value: 'overview', label: 'Overall reaction · conceptual' }], conditionLabel: 'Model', readoutLabels: ['Route', 'Transformation', 'Product'] }),
    oxidation: experiment('Oxidation and end-use comparison', alcohols, (item) => ({
      readout: [item.name, 'Oxidation · conceptual', item.value === 'ethanol' ? 'Ethanal → ethanoic acid' : 'Methanal → methanoic acid'],
      starting: item.formula, reaction: '+ [O]', product: item.value === 'ethanol' ? 'Ethanal / ethanoic acid' : 'Methanal / methanoic acid',
      status: 'Primary alcohol oxidation', equation: item.value === 'ethanol' ? 'CH₃CH₂OH + [O] → CH₃CHO + H₂O; further oxidation → CH₃COOH.' : 'CH₃OH + [O] → HCHO + H₂O; further oxidation → HCOOH.',
      detail: 'Both are primary alcohols and can oxidise first to aldehydes and then further to carboxylic acids.'
    }), help('Follow primary-alcohol oxidation', 'Trace each alcohol through its aldehyde and carboxylic-acid oxidation levels.', [['Alcohol', 'Choose methanol or ethanol.'], ['Oxidation level', 'The model shows the sequence rather than a practical procedure.']], [['Reaction arrow', 'Represents oxidation from alcohol to aldehyde.'], ['Further oxidation', 'The aldehyde can be oxidised to a carboxylic acid.']]),
      { question: 'What is the first oxidation product of ethanol?', options: ['Ethanal', 'Ethene', 'Ethanoic acid only'], correct: 0, explanation: 'Controlled oxidation of ethanol first gives ethanal; further oxidation can produce ethanoic acid.' },
      { itemLabel: 'Alcohol', conditions: [{ value: 'oxidation', label: 'Oxidation sequence · conceptual' }], conditionLabel: 'Route', readoutLabels: ['Starting alcohol', 'Reaction', 'Oxidation product'] })
  };
  window.OxygenLabConfig = { topicNo: 7, title: 'Commercially important alcohols — methanol and ethanol', description: 'Learn the uses, properties, safety differences and production routes of methanol and ethanol.', labTitle: 'Important alcohols lab', glyph: 'ME', initialExperiment: 'compare', keys: ['Methanol · ethanol', 'Property · route', 'Uses · safety'], experiments };
  window.OxygenExperimentGuide = { note: 'Never consume laboratory or industrial alcohol. Methanol is highly toxic; ethanol is also intoxicating and flammable.', experiments: Object.fromEntries(Object.entries(experiments).map(([key, value]) => [key, value.guide])) };
})();
