(() => {
  const guide = (title, description, controls, visuals) => ({
    title,
    description,
    controls: controls.map(([label, text]) => ({ label, text })),
    visuals: visuals.map(([label, text]) => ({ label, text }))
  });
  const exp = (title, items, calculate, help, extra) => Object.assign({ title, items, calculate, guide: help }, extra || {});
  const compounds = [
    { value: 'methanal', label: 'Methanal · HCHO', name: 'Methanal', formula: 'HCHO', kind: 'Aldehyde', suffix: '-al', structure: 'H–C(=O)–H' },
    { value: 'ethanal', label: 'Ethanal · CH₃CHO', name: 'Ethanal', formula: 'CH₃CHO', kind: 'Aldehyde', suffix: '-al', structure: 'CH₃–C(=O)–H' },
    { value: 'propanone', label: 'Propanone · CH₃COCH₃', name: 'Propanone', formula: 'CH₃COCH₃', kind: 'Ketone', suffix: '-one', structure: 'CH₃–C(=O)–CH₃' },
    { value: 'butanone', label: 'Butan-2-one · C₄H₈O', name: 'Butan-2-one', formula: 'CH₃COCH₂CH₃', kind: 'Ketone', suffix: '-one', structure: 'CH₃–C(=O)–CH₂CH₃' },
    { value: 'benzaldehyde', label: 'Benzaldehyde · C₆H₅CHO', name: 'Benzaldehyde', formula: 'C₆H₅CHO', kind: 'Aldehyde', suffix: '-carbaldehyde', structure: 'C₆H₅–C(=O)–H' }
  ];
  const experiments = {
    naming: exp('Name an aldehyde or ketone', compounds, (item) => ({
      readout: [item.formula, item.kind + ' · suffix ' + item.suffix, item.name],
      starting: item.structure, reaction: 'IUPAC naming', product: item.name, visualType: 'structure',
      metric: 'Carbonyl carbon is part of the parent chain',
      equation: item.kind === 'Aldehyde' ? 'Aldehyde: terminal carbonyl group · suffix -al.' : 'Ketone: carbonyl within the chain · suffix -one.',
      detail: item.kind + ' functional group determines the name ending.', suitable: true
    }), guide('Name the carbonyl compound', 'Select a familiar aldehyde or ketone and identify the functional-group suffix used in its systematic name.', [['Compound', 'Choose the displayed carbonyl compound.'], ['Name', 'The readout gives the compound name and whether it is an aldehyde or ketone.']], [['Structure box', 'Shows a simplified condensed structural formula.'], ['Suffix', 'Aldehydes use -al; ketones use -one.']] ), {
      itemLabel: 'Carbonyl compound', itemLabelOverride: true, readoutLabels: ['Formula', 'Functional group', 'Name'], conditions: null, slider: null, visualType: 'structure'
    }),
    polarity: exp('Carbonyl geometry and polarity', compounds, (item, _condition, amount) => ({
      readout: [item.kind, 'Trigonal planar at carbonyl carbon', 'Cδ+ = Oδ−'],
      starting: item.structure, reaction: 'Bond polarity', product: 'δ+ C → O δ−', visualType: 'structure', emphasis: amount,
      metric: 'Illustrated bond polarity', equation: 'The C=O bond is polar because oxygen is more electronegative than carbon.',
      detail: 'The carbonyl carbon is electrophilic; the three groups around it are approximately planar.', suitable: true
    }), guide('Inspect carbonyl geometry', 'Explore the polar double bond and approximately trigonal-planar arrangement around the carbonyl carbon.', [['Compound', 'Select an aldehyde or ketone structure.'], ['Polarity illustration', 'Adjusts the visual emphasis only; it is not a measured dipole moment.']], [['C=O bond', 'The unequal electron sharing gives carbon partial positive character and oxygen partial negative character.'], ['Geometry', 'The carbonyl carbon is approximately trigonal planar.']] ), {
      itemLabel: 'Compound', readoutLabels: ['Group', 'Geometry', 'Bond polarity'],
      slider: { label: 'Polarity emphasis (illustration)', min: 20, max: 100, step: 5, value: 70, unit: '%' }, visualType: 'structure'
    })
  };
  window.CarbonylLabConfig = {
    topicNo: 1, title: 'Nomenclature and structure of the carbonyl group',
    description: 'Name carbonyl compounds and inspect the polar, planar C=O group.',
    labTitle: 'Carbonyl structure lab', glyph: 'C', initialExperiment: 'naming',
    keys: ['Carbonyl carbon', 'Oxygen', 'Aldehyde · ketone · C=O'], experiments
  };
  window.CarbonylExperimentGuide = {
    note: 'Structures are simplified learning models, not measured 3D molecular geometry.',
    experiments: Object.fromEntries(Object.entries(experiments).map(([key, value]) => [key, value.guide]))
  };
})();
