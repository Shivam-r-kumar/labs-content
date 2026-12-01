(() => {
  const help = (title, description, controls, visuals) => ({ title, description, controls: controls.map(([label, text]) => ({ label, text })), visuals: visuals.map(([label, text]) => ({ label, text })) });
  const experiment = (title, items, calculate, guide, challenge, extra) => Object.assign({ title, items, calculate, guide, challenge }, extra || {});
  const experiments = {
    hydration: experiment('Hydration of an alkene', [
      { value: 'ethene', label: 'Ethene → ethanol', alkene: 'CH₂=CH₂', product: 'Ethanol' },
      { value: 'propene', label: 'Propene → propan-2-ol', alkene: 'CH₃CH=CH₂', product: 'Propan-2-ol' }
    ], (item) => ({
      readout: [item.alkene, 'H₂O · acid-catalysed hydration', item.product], starting: item.alkene, reaction: 'Add H–OH', product: item.product, status: 'Alcohol formed',
      equation: item.value === 'ethene' ? 'CH₂=CH₂ + H₂O → CH₃CH₂OH.' : 'CH₃CH=CH₂ + H₂O → CH₃CHOHCH₃ (major product).',
      detail: item.value === 'propene' ? 'Markovnikov addition gives propan-2-ol as the major product in the standard hydration model.' : 'Water adds across the C=C bond, placing –OH on the carbon chain.'
    }), help('Hydrate an alkene', 'Explore addition of water across an alkene double bond to form an alcohol.', [['Alkene', 'Compare ethene and propene.'], ['Catalyst', 'The acid-catalysed route is conceptual; no laboratory conditions are simulated.']], [['Starting material', 'Shows the alkene before addition.'], ['Product', 'Propene hydration gives propan-2-ol as the major product.']]),
      { question: 'What is the major alcohol from hydration of propene?', options: ['Propan-2-ol', 'Propan-1-ol', 'Propanal'], correct: 0, explanation: 'In the standard acid-catalysed hydration model, Markovnikov addition gives propan-2-ol.' },
      { itemLabel: 'Alkene', conditions: [{ value: 'acid', label: 'Acid-catalysed hydration · model' }], conditionLabel: 'Route', readoutLabels: ['Starting alkene', 'Transformation', 'Main product'] }),
    reduction: experiment('Reduce a carbonyl to an alcohol', [
      { value: 'ethanal', label: 'Ethanal → ethanol', carbonyl: 'CH₃CHO', product: 'Ethanol · primary alcohol' },
      { value: 'propanone', label: 'Propanone → propan-2-ol', carbonyl: 'CH₃COCH₃', product: 'Propan-2-ol · secondary alcohol' }
    ], (item) => ({
      readout: [item.carbonyl, 'Reducing agent · conceptual', item.product], starting: item.carbonyl, reaction: 'Add hydrogen', product: item.product, status: 'Carbonyl reduced',
      equation: item.value === 'ethanal' ? 'CH₃CHO + 2[H] → CH₃CH₂OH.' : 'CH₃COCH₃ + 2[H] → CH₃CHOHCH₃.',
      detail: item.value === 'ethanal' ? 'Aldehyde reduction forms a primary alcohol.' : 'Ketone reduction forms a secondary alcohol.'
    }), help('Reduce aldehydes and ketones', 'Connect the carbonyl class to the class of alcohol formed on reduction.', [['Carbonyl compound', 'Choose an aldehyde or ketone.'], ['Reduction', 'A generic reducing-agent label is used.']], [['Product class', 'An aldehyde gives a primary alcohol; a ketone gives a secondary alcohol.'], ['Equation', 'Shows the conceptual addition of hydrogen.']]),
      { question: 'What class of alcohol forms when an aldehyde is reduced?', options: ['Primary alcohol', 'Secondary alcohol', 'Ether'], correct: 0, explanation: 'The carbonyl carbon of an aldehyde becomes a terminal –CH₂OH group, giving a primary alcohol.' },
      { itemLabel: 'Carbonyl compound', conditions: [{ value: 'reduction', label: 'Reduction · conceptual' }], conditionLabel: 'Route', readoutLabels: ['Starting carbonyl', 'Route', 'Product'] }),
    substitution: experiment('Nucleophilic substitution of a haloalkane', [
      { value: 'bromoethane', label: 'Bromoethane → ethanol', halide: 'CH₃CH₂Br', product: 'Ethanol' },
      { value: '2bromopropane', label: '2-Bromopropane → propan-2-ol', halide: '(CH₃)₂CHBr', product: 'Propan-2-ol' }
    ], (item) => ({
      readout: [item.halide, 'Aqueous hydroxide · model', item.product], starting: item.halide, reaction: 'Replace C–Br with C–OH', product: item.product, status: 'Nucleophilic substitution',
      equation: item.value === 'bromoethane' ? 'CH₃CH₂Br + OH⁻ → CH₃CH₂OH + Br⁻.' : '(CH₃)₂CHBr + OH⁻ → (CH₃)₂CHOH + Br⁻.',
      detail: 'Hydroxide replaces the halide leaving group to form an alcohol.'
    }), help('Replace the halide group', 'Follow the functional-group change from a haloalkane to an alcohol.', [['Haloalkane', 'Choose a primary or secondary example.'], ['Nucleophile', 'Hydroxide is shown as the incoming group.']], [['Bond change', 'C–Br is replaced by C–OH.'], ['Product', 'The carbon skeleton stays the same in this substitution model.']]),
      { question: 'In this substitution model, which bond is formed in the product?', options: ['C–O', 'C=C', 'O–O'], correct: 0, explanation: 'Hydroxide replaces bromide, so a carbon–oxygen bond forms.' },
      { itemLabel: 'Haloalkane', conditions: [{ value: 'aqueous', label: 'Aqueous hydroxide · conceptual' }], conditionLabel: 'Reagent', readoutLabels: ['Starting material', 'Transformation', 'Alcohol product'] }),
    phenol: experiment('Prepare phenol from an aromatic precursor', [
      { value: 'cumene', label: 'Cumene process · phenol + propanone', precursor: 'Cumene hydroperoxide', product: 'Phenol + propanone' },
      { value: 'phenoxide', label: 'Acidify sodium phenoxide', precursor: 'Sodium phenoxide', product: 'Phenol' }
    ], (item) => ({
      readout: [item.precursor, 'Preparation route · conceptual', item.product], starting: item.precursor, reaction: 'Cleavage / acidification', product: item.product, status: 'Phenol obtained',
      equation: item.value === 'cumene' ? 'Cumene + O₂ → hydroperoxide → phenol + propanone (overall route).' : 'C₆H₅ONa + H⁺ → C₆H₅OH + Na⁺.',
      detail: item.value === 'cumene' ? 'The cumene process is the major industrial route and co-produces propanone.' : 'Acidification protonates phenoxide to give phenol.'
    }), help('Compare phenol preparation routes', 'See an industrial route and a simple acid-base conversion that produces phenol.', [['Route', 'Choose the cumene process or acidification of phenoxide.'], ['Starting material', 'Compare the role of the aromatic precursor.']], [['Product box', 'Shows phenol as the target product.'], ['Cumene route', 'Phenol is co-produced with propanone.']]),
      { question: 'What useful co-product is formed in the cumene process?', options: ['Propanone (acetone)', 'Ethanal', 'Methane'], correct: 0, explanation: 'The industrial cumene process produces phenol and propanone.' },
      { itemLabel: 'Preparation route', conditions: [{ value: 'conceptual', label: 'Route overview · conceptual' }], conditionLabel: 'View', readoutLabels: ['Precursor', 'Route', 'Product'] })
  };
  window.OxygenLabConfig = { topicNo: 3, title: 'Preparation of alcohols and phenols', description: 'Compare alcohol formation by hydration, reduction and substitution, plus routes to phenol.', labTitle: 'Alcohol preparation lab', glyph: 'P', initialExperiment: 'hydration', keys: ['Starting material', 'Bond change', 'Alcohol · phenol product'], experiments };
  window.OxygenExperimentGuide = { note: 'Preparation pathways are conceptual learning models; no practical quantities or procedures are simulated.', experiments: Object.fromEntries(Object.entries(experiments).map(([key, value]) => [key, value.guide])) };
})();
