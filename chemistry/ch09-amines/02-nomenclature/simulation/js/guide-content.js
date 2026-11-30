window.AmineExperimentGuide = {
  note: 'The drawing is a simplified structural sketch; it is not a full stereochemical or bond-angle model.',
  experiments: {
    structureName: {
      title: 'Structure → name',
      description: 'Read a selected amine structure and identify its IUPAC and common name. Locate the amino group and count the carbon atoms in the parent skeleton.',
      controls: [
        { label: 'Amine structure / name:', text: 'Choose a compound to show its structure, IUPAC name, common name and substitution class.' },
        { label: 'Show structure:', text: 'Highlights the selected skeletal drawing; it does not alter the compound.' }
      ],
      visuals: [
        { label: 'Red nodes / ring:', text: 'Represent the carbon skeleton; the benzene ring identifies an aromatic amine.' },
        { label: 'Teal N / NH₂:', text: 'Marks the nitrogen and its position relative to the parent carbon chain.' },
        { label: 'Locant label:', text: 'Shows where the amine group is attached in positional isomers such as propan-1-amine and propan-2-amine.' }
      ]
    },
    nameStructure: {
      title: 'Name → structure',
      description: 'Choose a name and inspect the corresponding carbon skeleton, amino-group position and N-substituents.',
      controls: [
        { label: 'Amine structure / name:', text: 'Select a systematic or common name; the structure drawing and readout update together.' },
        { label: 'Show structure:', text: 'Starts or pauses a gentle highlight animation of the selected structure.' }
      ],
      visuals: [
        { label: 'Red carbon skeleton:', text: 'Displays the parent chain or aromatic ring.' },
        { label: 'Teal nitrogen:', text: 'Shows the amine group attached at the indicated carbon or directly to the ring.' },
        { label: 'Formula below the drawing:', text: 'Provides a condensed formula alongside the selected name.' }
      ]
    }
  }
};
