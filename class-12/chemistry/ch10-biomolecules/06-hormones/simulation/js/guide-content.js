window.BiomoleculeGuide = {
  note: 'This is a simplified educational diagram, not a diagnostic tool or medical guidance.',
  experiments: {
    feedback: {
      title: 'Glucose feedback model',
      description: 'Explore a simplified negative-feedback relationship: insulin signalling rises on the higher-glucose side of a reference level, while glucagon signalling rises on the lower side.',
      controls: [
        { label: 'Hormone:', text: 'Choose insulin or glucagon for the feedback pair. Cortisol is not part of this simplified glucose model.' },
        { label: 'Blood glucose:', text: 'Moving above the model reference increases the insulin response; moving below it increases the glucagon response.' },
        { label: 'Signal strength:', text: 'Scales the size of the displayed response without changing the model reference.' }
      ],
      visuals: [
        { label: 'Horizontal meter:', text: 'Shows the selected glucose value on a model scale.' },
        { label: 'Pancreas marker:', text: 'Represents hormone release in the simplified feedback diagram.' },
        { label: 'Moving red particles:', text: 'Represent the relative signal strength, not individual hormone molecules.' }
      ]
    },
    receptor: {
      title: 'Hormone-receptor signaling',
      description: 'Compare where peptide and steroid hormones bind in a simplified target cell. Peptide hormones generally bind cell-surface receptors; steroid hormones can cross membranes and bind intracellular receptors.',
      controls: [
        { label: 'Hormone:', text: 'Insulin and glucagon are shown as peptides; cortisol is shown as a steroid hormone.' },
        { label: 'Signal strength:', text: 'Changes the reported model response percentage.' },
        { label: 'Blood glucose:', text: 'Disabled in this experiment because glucose feedback is explored separately.' }
      ],
      visuals: [
        { label: 'Horizontal double band:', text: 'Represents the target-cell membrane.' },
        { label: 'Red hormone particle:', text: 'The selected signal molecule.' },
        { label: 'Teal receptor:', text: 'A surface receptor for peptide hormones or an intracellular receptor for cortisol; the gold line shows the pathway schematically.' }
      ]
    }
  }
};
