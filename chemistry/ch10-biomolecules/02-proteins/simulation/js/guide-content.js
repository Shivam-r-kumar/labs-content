window.BiomoleculeGuide = {
  note: 'The denaturation percentage is an illustrative teaching model, not an experimental measurement. Denaturation changes folding, not the amino-acid sequence.',
  experiments: {
    peptide: {
      title: 'Build a peptide chain',
      description: 'Explore how amino acids connect into a polypeptide. A linear chain of n residues has n − 1 peptide bonds.',
      controls: [
        { label: 'Amino-acid residues:', text: 'Increasing the count adds residues and peptide links; the bond count is always one less than the residue count.' },
        { label: 'Temperature and pH:', text: 'Disabled in this experiment; use the denaturation experiment to investigate them.' },
        { label: 'Animate chain:', text: 'Starts or pauses the gentle motion of the chain drawing; it does not change the chemistry.' }
      ],
      visuals: [
        { label: 'Coloured spheres:', text: 'Each sphere is one amino-acid residue; NH₂ and COOH mark the ends of the simplified chain.' },
        { label: 'Connecting line:', text: 'Each segment represents a peptide bond between adjacent residues.' }
      ]
    },
    denature: {
      title: 'Explore protein denaturation',
      description: 'See a simplified model of how heat or strongly acidic/basic conditions can disrupt interactions that maintain a protein’s folded shape.',
      controls: [
        { label: 'Temperature:', text: 'Increasing it above the model’s reference range raises the estimated unfolding response.' },
        { label: 'pH:', text: 'Moving toward strongly acidic or basic values increases the modelled disruption; near-neutral pH has less effect here.' },
        { label: 'Amino-acid residues:', text: 'Changes the number of visible residues in the schematic chain, not the denaturation calculation.' }
      ],
      visuals: [
        { label: 'Compact winding:', text: 'Represents a folded chain with its shape retained.' },
        { label: 'More extended winding:', text: 'Represents partial or extensive unfolding as the modelled disruption increases; the primary sequence remains connected.' }
      ]
    }
  }
};
