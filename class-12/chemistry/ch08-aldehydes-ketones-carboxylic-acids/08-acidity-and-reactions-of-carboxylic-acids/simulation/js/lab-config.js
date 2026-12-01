(() => {
  const guide = (title, description, controls, visuals) => ({ title, description, controls: controls.map(([label, text]) => ({ label, text })), visuals: visuals.map(([label, text]) => ({ label, text })) });
  const exp = (title, items, calculate, help, extra) => Object.assign({ title, items, calculate, guide: help }, extra || {});
  const acids = [
    { value: 'chloroacetic', label: 'Chloroethanoic acid · pKa ≈ 2.86', name: 'Chloroethanoic acid', formula: 'ClCH₂COOH', pka: 2.86, acidity: 88 },
    { value: 'dichloroacetic', label: 'Dichloroethanoic acid · pKa ≈ 1.48', name: 'Dichloroethanoic acid', formula: 'Cl₂CHCOOH', pka: 1.48, acidity: 100 },
    { value: 'ethanoic', label: 'Ethanoic acid · pKa ≈ 4.76', name: 'Ethanoic acid', formula: 'CH₃COOH', pka: 4.76, acidity: 36 },
    { value: 'benzoic', label: 'Benzoic acid · pKa ≈ 4.20', name: 'Benzoic acid', formula: 'C₆H₅COOH', pka: 4.20, acidity: 48 }
  ];
  const experiments = {
    acidity: exp('Relative acidity and substituent effects', acids, (item) => ({
      readout: [item.name, 'pKa ≈ ' + item.pka, item.acidity > 75 ? 'Relatively stronger acid' : 'Relatively weaker acid'],
      starting: item.formula, reaction: 'Conjugate-base stability', product: 'Carboxylate ion', status: 'Relative acidity',
      visualType: 'scale', bars: [{ label: item.name, value: item.acidity, note: 'relative acidity' }, { label: 'Ethanoic acid', value: 36, note: 'reference' }],
      equation: 'Electron-withdrawing groups stabilise the carboxylate ion and increase acidity; electron donation tends to decrease it.',
      detail: 'The conjugate base is resonance-stabilised. Chloro substituents add an inductive electron-withdrawing effect.', metric: 'Qualitative relative acidity'
    }), guide('Compare acid strength', 'Compare approximate pKa values and see how electron-withdrawing substituents stabilise the carboxylate ion.', [['Acid', 'Select an acid; the displayed pKa is approximate.'], ['Substituent', 'Chloro groups withdraw electron density inductively.']], [['Relative-acidity bars', 'Use lower pKa / higher bar as the stronger-acid comparison.'], ['Carboxylate', 'Resonance stabilisation helps explain carboxylic acid strength.']] ), {
      itemLabel: 'Carboxylic acid', conditionLabel: 'Comparison', conditions: [{ value: 'relative', label: 'Relative strength · aqueous reference' }], slider: null,
      readoutLabels: ['Acid', 'Approximate pKa', 'Comparison']
    }),
    esterification: exp('Esterification', [
      { value: 'ethanoic', label: 'Ethanoic acid + ethanol', acid: 'CH₃COOH', alcohol: 'CH₃CH₂OH', ester: 'Ethyl ethanoate' },
      { value: 'methanoic', label: 'Methanoic acid + methanol', acid: 'HCOOH', alcohol: 'CH₃OH', ester: 'Methyl methanoate' },
      { value: 'benzoic', label: 'Benzoic acid + ethanol', acid: 'C₆H₅COOH', alcohol: 'CH₃CH₂OH', ester: 'Ethyl benzoate' }
    ], (item) => ({
      readout: [item.acid + ' + ' + item.alcohol, 'Acid-catalysed · model', item.ester],
      starting: item.acid, reaction: '+ ' + item.alcohol, product: item.ester, status: 'Ester + water',
      equation: 'Carboxylic acid + alcohol ⇌ ester + water (acid-catalysed equilibrium).',
      detail: 'Esterification is reversible; removing water or using excess reactant can shift the equilibrium in a practical synthesis.', suitable: true
    }), guide('Model ester formation', 'Follow the reversible acid-catalysed reaction between a carboxylic acid and an alcohol.', [['Carboxylic acid', 'Choose the acid/alcohol pair shown.'], ['Catalyst', 'The catalyst is indicated conceptually; no practical conditions are supplied.']], [['Product', 'Displays the ester name.'], ['Equation', 'Shows ester plus water as an equilibrium.']] ), {
      itemLabel: 'Acid / alcohol pair', conditionLabel: 'Reaction', conditions: [{ value: 'acid', label: 'Acid-catalysed equilibrium · model' }],
      slider: { label: 'Model progress', min: 0, max: 100, step: 5, value: 55, unit: '%' }, readoutLabels: ['Reactants', 'Condition', 'Main product']
    }),
    neutralisation: exp('Neutralisation with bases', acids, (item, condition) => {
      const carbonate = condition.value === 'carbonate';
      return { readout: [item.name, carbonate ? 'Hydrogencarbonate / carbonate' : 'Sodium hydroxide', carbonate ? 'Carboxylate + CO₂ + H₂O' : 'Sodium carboxylate + water'],
        starting: item.formula, reaction: carbonate ? 'NaHCO₃' : 'NaOH', product: carbonate ? 'RCOO⁻ Na⁺ + CO₂' : 'RCOO⁻ Na⁺ + H₂O',
        status: 'Acid–base reaction', equation: carbonate ? 'RCOOH + NaHCO₃ → RCOONa + CO₂ + H₂O.' : 'RCOOH + NaOH → RCOONa + H₂O.',
        detail: carbonate ? 'Carboxylic acids react with hydrogencarbonates to release carbon dioxide.' : 'Neutralisation of a carboxylic acid with a strong base forms a carboxylate salt and water.', suitable: true };
    }, guide('Compare neutralisation reactions', 'See how a carboxylic acid reacts with a strong base or a hydrogencarbonate.', [['Acid', 'Choose a representative carboxylic acid.'], ['Base', 'Switch between hydroxide and hydrogencarbonate.']], [['Salt', 'Both reactions form a carboxylate salt.'], ['Gas label', 'Carbon dioxide appears with hydrogencarbonate.']] ), {
      itemLabel: 'Carboxylic acid', conditionLabel: 'Base', conditions: [{ value: 'hydroxide', label: 'Sodium hydroxide' }, { value: 'carbonate', label: 'Sodium hydrogencarbonate' }],
      slider: null, readoutLabels: ['Acid', 'Base', 'Products']
    }),
    decarboxylation: exp('Decarboxylation of sodium salts', [
      { value: 'acetate', label: 'Sodium ethanoate → methane', salt: 'CH₃COONa', product: 'Methane' },
      { value: 'propanoate', label: 'Sodium propanoate → ethane', salt: 'CH₃CH₂COONa', product: 'Ethane' },
      { value: 'benzoate', label: 'Sodium benzoate → benzene', salt: 'C₆H₅COONa', product: 'Benzene' }
    ], (item) => ({
      readout: [item.salt, 'Soda-lime decarboxylation · model', item.product],
      starting: item.salt, reaction: 'Remove CO₂', product: item.product, status: item.value === 'benzoate' ? 'Aromatic product' : 'One carbon fewer',
      equation: 'RCOONa + NaOH → RH + Na₂CO₃ (soda lime, conceptual equation).',
      detail: 'Decarboxylation of a sodium carboxylate removes the carboxyl carbon; sodium benzoate gives benzene.', suitable: true
    }), guide('Remove the carboxyl carbon', 'Model decarboxylation of sodium carboxylates and compare the resulting hydrocarbon.', [['Sodium salt', 'Select an acetate, propanoate or benzoate salt.'], ['Reaction', 'Soda lime is named as a textbook reaction condition only.']], [['Product', 'The alkyl-series product has one fewer carbon; benzoate gives benzene.'], ['Equation', 'The equation is a simplified conceptual representation.']] ), {
      itemLabel: 'Sodium carboxylate', conditionLabel: 'Reaction', conditions: [{ value: 'sodalime', label: 'Soda lime · conceptual' }],
      slider: null, readoutLabels: ['Starting salt', 'Reaction', 'Product']
    })
  };
  window.CarbonylLabConfig = { topicNo: 8, title: 'Acidity and chemical reactions of carboxylic acids', description: 'Explore acidity, neutralisation, esterification and decarboxylation.', labTitle: 'Carboxylic acid reactions lab', glyph: 'A', initialExperiment: 'acidity', keys: ['Carboxylate stability', 'Reaction partner', 'Acidity · characteristic reactions'], experiments };
  window.CarbonylExperimentGuide = { note: 'Reaction diagrams are conceptual learning aids, not laboratory instructions.', experiments: Object.fromEntries(Object.entries(experiments).map(([key, value]) => [key, value.guide])) };
})();
