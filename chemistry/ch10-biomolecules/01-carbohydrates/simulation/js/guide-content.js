window.BiomoleculeGuide = {
  note: 'Colour changes are qualitative observations. This model does not calculate an exact sugar concentration.',
  experiments: {
    benedict: {
      title: "Benedict's test",
      description: 'This test checks whether a sample contains a reducing sugar. Glucose and fructose give a positive result when the reagent is heated; sucrose and starch are negative in this model.',
      controls: [
        { label: 'Carbohydrate sample:', text: 'Choose glucose or fructose for a positive result, or sucrose or starch for a negative result.' },
        { label: 'Sample concentration:', text: 'Increasing it raises the modelled colour intensity for a positive result; it is not a calibrated measurement.' },
        { label: 'Heating:', text: 'Warm the mixture to trigger the displayed reducing-sugar reaction. Below the threshold, the model asks you to heat it.' }
      ],
      visuals: [
        { label: 'Test tube:', text: 'The liquid colour represents the reagent observation: blue, then green/yellow/orange/brick red as a positive response grows stronger.' },
        { label: 'Moving particles:', text: 'Particles represent the sample dispersed in the reagent; their motion is just an animation.' }
      ]
    },
    iodine: {
      title: 'Iodine test for starch',
      description: 'Iodine solution is used to check for starch. Starch gives a blue-black complex; samples without starch keep the iodine amber-brown.',
      controls: [
        { label: 'Carbohydrate sample:', text: 'Select starch for the positive blue-black result; glucose, fructose and sucrose are negative in this test.' },
        { label: 'Sample concentration:', text: 'Increasing it adds more visible sample particles. The colour remains a qualitative positive/negative result.' },
        { label: 'Heating:', text: 'Disabled in this experiment because heating is not required for the iodine test shown here.' }
      ],
      visuals: [
        { label: 'Test tube colour:', text: 'Blue-black indicates starch; amber-brown indicates no starch detected.' },
        { label: 'Moving particles:', text: 'These are sample particles, not individual iodine molecules.' }
      ]
    }
  }
};
