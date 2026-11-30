window.AmineExperimentGuide = {
  note: 'Structures are schematic. The simulation focuses on the number of carbon groups attached directly to nitrogen.',
  experiments: {
    classify: {
      title: 'Classify an amine',
      description: 'Classify an amine by counting how many carbon-containing groups are directly bonded to nitrogen: one, two or three gives a primary, secondary or tertiary amine.',
      controls: [
        { label: 'Amine:', text: 'Choose methylamine, dimethylamine, trimethylamine or aniline to update the N-substituent count and amine type.' },
        { label: 'Animate structure:', text: 'Starts or pauses the schematic drawing animation; it does not change the molecule.' }
      ],
      visuals: [
        { label: 'Teal N sphere:', text: 'The nitrogen atom.' },
        { label: 'Red groups / ring:', text: 'Carbon-containing groups bonded to nitrogen; count these to determine the class.' },
        { label: 'Gold dots:', text: 'The nitrogen lone pair.' }
      ]
    },
    lonepair: {
      title: 'Nitrogen lone pair',
      description: 'Compare the lone pair in an aliphatic amine with aniline. In aniline, the lone pair can delocalise into the benzene π system.',
      controls: [
        { label: 'Amine:', text: 'Select aniline to see a conjugated aromatic system, or an aliphatic amine to see a more localised lone pair.' },
        { label: 'Animate structure:', text: 'Moves the schematic view only; the selected compound controls the chemistry shown.' }
      ],
      visuals: [
        { label: 'Gold electron pair:', text: 'Represents the non-bonding pair on nitrogen.' },
        { label: 'Benzene ring and arrow:', text: 'The ring and arrow indicate possible lone-pair conjugation in aniline.' },
        { label: 'Red carbon groups:', text: 'Alkyl or aryl substituents attached to nitrogen.' }
      ]
    }
  }
};
