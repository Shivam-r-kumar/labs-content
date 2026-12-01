(() => {
  const help = (title, description, controls, visuals) => ({ title, description, controls: controls.map(([label, text]) => ({ label, text })), visuals: visuals.map(([label, text]) => ({ label, text })) });
  const experiment = (title, items, calculate, guide, challenge, extra) => Object.assign({ title, items, calculate, guide, challenge }, extra || {});
  const experiments = {
    alcohol: experiment('Prepare a haloalkane from an alcohol', [
      { value: 'ethanol', label: 'Ethanol → bromoethane', alcohol: 'CH₃CH₂OH', product: 'Bromoethane' },
      { value: 'propanol', label: 'Propan-2-ol → 2-bromopropane', alcohol: '(CH₃)₂CHOH', product: '2-Bromopropane' }
    ], (item, condition) => ({
      readout: [item.alcohol, condition.label, item.product], starting: item.alcohol, reaction: 'Replace –OH with X', product: item.product, status: 'Alcohol → haloalkane',
      equation: item.value === 'ethanol' ? 'CH₃CH₂OH + HBr → CH₃CH₂Br + H₂O (overall).' : '(CH₃)₂CHOH + HBr → (CH₃)₂CHBr + H₂O (overall).',
      detail: 'The –OH group is converted into a better leaving group before substitution; the equation shows only the overall transformation.'
    }), help('Convert an alcohol to a haloalkane', 'Track the functional-group change from alcohol to alkyl halide.', [['Alcohol', 'Choose a primary or secondary alcohol.'], ['Halogen source', 'Select HBr or a generic halogenating route.']], [['Reaction arrow', 'Represents replacement of –OH by halogen.'], ['Product', 'The carbon skeleton is retained in this model.']]),
      { question: 'Which group in an alcohol is replaced during conversion to a haloalkane?', options: ['–OH', 'The carbon chain', 'The hydrogen atoms on every carbon'], correct: 0, explanation: 'The hydroxyl group is replaced by a halogen in the overall conversion.' },
      { itemLabel: 'Alcohol', conditions: [{ value: 'hbr', label: 'HBr · conceptual route' }, { value: 'halogenating', label: 'Halogenating reagent · route overview' }], conditionLabel: 'Preparation route', readoutLabels: ['Starting alcohol', 'Route', 'Haloalkane'] }),
    finkelstein: experiment('Halogen exchange · Finkelstein reaction', [
      { value: 'ethyl', label: 'Bromoethane → iodoethane', substrate: 'CH₃CH₂Br', product: 'Iodoethane' },
      { value: 'propyl', label: '1-Chloropropane → 1-iodopropane', substrate: 'CH₃CH₂CH₂Cl', product: '1-Iodopropane' }
    ], (item) => ({
      readout: [item.substrate, 'I⁻ substitution · model', item.product], starting: item.substrate, reaction: 'Replace X with I', product: item.product, status: 'Halogen exchange',
      equation: 'R–X + NaI → R–I + NaX (Finkelstein transformation; conceptual).',
      detail: 'Iodide replaces the halogen in a suitable alkyl halide by nucleophilic substitution; leaving-group and substrate structure matter.'
    }), help('Exchange one halogen for another', 'Explore the net halogen exchange that prepares an alkyl iodide.', [['Substrate', 'Choose a primary alkyl halide.'], ['Nucleophile', 'Iodide is shown as the incoming group.']], [['Bond change', 'C–X is replaced by C–I.'], ['Product', 'A corresponding alkyl iodide is displayed.']]),
      { question: 'In this halogen-exchange model, which ion attacks the alkyl carbon?', options: ['I⁻', 'Na⁺', 'X⁺'], correct: 0, explanation: 'Iodide is the nucleophile that replaces the original halogen.' },
      { itemLabel: 'Haloalkane', conditions: [{ value: 'iodide', label: 'Iodide exchange · conceptual' }], conditionLabel: 'Route', readoutLabels: ['Starting haloalkane', 'Transformation', 'Product'] }),
    sandmeyer: experiment('Prepare a haloarene from an aryl diazonium ion', [
      { value: 'chloride', label: 'Benzenediazonium → chlorobenzene', diazonium: 'C₆H₅N₂⁺', product: 'Chlorobenzene', reagent: 'CuCl · conceptual' },
      { value: 'bromide', label: 'Benzenediazonium → bromobenzene', diazonium: 'C₆H₅N₂⁺', product: 'Bromobenzene', reagent: 'CuBr · conceptual' }
    ], (item) => ({
      readout: [item.diazonium, item.reagent, item.product], starting: item.diazonium, reaction: 'Replace N₂⁺ with halogen', product: item.product, status: 'Aryl substitution route',
      equation: 'ArN₂⁺ → ArCl / ArBr + N₂ (Sandmeyer transformation, conceptual).',
      detail: 'Aryl diazonium salts provide a route to haloarenes; the model highlights the replacement of the diazonium group.'
    }), help('Replace the diazonium group', 'Model a Sandmeyer-type conversion to a haloarene.', [['Aryl diazonium salt', 'The aromatic ring stays in place.'], ['Halogen product', 'Choose a chloride or bromide product.']], [['Leaving group', 'N₂ is released in the conceptual transformation.'], ['Haloarene', 'The selected halogen is attached directly to the aromatic ring.']]),
      { question: 'What group leaves when an aryl diazonium salt forms a haloarene?', options: ['N₂', 'H₂O', 'CO₂'], correct: 0, explanation: 'The diazonium substituent is displaced with nitrogen gas as the leaving product.' },
      { itemLabel: 'Aryl diazonium route', conditions: [{ value: 'copper', label: 'Copper(I) halide route · conceptual' }], conditionLabel: 'Route', readoutLabels: ['Precursor', 'Reagent model', 'Haloarene'] })
  };
  window.HalideLabConfig = { chapterNo: 6, topicNo: 3, title: 'Methods of preparation', description: 'Compare routes to haloalkanes and haloarenes through substitution and functional-group conversion.', labTitle: 'Preparation pathways lab', glyph: 'P', initialExperiment: 'alcohol', keys: ['Starting material', 'Halogen transfer', 'Haloalkane · haloarene'], experiments };
  window.HalideExperimentGuide = { note: 'Named reactions and reagents are shown only as textbook concepts; this is not a laboratory procedure.', experiments: Object.fromEntries(Object.entries(experiments).map(([key, value]) => [key, value.guide])) };
})();
