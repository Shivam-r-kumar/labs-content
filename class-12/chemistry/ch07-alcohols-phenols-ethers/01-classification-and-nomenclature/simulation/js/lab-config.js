(() => {
  const help = (title, description, controls, visuals) => ({
    title,
    description,
    controls: controls.map(([label, text]) => ({ label, text })),
    visuals: visuals.map(([label, text]) => ({ label, text }))
  });
  const experiment = (title, items, calculate, guide, challenge, extra) => Object.assign({ title, items, calculate, guide, challenge }, extra || {});
  const compounds = [
    { value: 'methanol', label: 'Methanol · CH₃OH', name: 'Methanol', formula: 'CH₃OH', type: 'Alcohol', class: 'Primary alcohol', group: '–OH on an sp³ carbon', atoms: [{ label: 'CH₃', color: 'teal' }, { label: 'O', color: 'red' }, { label: 'H', color: 'gold' }] },
    { value: 'propan2', label: 'Propan-2-ol · (CH₃)₂CHOH', name: 'Propan-2-ol', formula: '(CH₃)₂CHOH', type: 'Alcohol', class: 'Secondary alcohol', group: '–OH on C-2', atoms: [{ label: 'CH₃', color: 'teal' }, { label: 'CH(OH)', color: 'red' }, { label: 'CH₃', color: 'teal' }] },
    { value: 'tert', label: '2-Methylpropan-2-ol · (CH₃)₃COH', name: '2-Methylpropan-2-ol', formula: '(CH₃)₃COH', type: 'Alcohol', class: 'Tertiary alcohol', group: '–OH on a tertiary carbon', atoms: [{ label: '(CH₃)₃C', color: 'teal' }, { label: 'O', color: 'red' }, { label: 'H', color: 'gold' }] },
    { value: 'phenol', label: 'Phenol · C₆H₅OH', name: 'Phenol', formula: 'C₆H₅OH', type: 'Phenol', class: 'Phenol', group: '–OH directly on an aromatic ring', atoms: [{ label: 'Ar', color: 'teal' }, { label: 'O', color: 'red' }, { label: 'H', color: 'gold' }] },
    { value: 'ether', label: 'Methoxyethane · CH₃OCH₂CH₃', name: 'Methoxyethane', formula: 'CH₃OCH₂CH₃', type: 'Ether', class: 'Ether', group: 'C–O–C linkage', atoms: [{ label: 'CH₃', color: 'teal' }, { label: 'O', color: 'red' }, { label: 'CH₂CH₃', color: 'teal' }] },
    { value: 'diol', label: 'Ethane-1,2-diol · HOCH₂CH₂OH', name: 'Ethane-1,2-diol', formula: 'HOCH₂CH₂OH', type: 'Alcohol', class: 'Diol', group: 'Two alcohol –OH groups', atoms: [{ label: 'HOCH₂', color: 'teal' }, { label: 'CH₂', color: 'ink' }, { label: 'OH', color: 'red' }] }
  ];
  const classification = experiment('Classify an oxygen-containing compound', compounds, (item) => ({
    readout: [item.name, item.class, item.group],
    starting: item.formula, product: item.type + ' · ' + item.class, visualType: 'structure', atoms: item.atoms,
    equation: 'Identify what the oxygen is bonded to: C–OH, Ar–OH or C–O–C.',
    detail: item.type === 'Phenol' ? 'Phenol has –OH bonded directly to an aromatic carbon; it is not an alcohol.' : item.type === 'Ether' ? 'An ether oxygen joins two carbon groups and has no O–H bond.' : 'For alcohols, the carbon bearing –OH is classified by how many other carbon groups it has.'
  }), help('Classify the selected compound', 'Inspect the bonds next to oxygen to tell alcohols, phenols and ethers apart.', [['Compound', 'Select a compound from the list.'], ['Class', 'Compare what oxygen is directly bonded to.']], [['Atom model', 'Shows the groups attached to oxygen.'], ['Key distinction', 'Ar–OH is phenol; C–OH is alcohol; C–O–C is ether.']]),
    { question: 'In phenol, what is the –OH group attached directly to?', options: ['An aromatic ring carbon', 'A carbon in an alkyl chain', 'Two carbon groups through oxygen'], correct: 0, explanation: 'Phenol has its –OH directly attached to an aromatic ring; an ether instead has C–O–C.' },
    { itemLabel: 'Compound', readoutLabels: ['Name', 'Class', 'Functional group'] });
  const naming = experiment('Name alcohols, phenols and ethers', compounds, (item) => {
    const name = item.value === 'phenol' ? 'Phenol (retained IUPAC name)' : item.value === 'diol' ? 'Ethane-1,2-diol' : item.value === 'propan2' ? 'Propan-2-ol' : item.value === 'tert' ? '2-Methylpropan-2-ol' : item.value === 'ether' ? 'Methoxyethane' : 'Methanol';
    return {
      readout: [item.formula, item.type + ' · parent chain selected', name],
      starting: item.formula, product: name, visualType: 'structure', atoms: item.atoms,
      equation: item.type === 'Ether' ? 'Common ether naming: name both alkyl groups + “ether”; IUPAC uses alkoxyalkane.' : item.type === 'Phenol' ? 'Phenol is a retained IUPAC name; the ring carbon bearing –OH is position 1.' : 'Choose the longest carbon chain containing the carbon bonded to –OH; number to give –OH the lowest locant.',
      detail: item.value === 'ether' ? 'For CH₃OCH₂CH₃, name the larger chain as the parent and the smaller group plus oxygen as an alkoxy substituent: methoxyethane.' : item.value === 'phenol' ? 'The accepted retained name is phenol; substituted derivatives are numbered from the carbon bearing –OH.' : 'The suffix -ol names the alcohol; a number locates –OH, and diols use two locants.'
    };
  }, help('Practise the name patterns', 'Use the selected condensed structure to connect parent chain, –OH position, retained phenol name and the -ol suffix.', [['Compound', 'Choose an alcohol, phenol or ether structure.'], ['Name', 'Compare parent names, the -ol suffix, alkoxy naming and retained phenol nomenclature.']], [['Structure', 'The selected condensed formula is shown.'], ['Name readout', 'Shows the accepted or systematic name and functional class.']]),
    { question: 'Which suffix normally identifies an alcohol in IUPAC nomenclature?', options: ['-ol', '-al', '-one'], correct: 0, explanation: 'Alcohol names use the suffix -ol; the position number indicates the carbon bearing –OH.' },
    { itemLabel: 'Structure', readoutLabels: ['Formula', 'Naming pattern', 'Systematic name'] });
  const experiments = { classification, naming };
  window.OxygenLabConfig = { topicNo: 1, title: 'Classification and nomenclature', description: 'Classify alcohols, phenols and ethers, then practise naming oxygen-containing compounds.', labTitle: 'Alcohol · phenol · ether lab', glyph: 'OH', initialExperiment: 'classification', keys: ['Oxygen functional group', 'Carbon skeleton', 'Alcohol · phenol · ether'], experiments };
  window.OxygenExperimentGuide = { note: 'Structures are simplified representations; the atom model is not a measured 3D geometry.', experiments: Object.fromEntries(Object.entries(experiments).map(([key, value]) => [key, value.guide])) };
})();
