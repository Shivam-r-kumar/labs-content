(() => {
  const help = (title, description, controls, visuals) => ({ title, description, controls: controls.map(([label, text]) => ({ label, text })), visuals: visuals.map(([label, text]) => ({ label, text })) });
  const experiment = (title, items, calculate, guide, challenge, extra) => Object.assign({ title, items, calculate, guide, challenge }, extra || {});
  const experiments = {
    compounds: experiment('Explore polyhalogen compounds', [
      { value: 'ddt', label: 'DDT · persistent insecticide', name: 'DDT', formula: 'C₁₄H₉Cl₅', use: 'Historical insecticide; restricted or controlled in many contexts', note: 'Persistent and biomagnifies in food webs' },
      { value: 'cfcs', label: 'CFCs · legacy refrigerants', name: 'Chlorofluorocarbons (CFCs)', formula: 'Example: CCl₂F₂', use: 'Former refrigerants and aerosol propellants', note: 'Ozone-depleting substances; phased out under the Montreal Protocol' },
      { value: 'chloroform', label: 'Chloroform · CHCl₃', name: 'Chloroform', formula: 'CHCl₃', use: 'Historical solvent and anaesthetic; hazardous', note: 'Toxic; not a current general anaesthetic' },
      { value: 'carbon-tet', label: 'Carbon tetrachloride · CCl₄', name: 'Carbon tetrachloride', formula: 'CCl₄', use: 'Legacy solvent / fire-extinguishing fluid', note: 'Toxic and ozone-depleting; uses heavily restricted' }
    ], (item) => ({
      readout: [item.name + ' · ' + item.formula, item.use, item.note],
      starting: item.name, product: 'Environmental / health profile', visualType: 'use', status: 'Historical and current context',
      equation: 'Polyhalogen compounds have diverse properties and uses; persistence, toxicity and atmospheric effects vary by compound.',
      detail: 'This profile distinguishes historical applications from present-day restrictions and environmental concerns.'
    }), help('Compare uses and impacts', 'Identify representative polyhalogen compounds and distinguish past applications from modern concerns.', [['Compound', 'Choose DDT, CFCs, chloroform or carbon tetrachloride.'], ['Readout', 'Compare representative use and an important health or environmental note.']], [['Application panel', 'Shows historical or representative use.'], ['Impact note', 'Summarises a major concern without implying every compound behaves identically.']]),
      { question: 'Which class of compounds is strongly associated with stratospheric ozone depletion?', options: ['CFCs', 'Simple alcohols', 'Glucose'], correct: 0, explanation: 'CFCs can release chlorine radicals in the stratosphere that catalytically destroy ozone.' },
      { itemLabel: 'Compound', conditions: [{ value: 'profile', label: 'Use and impact profile' }], conditionLabel: 'View', readoutLabels: ['Compound', 'Representative use', 'Key concern'] }),
    ozone: experiment('CFCs and ozone depletion', [
      { value: 'cfc', label: 'CFC · chlorine-containing', name: 'CFC', chlorine: true },
      { value: 'non-ozone', label: 'Non-ozone-depleting alternative class · overview', name: 'Alternative refrigerant class', chlorine: false }
    ], (item) => ({
      readout: [item.name, item.chlorine ? 'UV light can release chlorine radicals in stratosphere' : 'Does not follow the same CFC chlorine-radical cycle', item.chlorine ? 'Catalytic ozone loss' : 'Ozone impact differs by compound; climate impact still matters'],
      starting: item.name, reaction: item.chlorine ? 'Cl· + O₃ → ClO· + O₂' : 'Compare atmospheric effects', product: item.chlorine ? 'O₂; chlorine radical can be regenerated' : 'Evaluate each alternative separately', status: item.chlorine ? 'Ozone-depletion mechanism' : 'No blanket environmental claim',
      equation: item.chlorine ? 'Cl· + O₃ → ClO· + O₂; ClO· + O → Cl· + O₂ (simplified catalytic cycle).' : 'Alternatives reduce ozone harm, but their climate effects and safety profiles vary.',
      detail: item.chlorine ? 'One chlorine radical can participate in many ozone-destruction cycles before it is removed from the stratosphere.' : 'Ozone-friendly does not automatically mean climate-neutral; environmental impact depends on the specific refrigerant and lifecycle.'
    }), help('Follow the simplified ozone cycle', 'See how a chlorine radical from a CFC can catalytically destroy ozone.', [['Atmospheric compound', 'Compare a CFC with a broad alternative refrigerant class.'], ['Interpretation', 'Alternatives differ; check their climate and safety profiles individually.']], [['Reaction arrows', 'Show a simplified chlorine-radical catalytic cycle.'], ['Ozone', 'O₃ is converted to O₂; the chlorine radical is regenerated in the cycle.']]),
      { question: 'How can a chlorine radical contribute to ozone depletion?', options: ['It can be regenerated and catalyse repeated ozone-destruction steps', 'It permanently turns into glucose', 'It blocks all ultraviolet light harmlessly'], correct: 0, explanation: 'Chlorine radicals can be regenerated in catalytic cycles and destroy multiple ozone molecules.' },
      { itemLabel: 'Atmospheric compound', conditions: [{ value: 'cycle', label: 'Simplified atmospheric impact model' }], conditionLabel: 'Model', readoutLabels: ['Compound class', 'Atmospheric process', 'Environmental implication'] }),
    biomagnification: experiment('Persistence and biomagnification', [
      { value: 'low', label: 'Lower persistent residue · model', level: 25, name: 'Lower residue input' },
      { value: 'high', label: 'Persistent DDT-like residue · model', level: 88, name: 'Persistent residue input' }
    ], (item) => ({
      readout: [item.name, 'Residue enters a food web', item.level > 50 ? 'Concentration may rise at higher trophic levels' : 'Lower input reduces transfer in this simplified model'],
      starting: 'Environmental residue', reaction: 'Food-chain transfer', product: 'Predator exposure', status: 'Persistence / biomagnification concept',
      visualType: 'scale', bars: [{ label: 'Producer level', value: item.level, note: 'relative model' }, { label: 'Top predator', value: Math.min(100, item.level + 12), note: 'illustrative' }],
      equation: 'For persistent, fat-soluble pollutants, concentration can increase across trophic levels (biomagnification).',
      detail: 'The bars are illustrative, not measured concentrations. Actual transfer depends on chemical properties, exposure, metabolism and food-web structure.',
      metric: 'Illustrative relative residue (not data)'
    }), help('Model food-web transfer', 'Explore why some persistent pollutants can reach higher concentrations in organisms at higher trophic levels.', [['Residue input', 'Compare lower input with a persistent-pollutant model.'], ['Food web', 'Follow the illustrative residue from producers to predators.']], [['Bars', 'Show a qualitative biomagnification concept, not real concentration data.'], ['Persistence', 'Slow breakdown can increase the opportunity for food-web transfer.']]),
      { question: 'What does biomagnification describe?', options: ['Increasing pollutant concentration at higher trophic levels', 'A pollutant instantly disappearing in water', 'A decrease in every organism up the food chain'], correct: 0, explanation: 'Biomagnification is an increase in concentration across successive trophic levels for certain persistent pollutants.' },
      { itemLabel: 'Residue model', conditions: [{ value: 'foodweb', label: 'Food-web transfer · illustrative' }], conditionLabel: 'Model', readoutLabels: ['Residue input', 'Transfer pathway', 'Expected trend'] })
  };
  window.HalideLabConfig = { chapterNo: 6, topicNo: 9, title: 'Polyhalogen compounds — uses and environmental effects', description: 'Explore representative uses, CFC ozone depletion and persistent pollutants in food webs.', labTitle: 'Polyhalogen compounds lab', glyph: 'Xₙ', initialExperiment: 'compounds', keys: ['Representative compounds', 'Environmental persistence', 'Uses · ozone · food webs'], experiments };
  window.HalideExperimentGuide = { note: 'Environmental bars are illustrative and compounds differ; historical use descriptions are not endorsements or practical guidance.', experiments: Object.fromEntries(Object.entries(experiments).map(([key, value]) => [key, value.guide])) };
})();
