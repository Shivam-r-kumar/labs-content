(() => {
  const guide = (title, description, controls, visuals) => ({ title, description, controls: controls.map(([label, text]) => ({ label, text })), visuals: visuals.map(([label, text]) => ({ label, text })) });
  const exp = (title, items, calculate, help, extra) => Object.assign({ title, items, calculate, guide: help }, extra || {});
  const aldehydes = [
    { value: 'formalin', label: 'Methanal · aqueous formalin · preservation', name: 'Methanal', formula: 'HCHO(aq)', use: 'Formalin is used as a biological specimen preservative.' },
    { value: 'resin', label: 'Methanal · resin manufacture', name: 'Methanal', formula: 'HCHO', use: 'Methanal is used to manufacture urea-formaldehyde and related resins.' },
    { value: 'ethanal', label: 'Ethanal · chemical intermediate', name: 'Ethanal', formula: 'CH₃CHO', use: 'Ethanal is an intermediate in the manufacture of other organic compounds.' },
    { value: 'benzaldehyde', label: 'Benzaldehyde · fragrance and flavour', name: 'Benzaldehyde', formula: 'C₆H₅CHO', use: 'Benzaldehyde is used in fragrance and flavour formulations and as a chemical intermediate.' }
  ];
  const ketones = [
    { value: 'acetone', label: 'Propanone · solvent', name: 'Propanone (acetone)', formula: 'CH₃COCH₃', use: 'Acetone is a widely used solvent and an industrial chemical feedstock.' },
    { value: 'butanone', label: 'Butan-2-one · solvent', name: 'Butan-2-one', formula: 'CH₃COCH₂CH₃', use: 'Butan-2-one is used as an industrial solvent.' },
    { value: 'cyclohexanone', label: 'Cyclohexanone · nylon intermediate', name: 'Cyclohexanone', formula: 'C₆H₁₀O', use: 'Cyclohexanone is an intermediate in the manufacture of nylon precursors.' }
  ];
  const makeUses = (title, items, group) => exp(title, items, (item) => ({
    readout: [item.name, item.formula, item.use], starting: item.formula, reaction: 'Application', product: 'Useful chemical / material', status: group,
    visualType: 'use', equation: item.use, detail: 'This example links a compound to one established application; it is not an instruction for handling or use.'
  }), guide(title, 'Connect a selected compound to a familiar application in materials, preservation, fragrance or industry.', [['Compound and application', 'Select a compound to read one representative use.'], ['Other examples', 'Use the experiment menu to switch between aldehydes and ketones.']], [['Molecule box', 'Identifies the selected aldehyde or ketone.'], ['Application box', 'Summarises the selected use in plain language.']] ), {
    itemLabel: 'Compound and example use', conditionLabel: 'Context', conditions: [{ value: 'overview', label: 'Applications overview' }], slider: null, readoutLabels: ['Compound', 'Formula', 'Representative use']
  });
  const experiments = { aldehydes: makeUses('Uses of aldehydes', aldehydes, 'Aldehyde applications'), ketones: makeUses('Uses of ketones', ketones, 'Ketone applications') };
  window.CarbonylLabConfig = { topicNo: 6, title: 'Uses of aldehydes and ketones', description: 'Explore selected uses of aldehydes and ketones in materials and industry.', labTitle: 'Carbonyl applications lab', glyph: 'U', initialExperiment: 'aldehydes', keys: ['Selected compound', 'Application', 'Educational overview'], experiments };
  window.CarbonylExperimentGuide = { note: 'Applications are described for learning only; follow product-specific safety information in real settings.', experiments: Object.fromEntries(Object.entries(experiments).map(([key, value]) => [key, value.guide])) };
})();
