window.BiomoleculeGuide = {
  note: 'The base-pair and strand diagrams are schematic; they do not represent molecular scale or a full 3D helix.',
  experiments: {
    pairing: {
      title: 'DNA base pairing',
      description: 'Build the complementary DNA strand for the selected sequence. In DNA, adenine pairs with thymine (A–T) and guanine pairs with cytosine (G–C).',
      controls: [
        { label: 'DNA sequence:', text: 'Select a strand; the complementary bases update using A–T and G–C pairing.' },
        { label: 'Nucleotide units:', text: 'Changes how many bases from the start of the selected sequence are displayed.' },
        { label: 'Molecule type:', text: 'Disabled in this experiment because base pairing is specifically shown for DNA.' }
      ],
      visuals: [
        { label: 'Two rows of coloured beads:', text: 'The two complementary DNA strands; red marks purines (A/G) and teal marks pyrimidines (C/T).' },
        { label: 'Crossbars:', text: 'Represent complementary base pairs joining the strands.' },
        { label: 'Sequence below:', text: 'Shows the selected strand; the readout gives its complementary sequence.' }
      ]
    },
    compare: {
      title: 'Compare DNA and RNA',
      description: 'Compare the sugars and typical strand representations of DNA and RNA. DNA contains deoxyribose and thymine; RNA contains ribose and uracil.',
      controls: [
        { label: 'Molecule type:', text: 'Switch between DNA and RNA to update the sugar, base notation and strand illustration.' },
        { label: 'Nucleotide units:', text: 'Changes the number of units displayed in the schematic.' },
        { label: 'DNA sequence:', text: 'Changes the example base sequence and GC-composition readout.' }
      ],
      visuals: [
        { label: 'DNA:', text: 'Shown as two complementary strands with crossbars.' },
        { label: 'RNA:', text: 'Shown as a single strand; real RNA can fold into more complex structures.' },
        { label: 'Base colours:', text: 'Red represents purines (A/G); teal represents pyrimidines (C/T/U).' }
      ]
    }
  }
};
