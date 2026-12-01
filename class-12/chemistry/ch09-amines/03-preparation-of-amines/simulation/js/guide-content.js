window.AmineExperimentGuide = {
  note: 'The progress control is only a visual teaching aid; it is not a real reaction yield, recipe or lab procedure.',
  experiments: {
    reduction: {
      title: 'Reduce a nitro compound',
      description: 'Model conversion of a nitro group (–NO₂) to an amino group (–NH₂), producing a primary amine.',
      controls: [
        { label: 'Nitro compound:', text: 'Choose nitrobenzene → aniline or nitroethane → ethanamine.' },
        { label: 'Reducing system:', text: 'Compare the displayed Sn/HCl, Fe/HCl and H₂/Ni options; the product remains the corresponding primary amine.' },
        { label: 'Reaction progress:', text: 'Increasing it fills the schematic progress bar; this is not a measured yield.' },
        { label: 'Alkyl halide:', text: 'Disabled in this route; select Gabriel synthesis to use it.' }
      ],
      visuals: [
        { label: 'Left box:', text: 'The selected nitro starting material and reducing system.' },
        { label: 'Right box:', text: 'The corresponding amine product.' },
        { label: 'Arrow and progress bar:', text: 'Show the direction of the conceptual transformation and the chosen illustration percentage.' }
      ]
    },
    gabriel: {
      title: 'Gabriel synthesis',
      description: 'Explore a route from an alkyl halide to a primary aliphatic amine using a phthalimide derivative.',
      controls: [
        { label: 'Alkyl halide:', text: 'Choose bromoethane or 1-bromopropane to select the carbon skeleton of the primary amine product.' },
        { label: 'Reaction progress:', text: 'Changes the illustrative progress bar only; it is not a yield measurement.' },
        { label: 'Nitro compound / reducing system:', text: 'Disabled because those controls belong to the nitro-reduction experiment.' }
      ],
      visuals: [
        { label: 'R–Br box:', text: 'The selected alkyl halide starting material.' },
        { label: 'K-phthalimide label:', text: 'Represents the Gabriel synthesis route (later cleavage steps are summarised, not demonstrated).'},
        { label: 'Product box:', text: 'The corresponding primary aliphatic amine.' }
      ]
    }
  }
};
