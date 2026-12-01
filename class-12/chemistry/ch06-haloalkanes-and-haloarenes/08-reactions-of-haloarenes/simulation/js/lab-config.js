(() => {
  const help = (title, description, controls, visuals) => ({ title, description, controls: controls.map(([label, text]) => ({ label, text })), visuals: visuals.map(([label, text]) => ({ label, text })) });
  const experiment = (title, items, calculate, guide, challenge, extra) => Object.assign({ title, items, calculate, guide, challenge }, extra || {});
  const experiments = {
    orientation: experiment('Halogen directing effect', [
      { value: 'chlorobenzene', label: 'Chlorobenzene · C₆H₅Cl', name: 'Chlorobenzene', substituent: 'Cl' },
      { value: 'bromobenzene', label: 'Bromobenzene · C₆H₅Br', name: 'Bromobenzene', substituent: 'Br' }
    ], (item) => ({
      readout: [item.name, 'Deactivating toward electrophilic substitution', 'Ortho / para directing'],
      starting: item.name, reaction: 'Electrophilic aromatic substitution', product: 'Ortho- and para-substituted products favoured', status: 'Orientation model',
      equation: 'Halogens deactivate the ring by −I effect but direct incoming electrophiles mainly to ortho and para positions by resonance.',
      detail: 'The halogen lone pair can donate by resonance to the ring, influencing orientation, while its strong inductive withdrawal makes the ring less reactive overall.',
      visualType: 'structure', atoms: [{ label: 'Ar', color: 'teal' }, { label: item.substituent, color: 'red' }, { label: 'E', color: 'gold' }]
    }), help('Separate reactivity from orientation', 'Discover the unusual combination of deactivation and ortho/para direction by halogens.', [['Haloarene', 'Select chlorobenzene or bromobenzene.'], ['Incoming E', 'E represents an electrophile in an aromatic substitution model.']], [['Ring', 'Ar represents the aromatic ring.'], ['Key idea', 'Inductive effect lowers reactivity; resonance donation influences ortho/para orientation.']]),
      { question: 'Halogens on benzene are generally:', options: ['Deactivating but ortho/para directing', 'Activating and meta directing', 'Deactivating and only meta directing'], correct: 0, explanation: 'Halogens withdraw inductively, deactivating the ring, but resonance donation directs substitution ortho/para.' },
      { itemLabel: 'Haloarene', conditions: [{ value: 'orientation', label: 'Electrophilic substitution · conceptual' }], conditionLabel: 'Reaction model', readoutLabels: ['Starting compound', 'Relative reactivity', 'Orientation'] }),
    substitution: experiment('Aryl C–X bond and nucleophilic substitution', [
      { value: 'chlorobenzene', label: 'Chlorobenzene · unactivated ring', name: 'Chlorobenzene', ease: 'Relatively resistant under ordinary conditions' },
      { value: 'nitro', label: 'p-Nitrochlorobenzene · activated ring model', name: 'p-Nitrochlorobenzene', ease: 'Electron-withdrawing group can aid nucleophilic substitution' }
    ], (item) => ({
      readout: [item.name, 'Aryl C–X bond has partial double-bond character', item.ease],
      starting: item.name, reaction: 'Nucleophilic substitution model', product: 'Substitution requires suitable activation / conditions', status: 'Aryl halides differ from alkyl halides',
      equation: 'Resonance gives the aryl C–X bond partial double-bond character, making it shorter and harder to break than a typical alkyl C–X bond.',
      detail: 'An electron-withdrawing group at suitable ring positions can stabilise the intermediate in nucleophilic aromatic substitution. The comparison is conceptual, not a practical recipe.',
      visualType: 'scale', bars: [{ label: 'Unactivated ring', value: 25, note: 'more resistant' }, { label: 'Activated ring model', value: 70, note: 'more susceptible' }], metric: 'Qualitative susceptibility (not rate data)'
    }), help('Compare aryl and alkyl halides', 'Relate resonance in an aryl C–X bond to its relative resistance toward nucleophilic substitution.', [['Aryl compound', 'Compare an unactivated haloarene with an electron-poor ring example.'], ['Activation', 'An electron-withdrawing group can make nucleophilic aromatic substitution more favourable.']], [['Bars', 'Qualitatively compare susceptibility; they are not kinetic measurements.'], ['Bond', 'Resonance gives aryl C–X partial double-bond character.']]),
      { question: 'Why is chlorobenzene generally less reactive than a typical chloroalkane toward nucleophilic substitution?', options: ['Aryl C–Cl has partial double-bond character from resonance', 'The benzene ring has no electrons', 'Chlorine is not attached to carbon'], correct: 0, explanation: 'Resonance strengthens and shortens the aryl C–Cl bond, making it less readily broken.' },
      { itemLabel: 'Aryl halide', conditions: [{ value: 'nucleophile', label: 'Nucleophilic substitution · conceptual' }], conditionLabel: 'Reaction model', readoutLabels: ['Substrate', 'Bond feature', 'Relative susceptibility'] }),
    metals: experiment('Haloarene reactions with metals', [
      { value: 'fittig', label: 'Fittig coupling · aryl + aryl', name: 'Fittig coupling', transformation: 'Two aryl groups join to form a biaryl' },
      { value: 'wurtz-fittig', label: 'Wurtz–Fittig coupling · aryl + alkyl', name: 'Wurtz–Fittig coupling', transformation: 'An aryl and alkyl group join' }
    ], (item) => ({
      readout: [item.name, 'C–X bond replaced in a coupling model', item.transformation],
      starting: 'Haloarene + coupling partner', reaction: 'Metal-mediated C–C bond formation', product: item.transformation, status: 'Textbook reaction overview',
      equation: 'Ar–X + coupling partner → new C–C bond (overall transformation; conditions omitted).',
      detail: 'These named reactions illustrate how aryl halides can form carbon–carbon bonds. The model omits operational conditions and side products.'
    }), help('Explore carbon–carbon coupling', 'Compare the net products of Fittig and Wurtz–Fittig transformations.', [['Reaction', 'Choose an aryl–aryl or aryl–alkyl coupling model.'], ['Product', 'Read which carbon groups become joined.']], [['Reaction arrow', 'Represents net carbon–carbon bond formation.'], ['Scope', 'The transformation is shown without experimental conditions.']]),
      { question: 'What bond is formed in a Fittig-type coupling?', options: ['A carbon–carbon bond between aryl groups', 'A hydrogen bond between water molecules', 'A carbon–oxygen double bond'], correct: 0, explanation: 'Fittig coupling joins aryl groups through a new carbon–carbon bond.' },
      { itemLabel: 'Coupling pathway', conditions: [{ value: 'coupling', label: 'Metal-mediated coupling · conceptual' }], conditionLabel: 'Reaction model', readoutLabels: ['Named reaction', 'Bond change', 'Net product'] })
  };
  window.HalideLabConfig = { chapterNo: 6, topicNo: 8, title: 'Reactions of haloarenes', description: 'Investigate halogen directing effects, aryl C–X bond reactivity and coupling transformations.', labTitle: 'Haloarene reactions lab', glyph: 'Ar', initialExperiment: 'orientation', keys: ['Aromatic ring', 'Halogen substituent', 'Orientation · substitution · coupling'], experiments };
  window.HalideExperimentGuide = { note: 'Reactions are conceptual textbook models; the simulations omit operational conditions and are not laboratory procedures.', experiments: Object.fromEntries(Object.entries(experiments).map(([key, value]) => [key, value.guide])) };
})();
