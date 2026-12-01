(() => {
  const help = (title, description, controls, visuals) => ({ title, description, controls: controls.map(([label, text]) => ({ label, text })), visuals: visuals.map(([label, text]) => ({ label, text })) });
  const experiment = (title, items, calculate, guide, challenge, extra) => Object.assign({ title, items, calculate, guide, challenge }, extra || {});
  const experiments = {
    williamson: experiment('Williamson ether synthesis', [
      { value: 'primary', label: 'Sodium ethoxide + bromoethane', alkoxide: 'CH₃CH₂O⁻Na⁺', halide: 'CH₃CH₂Br', ether: 'Diethyl ether' },
      { value: 'methyl', label: 'Sodium methoxide + 1-bromopropane', alkoxide: 'CH₃O⁻Na⁺', halide: 'CH₃CH₂CH₂Br', ether: '1-Methoxypropane' }
    ], (item) => ({
      readout: [item.alkoxide + ' + ' + item.halide, 'SN2 · conceptual', item.ether],
      starting: item.alkoxide, reaction: '+ ' + item.halide, product: item.ether, status: 'Ether + halide salt',
      equation: 'RONa + R′X → ROR′ + NaX.',
      detail: 'Williamson synthesis forms an ether by Sₙ2 substitution; primary haloalkanes generally favour substitution over elimination.'
    }), help('Build an ether using Williamson synthesis', 'Connect the alkoxide and haloalkane fragments to the product ether.', [['Alkoxide', 'The alkoxide oxygen becomes the ether oxygen.'], ['Haloalkane', 'A primary haloalkane is selected to favour the substitution model.']], [['Reaction scheme', 'Shows the new C–O bond in the ether.'], ['Salt by-product', 'Halide leaves as part of a salt in the overall equation.']]),
      { question: 'Why are primary haloalkanes commonly preferred in Williamson ether synthesis?', options: ['They favour SN2 substitution', 'They cannot undergo any reaction', 'They make the ether oxygen disappear'], correct: 0, explanation: 'Primary haloalkanes are less hindered and favour the Sₙ2 substitution pathway.' },
      { itemLabel: 'Reactant pair', conditions: [{ value: 'sn2', label: 'Williamson substitution · conceptual' }], conditionLabel: 'Route', readoutLabels: ['Reactants', 'Mechanism', 'Product'] }),
    dehydration: experiment('Intermolecular dehydration of ethanol', [
      { value: 'ethanol', label: 'Two ethanol molecules → diethyl ether', alcohol: 'CH₃CH₂OH', ether: 'Diethyl ether' },
      { value: 'methanol', label: 'Two methanol molecules → dimethyl ether', alcohol: 'CH₃OH', ether: 'Dimethyl ether' }
    ], (item) => ({
      readout: [item.alcohol + ' (two molecules)', 'Intermolecular dehydration · model', item.ether],
      starting: '2 ' + item.alcohol, reaction: 'Remove H₂O', product: item.ether, status: 'Ether formation',
      equation: item.value === 'ethanol' ? '2C₂H₅OH ⇌ C₂H₅OC₂H₅ + H₂O.' : '2CH₃OH ⇌ CH₃OCH₃ + H₂O.',
      detail: 'Two alcohol molecules can join through oxygen while water is eliminated; conditions influence ether versus alkene formation.'
    }), help('Join two alcohol molecules', 'Model the intermolecular dehydration that connects two alcohol fragments through oxygen.', [['Alcohol', 'Choose methanol or ethanol.'], ['Reaction', 'The model displays ether + water as the products.']], [['Oxygen bridge', 'The ether oxygen connects two carbon groups.'], ['Water', 'Eliminated water accounts for the atoms removed.']]),
      { question: 'What is the bond pattern of an ether product?', options: ['R–O–R′', 'R–O–H only', 'R–C(=O)–R′'], correct: 0, explanation: 'Ethers contain an oxygen atom bonded to two carbon groups: R–O–R′.' },
      { itemLabel: 'Alcohol', conditions: [{ value: 'dehydration', label: 'Intermolecular dehydration · conceptual' }], conditionLabel: 'Route', readoutLabels: ['Starting alcohol', 'Change', 'Ether product'] }),
    cleavage: experiment('Cleavage of ethers by hydrogen halides', [
      { value: 'diethyl', label: 'Diethyl ether + HI', ether: 'C₂H₅OC₂H₅', products: 'C₂H₅I + C₂H₅OH' },
      { value: 'anisole', label: 'Anisole + HI', ether: 'C₆H₅OCH₃', products: 'Phenol + CH₃I' }
    ], (item) => ({
      readout: [item.ether, 'HI cleavage · conceptual', item.products],
      starting: item.ether, reaction: '+ HI', product: item.products, status: 'C–O bond cleavage',
      equation: item.value === 'diethyl' ? 'C₂H₅OC₂H₅ + HI → C₂H₅I + C₂H₅OH (one cleavage represented).' : 'C₆H₅OCH₃ + HI → C₆H₅OH + CH₃I.',
      detail: item.value === 'anisole' ? 'In anisole cleavage, the aryl–O bond remains while the methyl–O bond is cleaved.' : 'An ether reacts with a hydrogen halide to cleave a C–O bond; this is shown as a product prediction.'
    }), help('Predict ether cleavage products', 'Compare cleavage of a dialkyl ether and an aryl–alkyl ether.', [['Ether', 'Choose diethyl ether or anisole.'], ['Cleavage', 'The model shows one-equivalent HI products conceptually.']], [['Products', 'Identify which fragments receive H and I.'], ['Anisole', 'The aryl–O bond remains; cleavage occurs at the methyl side.']]),
      { question: 'When anisole is cleaved with HI, which bond is cleaved in the usual textbook model?', options: ['Methyl–O bond', 'Aryl–O bond', 'Aromatic C–C bond'], correct: 0, explanation: 'The aryl–O bond has partial double-bond character; cleavage occurs at the methyl–O bond.' },
      { itemLabel: 'Ether', conditions: [{ value: 'hi', label: 'HI cleavage · conceptual' }], conditionLabel: 'Reaction', readoutLabels: ['Starting ether', 'Reagent', 'Products'] }),
    compare: experiment('Compare ether and alcohol properties', [
      { value: 'ethanol', label: 'Ethanol · b.p. 78.4 °C', alcohol: 'Ethanol', bp: 78.4, group: 'O–H donor and acceptor' },
      { value: 'dimethyl', label: 'Dimethyl ether · b.p. −24.8 °C', alcohol: 'Dimethyl ether', bp: -24.8, group: 'O acceptor only' }
    ], (item) => ({
      readout: [item.alcohol, 'b.p. ≈ ' + item.bp + ' °C', item.group],
      starting: item.alcohol, product: item.bp + ' °C', visualType: 'scale',
      bars: [{ label: item.alcohol, value: item.bp, note: item.bp + ' °C' }, { label: 'Water reference', value: 100, note: '100 °C' }],
      equation: 'An ether lacks an O–H bond and cannot donate hydrogen bonds to other ether molecules.',
      detail: 'Ethanol forms intermolecular hydrogen bonds, which raises its boiling point relative to isomeric ethers.',
      metric: 'Approximate boiling-point comparison'
    }), help('Compare an alcohol with an ether', 'Use connectivity to explain a boiling-point difference between ethanol and diethyl ether.', [['Compound', 'Switch between ethanol and diethyl ether.'], ['Boiling point', 'Approximate normal values are displayed.']], [['Relative bar', 'Shows a qualitative comparison of boiling point.'], ['O–H donor', 'Ethanol has an O–H bond; ether does not.']]),
      { question: 'Which compound can donate hydrogen bonds to molecules of the same kind?', options: ['Ethanol', 'Diethyl ether', 'Both equally'], correct: 0, explanation: 'Ethanol has an O–H donor bond; diethyl ether can accept but cannot donate hydrogen bonds.' },
      { itemLabel: 'Compound', conditions: [{ value: 'properties', label: 'Intermolecular forces · comparison' }], conditionLabel: 'View', readoutLabels: ['Compound', 'Boiling point', 'H-bond role'] })
  };
  window.OxygenLabConfig = { topicNo: 8, title: 'Ethers — preparation, properties and reactions', description: 'Explore ether synthesis, cleavage, connectivity and intermolecular properties.', labTitle: 'Ether chemistry lab', glyph: 'R–O–R', initialExperiment: 'williamson', keys: ['Ether oxygen', 'Reactant fragments', 'Preparation · cleavage · properties'], experiments };
  window.OxygenExperimentGuide = { note: 'Ether reaction diagrams are conceptual; do not use them as practical instructions for handling corrosive reagents.', experiments: Object.fromEntries(Object.entries(experiments).map(([key, value]) => [key, value.guide])) };
})();
