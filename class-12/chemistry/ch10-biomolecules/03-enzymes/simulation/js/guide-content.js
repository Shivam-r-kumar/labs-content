window.BiomoleculeGuide = {
  note: 'The activity display is relative and illustrative. Real enzyme optima depend on the specific enzyme and conditions.',
  experiments: {
    specificity: {
      title: 'Enzyme-substrate specificity',
      description: 'Compare whether a substrate matches an enzyme active site. The model pairs amylase with starch, lactase with lactose, and catalase with hydrogen peroxide.',
      controls: [
        { label: 'Enzyme:', text: 'Choose amylase, lactase or catalase to set the active-site shape and its matching substrate.' },
        { label: 'Substrate:', text: 'A matching substrate forms a modelled enzyme-substrate complex; a mismatch does not fit and gives no product.' },
        { label: 'Temperature and pH:', text: 'Disabled here; change to the conditions experiment to explore their effect on activity.' }
      ],
      visuals: [
        { label: 'Large blue shape:', text: 'The enzyme, including its active site.' },
        { label: 'Small red shape:', text: 'The selected substrate; a rounded fit represents a match, while a pointed shape represents a mismatch.' },
        { label: 'Gold particles:', text: 'Schematic products appear when the model predicts enzyme activity.' }
      ]
    },
    conditions: {
      title: 'Temperature and pH',
      description: 'Explore how conditions affect relative enzyme activity. Activity is highest near the modelled optimum and falls as temperature or pH moves away from it.',
      controls: [
        { label: 'Enzyme and substrate:', text: 'Select a matching pair first; a mismatch gives zero activity in this model.' },
        { label: 'Temperature:', text: 'Moving toward the selected enzyme’s modelled optimum increases the activity; moving away lowers it.' },
        { label: 'pH:', text: 'Activity peaks near the selected enzyme’s modelled pH optimum and falls at more acidic or alkaline values.' }
      ],
      visuals: [
        { label: 'Active-site shapes:', text: 'Show whether the selected substrate can bind to the enzyme.' },
        { label: 'Activity bar:', text: 'Shows relative activity from 0 to 100%; it is not a measured reaction rate.' },
        { label: 'Gold particles:', text: 'Represent products formed in proportion to the displayed relative activity.' }
      ]
    }
  }
};
