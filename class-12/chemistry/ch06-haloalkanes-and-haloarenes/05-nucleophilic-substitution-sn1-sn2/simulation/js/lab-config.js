(() => {
  const help = (title, description, controls, visuals) => ({ title, description, controls: controls.map(([label, text]) => ({ label, text })), visuals: visuals.map(([label, text]) => ({ label, text })) });
  const experiment = (title, items, calculate, guide, challenge, extra) => Object.assign({ title, items, calculate, guide, challenge }, extra || {});
  const substrates = [
    { value: 'methyl', label: 'Methyl halide · CH₃X', name: 'Methyl halide', class: 'Methyl', sn1: 5, sn2: 96 },
    { value: 'primary', label: 'Primary · CH₃CH₂X', name: 'Primary haloalkane', class: 'Primary', sn1: 14, sn2: 88 },
    { value: 'secondary', label: 'Secondary · (CH₃)₂CHX', name: 'Secondary haloalkane', class: 'Secondary', sn1: 62, sn2: 53 },
    { value: 'tertiary', label: 'Tertiary · (CH₃)₃CX', name: 'Tertiary haloalkane', class: 'Tertiary', sn1: 96, sn2: 5 }
  ];
  const experiments = {
    chooseMechanism: experiment('Choose SN1 or SN2', substrates, (item, condition) => {
      const sn1Favoured = item.sn1 > item.sn2;
      const polarProtic = condition.value === 'protic';
      const preference = sn1Favoured && polarProtic ? 'SN1 favoured' : !sn1Favoured && !polarProtic ? 'SN2 favoured' : sn1Favoured ? 'SN1 tendency; solvent can stabilise ions' : 'SN2 tendency; nucleophile and solvent matter';
      return {
        readout: [item.class + ' substrate', condition.label, preference],
        starting: item.name, reaction: 'Nu⁻ + R–X', product: 'R–Nu + X⁻', status: preference,
        equation: 'SN1: rate = k[RX].  SN2: rate = k[RX][Nu⁻].',
        detail: item.class === 'Tertiary' ? 'Tertiary substrates form more stable carbocations and are strongly hindered for backside SN2 attack.' : item.class === 'Methyl' || item.class === 'Primary' ? 'Less hindered substrates favour backside SN2 attack; primary carbocations are generally unstable.' : 'Secondary substrates can follow either pathway depending on substrate, nucleophile, solvent and conditions.',
        visualType: 'scale', bars: [{ label: 'SN1 tendency', value: item.sn1, note: 'qualitative' }, { label: 'SN2 tendency', value: item.sn2, note: 'qualitative' }], metric: 'Substrate / solvent tendency (not rate data)'
      };
    }, help('Compare SN1 and SN2 conditions', 'Use substrate substitution and solvent type to predict which mechanism is more likely.', [['Substrate', 'Compare methyl, primary, secondary and tertiary haloalkanes.'], ['Solvent', 'Polar protic solvents stabilise ions; polar aprotic solvents often favour anionic SN2 nucleophiles.']], [['Bars', 'Illustrate mechanistic tendencies only, not measured reaction rates.'], ['Rate laws', 'SN1 depends on [RX]; SN2 depends on both [RX] and [Nu⁻].']]),
      { question: 'Which substrate most strongly favours SN1 among the displayed alkyl halides?', options: ['Tertiary', 'Methyl', 'Primary'], correct: 0, explanation: 'A tertiary carbocation is relatively stable, favouring the SN1 pathway.' },
      { itemLabel: 'Haloalkane substrate', conditionLabel: 'Solvent', conditions: [{ value: 'protic', label: 'Polar protic · supports ion formation' }, { value: 'aprotic', label: 'Polar aprotic · supports SN2 nucleophile' }], readoutLabels: ['Substrate', 'Solvent', 'Mechanism tendency'] }),
    rateLaw: experiment('Read the reaction rate law', substrates, (_item, condition) => {
      const sn1 = condition.value === 'sn1';
      return {
        readout: [sn1 ? 'SN1 · unimolecular' : 'SN2 · bimolecular', sn1 ? 'Rate ∝ [RX]' : 'Rate ∝ [RX][Nu⁻]', sn1 ? 'Nucleophile not in slow-step rate law' : 'Both reactants affect rate'],
        starting: sn1 ? 'R–X' : 'R–X + Nu⁻', reaction: 'Rate-determining step', product: sn1 ? 'Carbocation intermediate' : 'Concerted transition state', status: 'Kinetic model',
        equation: sn1 ? 'SN1: rate = k[RX].' : 'SN2: rate = k[RX][Nu⁻].',
        detail: sn1 ? 'The slow ionisation step involves the substrate alone.' : 'The nucleophile and substrate participate in the single concerted step.'
      };
    }, help('Interpret the mechanism rate law', 'Identify which reactants appear in the rate expression for each mechanism.', [['Mechanism', 'Switch between SN1 and SN2.'], ['Rate law', 'Use the number of reactants in the slow step to understand the dependence.']], [['SN1', 'A carbocation forms in a slow unimolecular step.'], ['SN2', 'Bond formation and bond cleavage occur together in a bimolecular step.']]),
      { question: 'Which species appears in the SN1 rate law?', options: ['Haloalkane only', 'Nucleophile only', 'Haloalkane and nucleophile'], correct: 0, explanation: 'The slow SN1 ionisation step depends on the haloalkane concentration only.' },
      { itemLabel: 'Mechanism', conditions: [{ value: 'sn1', label: 'SN1 · stepwise' }, { value: 'sn2', label: 'SN2 · concerted' }], conditionLabel: 'Mechanism', readoutLabels: ['Pathway', 'Rate law', 'Kinetic meaning'] }),
    nucleophile: experiment('Nucleophile and substrate effect', substrates, (item, condition) => {
      const strong = condition.value === 'strong';
      return {
        readout: [item.class + ' substrate', strong ? 'Strong nucleophile' : 'Weak / neutral nucleophile', item.sn2 > item.sn1 ? 'Backside SN2 attack is accessible' : 'Steric hindrance limits SN2'],
        starting: item.name, reaction: strong ? 'Nu⁻ attacks carbon' : 'Nu attacks carbon', product: 'Substitution product', status: item.sn2 > item.sn1 ? 'Lower steric hindrance favours SN2' : 'Crowded carbon disfavors SN2',
        equation: 'SN2 rate increases with both substrate and nucleophile concentration.',
        detail: 'A strong nucleophile can accelerate SN2, but steric hindrance at the electrophilic carbon can make backside approach difficult.'
      };
    }, help('Predict how a nucleophile affects SN2', 'Compare nucleophile strength with steric crowding around the carbon bonded to X.', [['Substrate', 'Choose the substitution class.'], ['Nucleophile', 'Compare a strong anionic nucleophile with a weaker neutral one.']], [['Attack arrow', 'Represents backside approach to the carbon.'], ['Crowding', 'Increasing substitution near carbon hinders SN2 approach.']]),
      { question: 'Which change generally speeds up an SN2 reaction?', options: ['Increase nucleophile concentration', 'Use a more crowded tertiary carbon', 'Remove the nucleophile'], correct: 0, explanation: 'The SN2 rate law includes nucleophile concentration, and strong nucleophiles typically react faster.' },
      { itemLabel: 'Haloalkane', conditions: [{ value: 'strong', label: 'Strong nucleophile · Nu⁻' }, { value: 'weak', label: 'Weaker neutral nucleophile' }], conditionLabel: 'Nucleophile', readoutLabels: ['Substrate', 'Nucleophile', 'SN2 prediction'] }),
    stereochemistry: experiment('Stereochemical outcome', substrates, (_item, condition) => {
      const sn1 = condition.value === 'sn1';
      return {
        readout: [sn1 ? 'SN1 · planar carbocation' : 'SN2 · backside attack', sn1 ? 'Both faces can be attacked' : 'Configuration inverts', sn1 ? 'Racemisation tendency' : 'Walden inversion'],
        starting: 'Chiral R–X', reaction: sn1 ? 'Nu attacks carbocation' : 'Nu attacks opposite X', product: sn1 ? 'Both configurations' : 'Inverted configuration', status: sn1 ? 'Often partial racemisation' : 'Stereospecific inversion',
        equation: sn1 ? 'Planar carbocation allows attack from either face (often not exactly 50:50).' : 'Backside SN2 attack causes inversion at a stereogenic carbon.',
        detail: sn1 ? 'A planar carbocation can be attacked from both faces; ion-pair effects can prevent perfectly racemic products.' : 'The nucleophile approaches from the side opposite the leaving group, inverting the stereochemical configuration.'
      };
    }, help('Follow stereochemistry during substitution', 'Compare the stereochemical result of a stepwise carbocation route and a concerted backside route.', [['Mechanism', 'Switch between SN1 and SN2.'], ['Chiral substrate', 'The model assumes the reacting carbon is stereogenic.']], [['SN1', 'A planar intermediate permits attack from either face.'], ['SN2', 'Backside attack produces inversion.']]),
      { question: 'What is the characteristic stereochemical result of SN2 at a chiral centre?', options: ['Inversion of configuration', 'Retention only', 'Racemisation only'], correct: 0, explanation: 'Backside attack in SN2 causes Walden inversion.' },
      { itemLabel: 'Substitution pathway', conditions: [{ value: 'sn1', label: 'SN1 · stepwise' }, { value: 'sn2', label: 'SN2 · concerted' }], conditionLabel: 'Mechanism', readoutLabels: ['Pathway', 'Stereochemical outcome', 'Product mixture'] }),
    bondAnimation: experiment('Watch bonds break and form · SN2', [
      { value: 'butane', label: '2-Bromobutane → butan-2-ol', name: '2-Bromobutane', product: 'Butan-2-ol' }
    ], (item) => ({
      readout: [item.name, 'HO⁻ approaches from the back side', 'C–Br breaks as C–O forms'],
      starting: item.name, reaction: 'Concerted SN2 displacement', product: item.product, status: 'Wedge–dash inversion model',
      visualType: 'reaction3d',
      equation: 'HO⁻ + CH₃CH(Br)CH₂CH₃ → CH₃CH(OH)CH₂CH₃ + Br⁻ (overall).',
      detail: 'The solid wedge shows the leaving group toward the viewer; the dashed bond shows the backside approach. The transition-like frame exaggerates bond changes and is not a stable five-bond carbon.'
    }), help('Follow the bonds in an SN2 step', 'Watch a simplified three-dimensional haloalkane as the incoming nucleophile joins and the leaving group departs.', [['Run model', 'Animate backside approach, C–O bond formation and C–Br bond cleavage.'], ['Reset', 'Return the molecule to its starting arrangement.']], [['Solid wedge', 'Projects a bond toward the viewer.'], ['Dashed bond', 'Projects behind the page; the incoming nucleophile approaches from the side opposite Br.'], ['Changing bonds', 'The incoming C–O and outgoing C–Br bonds change together in one concerted step.']]),
      { question: 'In the animated SN2 step, which bonds change together?', options: ['C–O forms as C–Br breaks', 'C–H forms as O–O breaks', 'The carbon skeleton breaks into atoms'], correct: 0, explanation: 'SN2 is concerted: a new carbon–nucleophile bond forms as the carbon–leaving-group bond breaks.' },
      { itemLabel: 'Haloalkane', readoutLabels: ['Starting compound', 'Nucleophile approach', 'Bond changes'] })
  };
  window.HalideLabConfig = { chapterNo: 6, topicNo: 5, title: 'Nucleophilic substitution — SN1 and SN2 mechanisms', description: 'Compare SN1 and SN2, then animate wedge–dash bond formation and cleavage in an SN2 step.', labTitle: 'SN1 · SN2 mechanism lab', glyph: 'Nu', initialExperiment: 'bondAnimation', keys: ['Solid wedge · toward viewer', 'Dashed bond · behind page', 'C–O forms as C–Br breaks'], experiments };
  window.HalideExperimentGuide = { note: 'The comparisons are qualitative mechanism models; they are not measured kinetic data or reaction instructions.', experiments: Object.fromEntries(Object.entries(experiments).map(([key, value]) => [key, value.guide])) };
})();
