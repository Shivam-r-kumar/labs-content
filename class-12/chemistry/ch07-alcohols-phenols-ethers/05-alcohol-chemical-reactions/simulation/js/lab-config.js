(() => {
  const help = (title, description, controls, visuals) => ({ title, description, controls: controls.map(([label, text]) => ({ label, text })), visuals: visuals.map(([label, text]) => ({ label, text })) });
  const experiment = (title, items, calculate, guide, challenge, extra) => Object.assign({ title, items, calculate, guide, challenge }, extra || {});
  const alcohols = [
    { value: 'primary', label: 'Ethanol · primary alcohol', name: 'Ethanol', formula: 'CH₃CH₂OH', class: 'Primary', alphaH: true },
    { value: 'secondary', label: 'Propan-2-ol · secondary alcohol', name: 'Propan-2-ol', formula: '(CH₃)₂CHOH', class: 'Secondary', alphaH: true },
    { value: 'tertiary', label: '2-Methylpropan-2-ol · tertiary alcohol', name: '2-Methylpropan-2-ol', formula: '(CH₃)₃COH', class: 'Tertiary', alphaH: false }
  ];
  const experiments = {
    acidity: experiment('Relative acidity of alcohols', alcohols, (item) => ({
      readout: [item.name, 'Weak acid · pKa about 16–19', item.class + ' alcohol'],
      starting: item.formula, reaction: 'With active metal', product: 'Alkoxide + H₂', status: 'Weakly acidic O–H',
      equation: '2ROH + 2Na → 2RONa + H₂ (conceptual comparison).',
      detail: 'Alcohols are weak acids. Alkyl groups donate electron density and generally make alkoxide ions less stable than phenoxide.',
      metric: 'Qualitative acidity comparison', visualType: 'scale',
      bars: [{ label: 'O–H acidity', value: item.class === 'Primary' ? 65 : item.class === 'Secondary' ? 55 : 45, note: 'relative model' }, { label: 'Phenol reference', value: 88, note: 'more acidic' }]
    }), help('Compare weak acidity', 'Explore O–H bond acidity and relate the conjugate base to the attached carbon group.', [['Alcohol', 'Select a primary, secondary or tertiary alcohol.'], ['Comparison', 'Values are qualitative, not a pKa measurement.']], [['Relative bar', 'Shows a simplified comparison of alcohol acidity with phenol.'], ['Alkoxide', 'Removing H⁺ from an alcohol gives an alkoxide ion.']]),
      { question: 'Which is generally more acidic: phenol or ethanol?', options: ['Phenol', 'Ethanol', 'They are identical in acidity'], correct: 0, explanation: 'Phenoxide is resonance-stabilised, so phenol is more acidic than ethanol.' },
      { itemLabel: 'Alcohol', conditions: [{ value: 'metal', label: 'Acid-base concept · active-metal reaction' }], conditionLabel: 'Model', readoutLabels: ['Alcohol', 'Acidity', 'Class'] }),
    esterification: experiment('Esterification', [
      { value: 'ethanol', label: 'Ethanol + ethanoic acid → ethyl ethanoate', alcohol: 'CH₃CH₂OH', acid: 'CH₃COOH', ester: 'Ethyl ethanoate' },
      { value: 'methanol', label: 'Methanol + ethanoic acid → methyl ethanoate', alcohol: 'CH₃OH', acid: 'CH₃COOH', ester: 'Methyl ethanoate' }
    ], (item, _condition, progress) => ({
      readout: [item.alcohol + ' + ' + item.acid, 'Acid-catalysed equilibrium', item.ester + ' + H₂O'],
      starting: item.alcohol, reaction: '+ ' + item.acid, product: item.ester, status: 'Reversible esterification',
      equation: item.alcohol + ' + ' + item.acid + ' ⇌ ' + item.ester + ' + H₂O.',
      detail: progress >= 75 ? 'The slider illustrates shifting the equilibrium toward ester in this model; real equilibrium depends on conditions.' : 'The reaction is reversible: an alcohol and carboxylic acid form an ester and water.',
      metric: 'Illustrative equilibrium progress'
    }), help('Make an ester in the model', 'Connect an alcohol and a carboxylic acid to their esterification products.', [['Alcohol', 'Choose methanol or ethanol.'], ['Reaction progress', 'Illustrates equilibrium position only, not a real measured yield.']], [['Reaction arrow', 'Shows ester and water as products.'], ['Equilibrium', 'Esterification is reversible.']]),
      { question: 'What are the two products of alcohol + carboxylic acid esterification?', options: ['Ester and water', 'Ether and hydrogen', 'Aldehyde and oxygen'], correct: 0, explanation: 'Esterification produces an ester and water and is reversible.' },
      { itemLabel: 'Alcohol / acid pair', conditions: [{ value: 'acid', label: 'Acid-catalysed · conceptual' }], conditionLabel: 'Condition', slider: { label: 'Equilibrium progress (illustration)', min: 0, max: 100, step: 5, value: 55, unit: '%' }, readoutLabels: ['Reactants', 'Condition', 'Products'] }),
    dehydration: experiment('Dehydration of alcohols', [
      { value: 'ethanol', label: 'Ethanol → ethene', alcohol: 'CH₃CH₂OH', alkene: 'Ethene', formula: 'CH₂=CH₂' },
      { value: 'propanol', label: 'Propan-2-ol → propene', alcohol: '(CH₃)₂CHOH', alkene: 'Propene', formula: 'CH₃CH=CH₂' }
    ], (item) => ({
      readout: [item.alcohol, 'Elimination · conceptual', item.alkene + ' + H₂O'],
      starting: item.alcohol, reaction: 'Remove H and OH', product: item.alkene, status: 'Alkene formed',
      equation: item.value === 'ethanol' ? 'CH₃CH₂OH → CH₂=CH₂ + H₂O.' : '(CH₃)₂CHOH → CH₃CH=CH₂ + H₂O.',
      detail: 'Dehydration eliminates water from an alcohol to form an alkene.'
    }), help('Remove water from an alcohol', 'Visualise elimination of water and formation of a carbon–carbon double bond.', [['Alcohol', 'Compare primary ethanol and secondary propan-2-ol.'], ['Elimination', 'The diagram shows the bond change conceptually.']], [['Product', 'A C=C alkene forms as water is removed.'], ['Carbon skeleton', 'The carbon count is retained.']]),
      { question: 'Dehydration of ethanol forms which alkene?', options: ['Ethene', 'Ethane', 'Ethanal'], correct: 0, explanation: 'Removal of water from ethanol forms ethene, CH₂=CH₂.' },
      { itemLabel: 'Alcohol', conditions: [{ value: 'elimination', label: 'Acid-catalysed elimination · model' }], conditionLabel: 'Reaction', readoutLabels: ['Starting alcohol', 'Bond change', 'Product'] }),
    oxidation: experiment('Oxidation by alcohol class', alcohols, (item) => {
      const product = item.class === 'Primary' ? 'Aldehyde → carboxylic acid (further oxidation)' : item.class === 'Secondary' ? 'Ketone' : 'Resistant to ordinary oxidation';
      return {
        readout: [item.class + ' alcohol', 'Oxidising conditions · model', product],
        starting: item.formula, reaction: 'Oxidation', product, status: item.alphaH ? 'Oxidation pathway available' : 'No α-H on C–OH carbon',
        equation: item.class === 'Primary' ? 'RCH₂OH + [O] → RCHO; further [O] → RCOOH.' : item.class === 'Secondary' ? 'R₂CHOH + [O] → R₂C=O + H₂O.' : 'Tertiary alcohols resist oxidation under ordinary conditions.',
        detail: item.class === 'Primary' ? 'Primary alcohols can oxidise to aldehydes and, under stronger conditions, carboxylic acids.' : item.class === 'Secondary' ? 'Secondary alcohols oxidise to ketones.' : 'A tertiary alcohol lacks the required hydrogen on the carbon bearing –OH, so ordinary oxidation is difficult.'
      };
    }, help('Predict the oxidation product', 'Use the substitution class of the alcohol to predict the usual oxidation outcome.', [['Alcohol', 'Select primary, secondary or tertiary.'], ['Oxidant', 'This compares reaction classes; actual products depend on conditions.']], [['Product panel', 'Shows the characteristic product class.'], ['Key idea', 'Tertiary alcohols are resistant to ordinary oxidation.']]),
      { question: 'What is the usual oxidation product of a secondary alcohol?', options: ['Ketone', 'Carboxylic acid directly', 'Ether'], correct: 0, explanation: 'Secondary alcohols oxidise to ketones.' },
      { itemLabel: 'Alcohol class', conditions: [{ value: 'oxidation', label: 'Oxidation · conceptual' }], conditionLabel: 'Reaction', readoutLabels: ['Starting class', 'Reaction', 'Expected outcome'] })
  };
  window.OxygenLabConfig = { topicNo: 5, title: 'Chemical reactions — acidity, esterification, dehydration, oxidation', description: 'Predict how alcohol class and reaction type control acidity, esterification, dehydration and oxidation.', labTitle: 'Alcohol reactions lab', glyph: 'Rx', initialExperiment: 'acidity', keys: ['Alcohol class', 'Reaction conditions', 'Characteristic product'], experiments };
  window.OxygenExperimentGuide = { note: 'Reaction controls illustrate textbook trends; they are not practical laboratory instructions.', experiments: Object.fromEntries(Object.entries(experiments).map(([key, value]) => [key, value.guide])) };
})();
