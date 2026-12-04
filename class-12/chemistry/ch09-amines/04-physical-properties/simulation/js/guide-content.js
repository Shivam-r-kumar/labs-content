window.AmineExperimentGuide = {
  note: 'Boiling points are approximate reference values. The solubility illustration is qualitative and does not provide measured solubility data.',
  experiments: {
    boiling: {
      title: 'Boiling point and bonding',
      description: 'Compare approximate boiling points and see whether the selected sample is above or below its boiling point at the chosen temperature.',
      controls: [
        { label: 'Amine:', text: 'Select an amine to update its approximate boiling point and N–H donor status.' },
        { label: 'Temperature:', text: 'Increasing it past the selected boiling point changes the schematic sample from liquid to gas.' },
        { label: 'Water in mixture:', text: 'Disabled here; use the solubility experiment to explore phase proportions.' }
      ],
      visuals: [
        { label: 'Vessel liquid / gas particles:', text: 'Indicate the modelled phase relative to the selected boiling point.' },
        { label: 'N–H donor label:', text: 'Shows whether that amine has an N–H bond that can donate hydrogen bonds between amine molecules.' },
        { label: 'Particle motion:', text: 'Is illustrative animation, not a molecular-dynamics calculation.' }
      ]
    },
    solubility: {
      title: 'Water solubility',
      description: 'Compare the qualitative water affinity of amines. Lower amines hydrogen-bond with water; increasing hydrocarbon size generally reduces water solubility.',
      controls: [
        { label: 'Amine:', text: 'Choose a molecule to compare its qualitative water-affinity category.' },
        { label: 'Water in the mixture:', text: 'Changes the drawn water-rich and oil-rich phase volumes, not the molecule’s intrinsic solubility.' },
        { label: 'Temperature:', text: 'Disabled in this simplified solubility experiment.' }
      ],
      visuals: [
        { label: 'Blue-green region:', text: 'The water-rich phase.' },
        { label: 'Gold region:', text: 'The oil-rich region in the schematic mixture.' },
        { label: 'Red particles:', text: 'Illustrate the selected amine’s relative preference for the water-rich phase.' }
      ]
    }
  }
};
