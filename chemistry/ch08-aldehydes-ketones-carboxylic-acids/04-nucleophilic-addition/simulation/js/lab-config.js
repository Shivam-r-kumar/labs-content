(() => {
  const guide = (title, description, controls, visuals) => ({ title, description, controls: controls.map(([label, text]) => ({ label, text })), visuals: visuals.map(([label, text]) => ({ label, text })) });
  const exp = (title, items, calculate, help, extra) => Object.assign({ title, items, calculate, guide: help }, extra || {});
  const carbonyls = [
    { value: 'methanal', label: 'Methanal · HCHO', name: 'Methanal', formula: 'HCHO', aldehyde: true },
    { value: 'ethanal', label: 'Ethanal · CH₃CHO', name: 'Ethanal', formula: 'CH₃CHO', aldehyde: true },
    { value: 'benzaldehyde', label: 'Benzaldehyde · C₆H₅CHO', name: 'Benzaldehyde', formula: 'C₆H₅CHO', aldehyde: true },
    { value: 'acetone', label: 'Propanone · CH₃COCH₃', name: 'Propanone', formula: 'CH₃COCH₃', aldehyde: false }
  ];
  const addition = (title, reagent, product, equation, detail, guideTitle) => exp(title, carbonyls, (item, _condition, progress) => {
    const outcome = title.indexOf('Grignard') === 0
      ? item.value === 'methanal' ? 'Primary alcohol' : item.aldehyde ? 'Secondary alcohol' : 'Tertiary alcohol'
      : item.aldehyde ? product.aldehyde : product.ketone;
    const displayedEquation = title.indexOf('Grignard') === 0
      ? item.value === 'methanal' ? equation.aldehyde : item.aldehyde ? 'RCHO + R′MgX → RCH(OH)R′ after hydrolysis.' : equation.ketone
      : item.aldehyde ? equation.aldehyde : equation.ketone;
    return {
      readout: [item.name, reagent, outcome], starting: item.formula, reaction: reagent, product: outcome, status: 'Nucleophilic addition',
      equation: displayedEquation,
      detail: item.aldehyde ? detail.aldehyde : detail.ketone,
      suitable: true, metric: 'Illustrative reaction progress', progress
    };
  }, guide(guideTitle, 'Model nucleophilic addition at the electrophilic carbonyl carbon; outputs are conceptual products.', [['Carbonyl compound', 'Compare an aldehyde with a ketone.'], ['Progress', 'Changes the illustrative progress bar only; it is not a measured yield.']], [['Reaction scheme', 'Shows addition across the C=O bond.'], ['Product box', 'Identifies the characteristic product class.']] ), {
    itemLabel: 'Carbonyl compound', conditions: [{ value: 'aqueous', label: 'Conceptual reaction conditions' }], conditionLabel: 'Model conditions',
    slider: { label: 'Reaction progress', min: 0, max: 100, step: 5, value: 60, unit: '%' }, readoutLabels: ['Starting compound', 'Nucleophile', 'Product']
  });
  const experiments = {
    cyanohydrin: addition('HCN addition · cyanohydrin', 'HCN · cyanide nucleophile', { aldehyde: 'Cyanohydrin', ketone: 'Cyanohydrin' },
      { aldehyde: 'RCHO + HCN ⇌ RCH(OH)CN.', ketone: 'R₂CO + HCN ⇌ R₂C(OH)CN.' },
      { aldehyde: 'Cyanide adds to the carbonyl carbon, followed by protonation of oxygen.', ketone: 'Ketones also form cyanohydrins; steric and electronic factors can affect the addition.' }, 'Explore cyanohydrin formation'),
    bisulfite: addition('Sodium bisulfite addition', 'HSO₃⁻ · bisulfite nucleophile', { aldehyde: 'Bisulfite addition compound', ketone: 'Bisulfite addition compound' },
      { aldehyde: 'RCHO + HSO₃⁻ ⇌ RCH(OH)SO₃⁻.', ketone: 'R₂CO + HSO₃⁻ ⇌ R₂C(OH)SO₃⁻.' },
      { aldehyde: 'Bisulfite adds across the carbonyl group to give a tetrahedral addition compound.', ketone: 'The ketone carbonyl also undergoes nucleophilic addition in this model.' }, 'Model bisulfite addition'),
    oxime: addition('Hydroxylamine addition · oxime', 'NH₂OH · hydroxylamine', { aldehyde: 'Aldoxime', ketone: 'Ketoxime' },
      { aldehyde: 'RCHO + NH₂OH → RCH=NOH + H₂O.', ketone: 'R₂CO + NH₂OH → R₂C=NOH + H₂O.' },
      { aldehyde: 'Hydroxylamine adds to the carbonyl, then water is eliminated to form an oxime.', ketone: 'Ketones give ketoximes after addition and dehydration.' }, 'Explore oxime formation'),
    grignard: addition('Grignard addition · alcohol product', 'RMgX · followed by hydrolysis', { aldehyde: 'Alcohol after hydrolysis', ketone: 'Tertiary alcohol after hydrolysis' },
      { aldehyde: 'HCHO + RMgX → RCH₂OH after hydrolysis; other aldehydes give secondary alcohols.', ketone: 'R₂CO + RMgX → R₃COH after hydrolysis.' },
      { aldehyde: 'A Grignard reagent adds a carbon group; methanal gives a primary alcohol and other aldehydes give secondary alcohols.', ketone: 'Addition to a ketone forms a tertiary alcohol after hydrolysis.' }, 'Model Grignard addition')
  };
  window.CarbonylLabConfig = { topicNo: 4, title: 'Nucleophilic addition reactions', description: 'Explore how nucleophiles add to the polar carbonyl bond.', labTitle: 'Nucleophilic addition lab', glyph: 'Nu', initialExperiment: 'cyanohydrin', keys: ['Electrophilic carbonyl carbon', 'Incoming nucleophile', 'Addition product'], experiments };
  window.CarbonylExperimentGuide = { note: 'Reaction schemes are virtual teaching models, not practical reaction instructions. Cyanide-containing chemistry is included only as a conceptual example; do not attempt to prepare or handle cyanide compounds.', experiments: Object.fromEntries(Object.entries(experiments).map(([key, value]) => [key, value.guide])) };
})();
