(() => {
  const help = (title, description, controls, visuals) => ({ title, description, controls: controls.map(([label, text]) => ({ label, text })), visuals: visuals.map(([label, text]) => ({ label, text })) });
  const experiment = (title, items, calculate, guide, challenge, extra) => Object.assign({ title, items, calculate, guide, challenge }, extra || {});
  const groups = [
    { value: 'alcohol', label: 'Alcohol · R–OH', name: 'Alcohol', structure: 'R–O–H', atoms: [{ label: 'R', color: 'teal' }, { label: 'O', color: 'red' }, { label: 'H', color: 'gold' }], example: 'Ethanol · CH₃CH₂OH', donor: true, acceptor: true },
    { value: 'phenol', label: 'Phenol · Ar–OH', name: 'Phenol', structure: 'Ar–O–H', atoms: [{ label: 'Ar', color: 'teal' }, { label: 'O', color: 'red' }, { label: 'H', color: 'gold' }], example: 'Phenol · C₆H₅OH', donor: true, acceptor: true },
    { value: 'ether', label: 'Ether · R–O–R′', name: 'Ether', structure: 'R–O–R′', atoms: [{ label: 'R', color: 'teal' }, { label: 'O', color: 'red' }, { label: 'R′', color: 'teal' }], example: 'Dimethyl ether · CH₃OCH₃', donor: false, acceptor: true }
  ];
  const structures = experiment('Build the functional-group pattern', groups, (item) => ({
    readout: [item.structure, item.name, item.example], starting: item.structure, product: item.name, visualType: 'structure', atoms: item.atoms,
    equation: item.name === 'Ether' ? 'R–O–R′ has two C–O bonds and no O–H bond.' : item.name === 'Phenol' ? 'Ar–O–H has the oxygen directly attached to an aromatic ring carbon.' : 'R–O–H has an O–H bond attached to an aliphatic carbon group.',
    detail: 'The atom immediately connected to oxygen decides which functional group is present.'
  }), help('Inspect the oxygen bonds', 'Compare the connectivity of an alcohol, phenol and ether by examining what is attached to oxygen.', [['Functional group', 'Choose one of the three oxygen-containing structures.'], ['Example', 'The readout gives a representative molecule.']], [['Atom chain', 'Displays the groups directly attached to oxygen.'], ['Bonding pattern', 'An O–H bond distinguishes alcohol/phenol from ether.']]),
    { question: 'Which group has no O–H bond and has two carbon groups bonded to oxygen?', options: ['Ether', 'Alcohol', 'Phenol'], correct: 0, explanation: 'An ether has the connectivity R–O–R′; its oxygen has no hydrogen attached.' },
    { itemLabel: 'Functional group', readoutLabels: ['Connectivity', 'Class', 'Example'] });
  const bonding = experiment('Predict hydrogen-bonding behaviour', groups, (item) => ({
    readout: [item.name, item.donor ? 'Can donate and accept H-bonds' : 'Can accept, cannot donate', item.donor ? 'Self-association possible' : 'No self H-bond donation'],
    starting: item.structure, product: item.donor ? 'O–H donor + oxygen acceptor' : 'O acceptor only', visualType: 'structure', atoms: item.atoms,
    equation: 'Hydrogen-bond donation needs an O–H bond; an oxygen lone pair can accept a hydrogen bond.',
    detail: item.donor ? 'Alcohols and phenols can both donate and accept hydrogen bonds because they contain O–H and oxygen lone pairs.' : 'Ethers can accept hydrogen bonds from water but cannot donate them to another ether molecule.'
  }), help('Predict donor and acceptor roles', 'Use the structure to decide whether the molecule can donate a hydrogen bond, accept one, or both.', [['Functional group', 'Select an alcohol, phenol or ether.'], ['Prediction', 'Check for an O–H bond before reading the result.']], [['O–H', 'Provides a hydrogen-bond donor hydrogen.'], ['Oxygen lone pair', 'Allows oxygen to act as a hydrogen-bond acceptor.']]),
    { question: 'Why can two ether molecules not hydrogen-bond to each other as donors/acceptors?', options: ['Ether has no O–H donor hydrogen', 'Ether oxygen has no lone pairs', 'Ether has no C–O bond'], correct: 0, explanation: 'Ether oxygen can accept hydrogen bonds, but ether molecules do not contain an O–H bond to donate one.' },
    { itemLabel: 'Functional group', readoutLabels: ['Selected group', 'H-bond role', 'Consequence'] });
  const experiments = { structures, bonding };
  window.OxygenLabConfig = { topicNo: 2, title: 'Structures of functional groups', description: 'Explore how alcohol, phenol and ether connectivity changes bonding and properties.', labTitle: 'Functional-group structure lab', glyph: 'O', initialExperiment: 'structures', keys: ['Oxygen atom', 'Directly bonded group', 'O–H donor · oxygen acceptor'], experiments };
  window.OxygenExperimentGuide = { note: 'Hydrogen-bonding roles explain trends; this simplified model is not a force-field simulation.', experiments: Object.fromEntries(Object.entries(experiments).map(([key, value]) => [key, value.guide])) };
})();
