window.AmineExperimentGuide = {
  note: 'The reaction displays are conceptual. In particular, the carbylamine reaction is only a virtual model—never smell or attempt it outside a properly equipped, supervised laboratory.',
  experiments: {
    basicity: {
      title: 'Compare basicity',
      description: 'Compare the qualitative basicity order of methylamines in gas phase and aqueous solution. Electron donation and solvation both affect the observed order.',
      controls: [
        { label: 'Amine:', text: 'Select methylamine, dimethylamine, trimethylamine or aniline to highlight the selected example.' },
        { label: 'Basicity environment:', text: 'Switch between the gas-phase and aqueous methylamine orders; solvent changes conjugate-acid stabilisation.' },
        { label: 'Other reaction controls:', text: 'Disabled in this experiment.' }
      ],
      visuals: [
        { label: 'Bars:', text: 'Give a qualitative relative comparison, not numerical pKₐ values.' },
        { label: 'Highlighted bar:', text: 'Marks the currently selected amine.' },
        { label: 'Aniline note:', text: 'Shows that resonance delocalisation reduces availability of its nitrogen lone pair.' }
      ]
    },
    alkylation: {
      title: 'Alkylation',
      description: 'Model successive N-alkylation: primary amines can progress to secondary and tertiary amines, and further alkylation can form quaternary ammonium salts.',
      controls: [
        { label: 'Amine:', text: 'Choose a primary, secondary or tertiary starting amine.' },
        { label: 'Alkyl halide:', text: 'Select a methyl or ethyl group to represent the incoming alkyl substituent.' },
        { label: 'Alkylation equivalents:', text: 'Increasing the number steps the schematic product toward further N-substitution; mixtures can occur in real reactions.' }
      ],
      visuals: [
        { label: 'Left box:', text: 'The starting amine and selected alkyl halide.' },
        { label: 'Right box:', text: 'The predicted substitution class or quaternary ammonium product.' },
        { label: 'Arrow:', text: 'Represents the conceptual N-alkylation transformation.' }
      ]
    },
    acylation: {
      title: 'Acylation',
      description: 'Compare primary, secondary and tertiary amines in N-acylation. Primary and secondary amines have an N–H bond; tertiary amines do not.',
      controls: [
        { label: 'Amine:', text: 'Choose the amine class; tertiary amine predicts no amide by this N-acylation route.' },
        { label: 'Acylating agent:', text: 'Switch between acetyl chloride and acetic anhydride.' },
        { label: 'Other reaction controls:', text: 'Disabled in this experiment.' }
      ],
      visuals: [
        { label: 'Reactant box:', text: 'The selected amine and acylating agent.' },
        { label: 'Product box:', text: 'Indicates amide formation when an N–H is present, otherwise no N-acylation.' }
      ]
    },
    carbylamine: {
      title: 'Carbylamine test',
      description: 'The classical carbylamine test is characteristic of primary amines. Secondary and tertiary amines do not give this test.',
      controls: [
        { label: 'Amine:', text: 'Select a primary amine for the modelled positive result, or a secondary/tertiary amine for a negative result.' },
        { label: 'Test reagents:', text: 'Shown as a conceptual test label only; no quantities or practical procedure are provided.' },
        { label: 'Safety:', text: 'The isocyanide product has a very unpleasant odour and the reaction uses hazardous reagents. Never smell or perform it in this simulation context.' }
      ],
      visuals: [
        { label: 'R–NC:', text: 'The isocyanide product formula for a primary amine’s positive test.' },
        { label: 'Outcome box:', text: 'Shows positive only for primary amines in this model.' }
      ]
    }
  }
};
