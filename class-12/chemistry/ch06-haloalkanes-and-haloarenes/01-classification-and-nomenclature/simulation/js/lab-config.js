(() => {
  const help = (title, description, controls, visuals) => ({
    title, description,
    controls: controls.map(([label, text]) => ({ label, text })),
    visuals: visuals.map(([label, text]) => ({ label, text }))
  });
  const experiment = (title, items, calculate, guide, challenge, extra) => Object.assign({ title, items, calculate, guide, challenge }, extra || {});
  const compounds = [
    { value: 'primary', label: '1-Chloropropane · CH₃CH₂CH₂Cl', name: '1-Chloropropane', formula: 'CH₃CH₂CH₂Cl', class: 'Primary haloalkane', group: 'Halogen on a primary carbon', atoms: [{ label: 'CH₃CH₂', color: 'teal' }, { label: 'CH₂', color: 'ink' }, { label: 'Cl', color: 'red' }] },
    { value: 'secondary', label: '2-Bromopropane · CH₃CHBrCH₃', name: '2-Bromopropane', formula: 'CH₃CHBrCH₃', class: 'Secondary haloalkane', group: 'Halogen on a secondary carbon', atoms: [{ label: 'CH₃', color: 'teal' }, { label: 'CHBr', color: 'red' }, { label: 'CH₃', color: 'teal' }] },
    { value: 'tertiary', label: '2-Chloro-2-methylpropane · (CH₃)₃CCl', name: '2-Chloro-2-methylpropane', formula: '(CH₃)₃CCl', class: 'Tertiary haloalkane', group: 'Halogen on a tertiary carbon', atoms: [{ label: '(CH₃)₃C', color: 'teal' }, { label: 'Cl', color: 'red' }] },
    { value: 'allyl', label: '3-Chloroprop-1-ene · CH₂=CHCH₂Cl', name: '3-Chloroprop-1-ene', formula: 'CH₂=CHCH₂Cl', class: 'Allylic halide', group: 'Halogen on carbon next to C=C', atoms: [{ label: 'CH₂=CH', color: 'teal' }, { label: 'CH₂', color: 'ink' }, { label: 'Cl', color: 'red' }] },
    { value: 'vinyl', label: 'Chloroethene · CH₂=CHCl', name: 'Chloroethene', formula: 'CH₂=CHCl', class: 'Vinylic halide', group: 'Halogen directly on C=C carbon', atoms: [{ label: 'CH₂', color: 'teal' }, { label: 'CH', color: 'ink' }, { label: 'Cl', color: 'red' }], bonds: [2, 1] },
    { value: 'aryl', label: 'Chlorobenzene · C₆H₅Cl', name: 'Chlorobenzene', formula: 'C₆H₅Cl', class: 'Haloarene', group: 'Halogen directly on aromatic ring', atoms: [{ label: 'Ar', color: 'teal' }, { label: 'Cl', color: 'red' }] }
  ];
  const classify = experiment('Classify haloalkanes and haloarenes', compounds, (item) => ({
    readout: [item.name, item.class, item.group],
    starting: item.formula, product: item.class, visualType: 'structure', atoms: item.atoms, bonds: item.bonds,
    equation: 'Classify by the carbon bonded directly to the halogen and the neighbouring structure.',
    detail: item.class === 'Vinylic halide' ? 'The halogen is bonded directly to an alkene carbon; this differs from an allylic halide.' : item.class === 'Allylic halide' ? 'The halogen is attached to the carbon adjacent to a C=C bond, not to the double-bond carbon.' : item.class === 'Haloarene' ? 'A haloarene has the halogen directly attached to an aromatic ring carbon.' : 'For a haloalkane, count the carbon groups attached to the carbon bearing the halogen.'
  }), help('Classify the selected compound', 'Inspect the carbon–halogen bond and nearby unsaturation to identify the compound class.', [['Compound', 'Choose an alkyl, allylic, vinylic or aryl halide.'], ['Classification', 'Check which carbon is bonded directly to the halogen.']], [['Atom model', 'Shows a simplified fragment around the carbon–halogen bond.'], ['Key distinction', 'Allylic is adjacent to C=C; vinylic is directly on C=C; aryl is directly on an aromatic ring.']]),
    { question: 'In a vinylic halide, where is the halogen attached?', options: ['Directly to an alkene carbon', 'To the carbon next to an alkene', 'Directly to a saturated primary carbon'], correct: 0, explanation: 'A vinylic halogen is bonded directly to a carbon of the C=C double bond.' },
    { itemLabel: 'Compound', readoutLabels: ['Name', 'Class', 'Structural feature'] });
  const nomenclature = experiment('Name halo compounds', [
    { value: 'chain', label: 'CH₃CHBrCH₂CH₃', name: '2-Bromobutane', formula: 'CH₃CHBrCH₂CH₃', kind: 'Haloalkane' },
    { value: 'branch', label: '(CH₃)₃CCl', name: '2-Chloro-2-methylpropane', formula: '(CH₃)₃CCl', kind: 'Branched haloalkane' },
    { value: 'twohalogens', label: 'ClCH₂CH₂Cl', name: '1,2-Dichloroethane', formula: 'ClCH₂CH₂Cl', kind: 'Dihaloalkane' },
    { value: 'aromatic', label: 'p-CH₃C₆H₄Br', name: '1-Bromo-4-methylbenzene', formula: 'p-CH₃C₆H₄Br', kind: 'Haloarene' }
  ], (item) => ({
    readout: [item.formula, item.kind, item.name], starting: item.formula, product: item.name, visualType: 'structure',
    atoms: [{ label: 'C', color: 'teal' }, { label: 'X', color: 'red' }, { label: 'chain', color: 'ink' }],
    equation: 'Choose the parent structure, number it for the lowest substituent locants, then list halo prefixes alphabetically.',
    detail: 'For haloalkanes, halogens are prefixes (fluoro-, chloro-, bromo-, iodo-); haloarenes are numbered around the ring.'
  }), help('Practise halo-compound names', 'Use parent-chain numbering and halo prefixes to read the selected compound name.', [['Structure', 'Select a branched chain, dihalide or substituted benzene.'], ['Numbering', 'Give substituents the lowest possible locants.']], [['Formula', 'Shows the condensed structure.'], ['Name', 'Uses halo prefixes and the selected parent structure.']]),
    { question: 'Which rule helps select the numbering direction for a substituted parent chain?', options: ['Give substituents the lowest possible locants', 'Always start numbering at the longest halogen name', 'Number from the middle carbon'], correct: 0, explanation: 'Choose the direction that gives the set of substituents the lowest possible locants.' },
    { itemLabel: 'Condensed structure', readoutLabels: ['Formula', 'Compound type', 'Systematic name'] });
  const experiments = { classify, nomenclature };
  window.HalideLabConfig = { chapterNo: 6, topicNo: 1, title: 'Classification and nomenclature', description: 'Classify haloalkanes, haloarenes and related halides, then practise naming them.', labTitle: 'Halo compound lab', glyph: 'X', initialExperiment: 'classify', keys: ['Halogen X', 'Carbon skeleton', 'Haloalkane · haloarene'], experiments };
  window.HalideExperimentGuide = { note: 'Structural drawings are simplified fragments and do not show every atom or bond.', experiments: Object.fromEntries(Object.entries(experiments).map(([key, value]) => [key, value.guide])) };
})();
