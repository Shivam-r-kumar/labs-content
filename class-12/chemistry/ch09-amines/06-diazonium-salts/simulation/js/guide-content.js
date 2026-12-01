window.AmineExperimentGuide = {
  note: 'These diagrams are conceptual, not practical reaction instructions. The progress control is not a real yield.',
  experiments: {
    diazotisation: {
      title: 'Prepare a diazonium salt',
      description: 'Model formation of an arenediazonium salt from a primary aromatic amine under cold conditions. The 0–5 °C range helps the salt remain stable.',
      controls: [
        { label: 'Aromatic amine:', text: 'Aniline and p-toluidine are primary aromatic amines; methylamine is included to contrast unstable aliphatic diazonium intermediates.' },
        { label: 'Temperature:', text: 'Keep within the displayed 0–5 °C preparation range for the stable aryl diazonium model.' },
        { label: 'Reaction progress:', text: 'Changes the illustration bar only; it is not an experimental yield.' }
      ],
      visuals: [
        { label: 'Starting-material box:', text: 'The selected amine and a nitrous-acid reagent label.' },
        { label: 'Product box:', text: 'Ar–N₂⁺Cl⁻ represents an arenediazonium chloride when the selected substrate and temperature are suitable.' },
        { label: 'Progress bar:', text: 'Shows the slider setting, not measured conversion.' }
      ]
    },
    coupling: {
      title: 'Azo coupling',
      description: 'Explore electrophilic coupling of an arenediazonium ion with an activated aromatic compound to form a coloured azo compound.',
      controls: [
        { label: 'Aromatic amine:', text: 'Select an aromatic precursor; aliphatic amines do not provide the stable diazonium partner in this model.' },
        { label: 'Coupling component:', text: 'Choose phenol or aniline; their preferred pH regions differ in the simplified model.' },
        { label: 'Coupling pH:', text: 'For phenol, move to weakly alkaline values; for aniline, move to mildly acidic values to increase the model response.' },
        { label: 'Reaction progress:', text: 'Changes the illustrative colour strength and progress bar.' }
      ],
      visuals: [
        { label: 'Ar–N=N–Ar′:', text: 'The azo linkage between aromatic groups.' },
        { label: 'Colour swatch:', text: 'Represents development of a coloured azo dye as modelled progress rises.' },
        { label: 'Status:', text: 'Indicates whether substrate and pH settings match this model.' }
      ]
    },
    substitution: {
      title: 'Synthetic substitution',
      description: 'Explore why arenediazonium salts are useful intermediates: the diazonium group can be replaced by several other groups on an aromatic ring.',
      controls: [
        { label: 'Aromatic amine:', text: 'Choose an aromatic precursor to represent the diazonium intermediate; methylamine is not suitable.' },
        { label: 'Replacement group:', text: 'Choose Cl, Br, CN, I, OH or H to see the corresponding product class.' },
        { label: 'Reaction progress:', text: 'Changes the illustrative progress bar; it is not a yield or rate.' }
      ],
      visuals: [
        { label: 'Ar–X product:', text: 'Shows the selected group replacing the diazonium group on the aromatic ring.' },
        { label: 'Arrow:', text: 'Represents a synthetic transformation; detailed reagents and procedures are intentionally not simulated.' }
      ]
    }
  }
};
