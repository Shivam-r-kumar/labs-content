(() => {
  const help = (title, description, controls, visuals) => ({ title, description, controls: controls.map(([label, text]) => ({ label, text })), visuals: visuals.map(([label, text]) => ({ label, text })) });
  const experiment = (title, items, calculate, guide, challenge, extra) => Object.assign({ title, items, calculate, guide, challenge }, extra || {});
  const experiments = {
    chiral: experiment('Identify a stereogenic carbon', [
      { value: 'ch3', label: '2-Bromobutane · CH₃CHBrCH₂CH₃', name: '2-Bromobutane', groups: ['Br', 'H', 'CH₃', 'CH₂CH₃'], chiral: true },
      { value: 'achiral', label: '1-Bromobutane · CH₃CH₂CH₂CH₂Br', name: '1-Bromobutane', groups: ['Br', 'H', 'CH₂CH₃', 'H'], chiral: false },
      { value: 'tert', label: '2-Bromo-2-methylpropane · (CH₃)₃CBr', name: '2-Bromo-2-methylpropane', groups: ['Br', 'CH₃', 'CH₃', 'CH₃'], chiral: false }
    ], (item) => ({
      readout: [item.name, item.chiral ? 'Four different groups at C-2' : 'At least two identical groups', item.chiral ? 'Chiral · optical isomers possible' : 'Achiral in this model'],
      starting: item.name, product: item.chiral ? 'Enantiomer pair' : 'No enantiomer pair at this carbon', status: item.chiral ? 'Stereogenic carbon' : 'Not stereogenic',
      visualType: 'scale', bars: item.groups.map((group, index) => ({ label: 'Group ' + (index + 1) + ': ' + group, value: item.chiral ? 95 - index * 6 : group === item.groups[0] ? 95 : 45, note: group })),
      equation: 'A tetrahedral carbon is stereogenic when it is attached to four different groups.',
      detail: item.chiral ? 'The carbon bearing Br is attached to Br, H, methyl and ethyl groups, so mirror-image configurations are possible.' : 'Repeated substituents prevent this carbon from being a stereogenic centre.'
    }), help('Check for four different groups', 'Use the groups attached to the candidate carbon to predict chirality.', [['Haloalkane', 'Choose a structure and list the four groups at the marked carbon.'], ['Comparison', 'Repeated groups mean that this carbon is not stereogenic.']], [['Group bars', 'List the substituents attached to the candidate carbon.'], ['Chirality readout', 'Four different groups permit a pair of enantiomers.']]),
      { question: 'What must a tetrahedral carbon have to be a stereogenic centre?', options: ['Four different attached groups', 'Four identical attached groups', 'A C=C bond'], correct: 0, explanation: 'Four different groups make the two mirror-image arrangements non-superimposable.' },
      { itemLabel: 'Haloalkane', conditions: [{ value: 'groups', label: 'Compare substituents at the carbon' }], conditionLabel: 'Analysis', readoutLabels: ['Compound', 'Substituents', 'Chirality'] }),
    sn2: experiment('SN2 inversion at a chiral centre', [
      { value: 'r', label: 'One enantiomer of 2-bromobutane', configuration: 'R (illustrative starting label)' },
      { value: 's', label: 'Opposite enantiomer of 2-bromobutane', configuration: 'S (illustrative starting label)' }
    ], (item) => ({
      readout: [item.configuration, 'SN2 backside attack', 'Inverted arrangement'],
      starting: 'Chiral R–Br', reaction: 'Nu⁻ approaches opposite Br', product: 'Walden inversion', status: 'Stereospecific pathway',
      equation: 'Backside attack changes the three-dimensional arrangement at the reacting stereogenic carbon.',
      detail: 'The R/S label may change depending on substituent priorities, but the geometric arrangement undergoes inversion.'
    }), help('Visualise SN2 inversion', 'Track the stereochemical arrangement as a nucleophile displaces a leaving group from the back side.', [['Starting enantiomer', 'Choose one of two mirror-image starting arrangements.'], ['Attack', 'The nucleophile approaches opposite the leaving group.']], [['Product', 'Shows inversion of spatial arrangement, not a universal R↔S label switch.'], ['Why it matters', 'Stereospecificity distinguishes SN2 from an SN1 tendency.']]),
      { question: 'Does an SN2 reaction retain or invert the arrangement at a chiral carbon?', options: ['Invert', 'Retain', 'Randomise completely'], correct: 0, explanation: 'Backside attack produces inversion of configuration.' },
      { itemLabel: 'Starting enantiomer', conditions: [{ value: 'sn2', label: 'SN2 · concerted displacement' }], conditionLabel: 'Mechanism', readoutLabels: ['Starting arrangement', 'Attack direction', 'Outcome'] }),
    sn1: experiment('SN1 and optical activity', [
      { value: 'racemate', label: 'Achiral surroundings · idealised', note: 'Attack on both carbocation faces can give both enantiomers.' },
      { value: 'ionpair', label: 'Ion-pair influence · simplified', note: 'A leaving-group ion pair can shield one face, so the mixture need not be exactly 50:50.' }
    ], (item) => ({
      readout: ['Planar carbocation', 'Nucleophile can approach both faces', item.value === 'racemate' ? 'Racemisation tendency' : 'Often partial racemisation'],
      starting: 'Chiral R–X', reaction: 'Ionisation → planar R⁺', product: 'Both configurations possible', status: 'SN1 stereochemical model',
      equation: item.note,
      detail: item.value === 'racemate' ? 'The planar carbocation makes both faces accessible; idealised attack gives a racemic mixture.' : 'Ion pairs and solvent-cage effects can favour one face, so real SN1 products may show partial racemisation.'
    }), help('Connect SN1 with optical activity', 'Understand why a planar carbocation can reduce the optical purity of a chiral substrate.', [['SN1 environment', 'Compare idealised attack with an ion-pair influence.'], ['Product mixture', 'The model distinguishes racemisation tendency from exact composition.']], [['Planar intermediate', 'Allows attack from either face.'], ['Optical activity', 'A racemic mixture has no net optical rotation in an achiral measurement setup.']]),
      { question: 'Why can an SN1 reaction cause racemisation?', options: ['Its planar carbocation can be attacked from either face', 'It always causes backside attack only', 'It destroys every stereogenic carbon'], correct: 0, explanation: 'A planar carbocation intermediate can be attacked from both faces, producing both configurations.' },
      { itemLabel: 'SN1 model', conditions: [{ value: 'racemate', label: 'Idealised free carbocation' }, { value: 'ionpair', label: 'Ion-pair influence' }], conditionLabel: 'Model', readoutLabels: ['Intermediate', 'Attack', 'Optical outcome'] })
  };
  window.HalideLabConfig = { chapterNo: 6, topicNo: 6, title: 'Stereochemistry and optical activity', description: 'Explore chirality, SN2 inversion and the racemisation tendency of SN1.', labTitle: 'Stereochemistry lab', glyph: '3D', initialExperiment: 'chiral', keys: ['Stereogenic carbon', 'Four substituents', 'Inversion · racemisation'], experiments };
  window.HalideExperimentGuide = { note: 'The stereochemical drawings and mixture labels are conceptual; they do not predict exact enantiomer ratios.', experiments: Object.fromEntries(Object.entries(experiments).map(([key, value]) => [key, value.guide])) };
})();
