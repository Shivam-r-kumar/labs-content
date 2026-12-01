(() => {
  const help = (title, description, controls, visuals) => ({ title, description, controls: controls.map(([label, text]) => ({ label, text })), visuals: visuals.map(([label, text]) => ({ label, text })) });
  const experiment = (title, items, calculate, guide, challenge, extra) => Object.assign({ title, items, calculate, guide, challenge }, extra || {});
  const substrates = [
    { value: 'primary', label: '1-Bromobutane · primary', name: '1-Bromobutane', product: 'But-1-ene', class: 'Primary' },
    { value: 'secondary', label: '2-Bromobutane · secondary', name: '2-Bromobutane', product: 'But-2-ene (major)', class: 'Secondary' },
    { value: 'tertiary', label: '2-Bromo-2-methylpropane · tertiary', name: '2-Bromo-2-methylpropane', product: '2-Methylpropene', class: 'Tertiary' }
  ];
  const experiments = {
    conditions: experiment('Conditions for elimination', substrates, (item, condition) => {
      const heated = condition.value === 'hot';
      const strongBase = condition.value !== 'mild';
      const elimination = heated && strongBase;
      return {
        readout: [item.name, condition.label, elimination ? 'Elimination tendency increases' : 'Substitution may compete'],
        starting: item.name, reaction: elimination ? 'Remove H and X from adjacent carbons' : 'Competing substitution pathway', product: elimination ? item.product : 'Substitution may be favoured', status: elimination ? 'Alkene formation model' : 'Conditions are less elimination-favouring',
        equation: 'Haloalkane → alkene + HX (overall elimination model).',
        detail: 'Strong base and heating commonly favour β-elimination over substitution. The display is qualitative and does not predict an experimental yield.',
        visualType: 'scale', bars: [{ label: 'Elimination tendency', value: elimination ? 86 : 35, note: 'qualitative' }, { label: 'Substitution competition', value: elimination ? 34 : 67, note: 'qualitative' }], metric: 'Qualitative pathway comparison'
      };
    }, help('Explore elimination conditions', 'Compare how a strong base and heating influence competition between elimination and substitution.', [['Haloalkane', 'Compare primary, secondary and tertiary substrates.'], ['Conditions', 'Switch between mild and heated, strongly basic conditions.']], [['Bars', 'Illustrate qualitative pathway tendencies; they are not yield measurements.'], ['Alkene', 'Elimination removes H and X from adjacent carbon atoms.']]),
      { question: 'Which condition commonly favours β-elimination?', options: ['Strong base and heating', 'Weak base at low temperature only', 'No base and no heat'], correct: 0, explanation: 'A strong base and heating commonly shift competition toward elimination.' },
      { itemLabel: 'Haloalkane', conditionLabel: 'Conditions', conditions: [{ value: 'mild', label: 'Milder conditions · substitution may compete' }, { value: 'hot', label: 'Strong base + heat · elimination favoured' }], readoutLabels: ['Substrate', 'Conditions', 'Pathway prediction'] }),
    zaitsev: experiment('Predict the major alkene', substrates, (item) => ({
      readout: [item.name, item.product, item.class === 'Secondary' ? 'More substituted alkene is favoured' : 'Only one distinct alkene in this simplified structure'],
      starting: item.name, reaction: 'β-elimination', product: item.product, status: 'Regioselectivity model',
      equation: 'When different alkenes can form, the more substituted alkene is often the major product (Zaitsev trend).',
      detail: item.class === 'Secondary' ? '2-Bromobutane can form but-1-ene and but-2-ene; the more substituted but-2-ene is generally favoured.' : 'This simplified substrate has one distinct alkene position after accounting for equivalent groups.',
      visualType: 'structure', atoms: [{ label: 'C', color: 'teal' }, { label: 'C', color: 'teal' }, { label: 'H', color: 'gold' }, { label: 'X', color: 'red' }], bonds: [2, 1, 1]
    }), help('Predict an alkene product', 'Use adjacent carbon atoms and alkene substitution to reason about elimination products.', [['Substrate', 'Select a haloalkane.'], ['Product', 'The model highlights the common Zaitsev trend where applicable.']], [['Double bond', 'Represents the new C=C bond after loss of H and X.'], ['Major product', 'Often the more substituted alkene; exceptions depend on conditions and substrate.']]),
      { question: 'For many eliminations that can give two alkenes, which is often the major product?', options: ['The more substituted alkene', 'Always the least substituted alkene', 'An alkane with the same carbon count'], correct: 0, explanation: 'The Zaitsev trend often favours the more substituted alkene.' },
      { itemLabel: 'Haloalkane', conditions: [{ value: 'zaitsev', label: 'Compare possible alkene positions' }], conditionLabel: 'Prediction', readoutLabels: ['Starting material', 'Major alkene (model)', 'Regioselectivity'] }),
    substitution: experiment('Elimination versus substitution', substrates, (item, condition) => {
      const elimination = condition.value === 'elimination';
      return {
        readout: [item.class + ' haloalkane', elimination ? 'Bulky strong base / heat model' : 'Good nucleophile / milder model', elimination ? 'E2 tendency' : 'Substitution tendency'],
        starting: item.name, reaction: elimination ? 'Base removes β-H as X leaves' : 'Nucleophile replaces X', product: elimination ? item.product : 'R–Nu substitution product', status: elimination ? 'Concerted elimination' : 'Substitution pathway',
        equation: elimination ? 'E2: base removes β-H as the C–X bond breaks.' : 'Substitution: Nu replaces the leaving group X.',
        detail: 'Substrate structure, base/nucleophile properties, solvent and temperature together affect pathway competition; this model isolates a broad trend.'
      };
    }, help('Compare E2 and substitution', 'Explore why one haloalkane can react by substitution or elimination depending on conditions.', [['Substrate', 'Compare substitution at primary, secondary and tertiary carbons.'], ['Condition model', 'Contrast elimination-favouring and substitution-favouring conditions.']], [['E2 arrow', 'H removal and C–X bond breaking occur together in the simplified mechanism.'], ['Substitution', 'A nucleophile replaces the leaving group.']]),
      { question: 'In an E2 elimination, when does the C–X bond break relative to β-H removal?', options: ['In the same concerted step', 'Only after a stable carbocation forms', 'Before the substrate is formed'], correct: 0, explanation: 'E2 is concerted: base removes β-H as the leaving group departs.' },
      { itemLabel: 'Haloalkane', conditions: [{ value: 'elimination', label: 'Bulky strong base + heat · elimination model' }, { value: 'substitution', label: 'Good nucleophile · substitution model' }], conditionLabel: 'Condition model', readoutLabels: ['Substrate', 'Conditions', 'Pathway tendency'] })
  };
  window.HalideLabConfig = { chapterNo: 6, topicNo: 7, title: 'Elimination reactions', description: 'Explore conditions for alkene formation, regioselectivity and competition with substitution.', labTitle: 'Elimination reaction lab', glyph: 'E', initialExperiment: 'conditions', keys: ['β-H removal', 'Leaving group X', 'Alkene formation'], experiments };
  window.HalideExperimentGuide = { note: 'Mechanism and product predictions are qualitative textbook models; no practical procedure or measured yield is represented.', experiments: Object.fromEntries(Object.entries(experiments).map(([key, value]) => [key, value.guide])) };
})();
