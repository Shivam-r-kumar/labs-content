(() => {
  const guide = (title, description, controls, visuals) => ({ title, description, controls: controls.map(([label, text]) => ({ label, text })), visuals: visuals.map(([label, text]) => ({ label, text })) });
  const exp = (title, items, calculate, help, extra) => Object.assign({ title, items, calculate, guide: help }, extra || {});
  const daily = [
    { value: 'formic-tanning', label: 'Methanoic acid · leather and textiles', name: 'Methanoic acid', formula: 'HCOOH', use: 'Used in leather processing and as an auxiliary in textile dyeing.' },
    { value: 'formic-silage', label: 'Methanoic acid · silage preservation', name: 'Methanoic acid', formula: 'HCOOH', use: 'Used in some agricultural preservation processes, including silage treatment.' },
    { value: 'ethanoic-vinegar', label: 'Ethanoic acid · vinegar', name: 'Ethanoic acid', formula: 'CH₃COOH', use: 'Dilute ethanoic acid is the characteristic acid in vinegar and is used in food applications.' },
    { value: 'ethanoic-industry', label: 'Ethanoic acid · chemical manufacture', name: 'Ethanoic acid', formula: 'CH₃COOH', use: 'Ethanoic acid is an important feedstock for acetate esters and other chemical products.' }
  ];
  const other = [
    { value: 'benzoic-food', label: 'Benzoic acid / benzoate · preservation', name: 'Benzoic acid', formula: 'C₆H₅COOH', use: 'Benzoic acid and benzoates are used as preservatives in selected acidic foods.' },
    { value: 'benzoic-industry', label: 'Benzoic acid · chemical intermediate', name: 'Benzoic acid', formula: 'C₆H₅COOH', use: 'Benzoic acid is used as a starting material for other aromatic compounds.' },
    { value: 'citric-food', label: 'Citric acid · food and beverages', name: 'Citric acid', formula: 'C₆H₈O₇', use: 'Citric acid is used as an acidity regulator and flavouring ingredient in foods and beverages.' }
  ];
  const make = (title, items) => exp(title, items, (item) => ({
    readout: [item.name, item.formula, item.use], starting: item.formula, reaction: 'Application', product: 'Practical role', status: 'Selected use',
    visualType: 'use', equation: item.use, detail: 'This example connects the acid to one representative application; it is a learning overview, not handling advice.'
  }), guide(title, 'Explore a selected example of how carboxylic acids are used in food, materials or chemical manufacture.', [['Example use', 'Choose an acid/application pair from the list.'], ['Other examples', 'Use the experiment menu to explore the other group of applications.']], [['Compound panel', 'Shows the acid name and formula.'], ['Application panel', 'Summarises the selected use.']] ), {
    itemLabel: 'Acid and application', conditionLabel: 'Context', conditions: [{ value: 'overview', label: 'Uses overview' }], slider: null,
    readoutLabels: ['Acid', 'Formula', 'Representative use']
  });
  const experiments = { everyday: make('Formic and acetic acid uses', daily), other: make('Benzoic and citric acid uses', other) };
  window.CarbonylLabConfig = { topicNo: 9, title: 'Uses of carboxylic acids', description: 'Explore selected food, materials and industrial applications of carboxylic acids.', labTitle: 'Carboxylic acid applications lab', glyph: 'U', initialExperiment: 'everyday', keys: ['Selected acid', 'Application', 'Educational overview'], experiments };
  window.CarbonylExperimentGuide = { note: 'Applications are described for study; follow relevant product labels and safety guidance in real settings.', experiments: Object.fromEntries(Object.entries(experiments).map(([key, value]) => [key, value.guide])) };
})();
