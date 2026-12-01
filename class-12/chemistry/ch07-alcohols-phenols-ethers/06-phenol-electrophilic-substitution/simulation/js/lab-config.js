(() => {
  const help = (title, description, controls, visuals) => ({ title, description, controls: controls.map(([label, text]) => ({ label, text })), visuals: visuals.map(([label, text]) => ({ label, text })) });
  const experiment = (title, items, calculate, guide, challenge, extra) => Object.assign({ title, items, calculate, guide, challenge }, extra || {});
  const substrates = [
    { value: 'phenol', label: 'Phenol · C₆H₅OH', name: 'Phenol', formula: 'C₆H₅OH' }
  ];
  const experiments = {
    bromination: experiment('Bromination of phenol', substrates, (item) => ({
      readout: [item.name, 'Bromine water · model', '2,4,6-Tribromophenol'],
      starting: item.formula, reaction: '+ Br₂ (aqueous)', product: '2,4,6-Tribromophenol', status: 'White precipitate model',
      equation: 'C₆H₅OH + 3Br₂ → 2,4,6-C₆H₂Br₃OH + 3HBr (overall).',
      detail: 'The –OH group activates the aromatic ring and directs electrophilic substitution mainly to ortho and para positions.'
    }), help('Explore bromination positions', 'See how the activating –OH group directs bromine substitution on the aromatic ring.', [['Phenol substrate', 'Select phenol or a methyl-substituted phenol.'], ['Reaction', 'Bromination is shown as a conceptual product pattern.']], [['Ring', 'The ring sketch highlights ortho/para positions.'], ['Product', 'Multiple substitution is represented for bromine water.']]),
      { question: 'Which positions are activated by –OH for electrophilic substitution?', options: ['Ortho and para', 'Only meta', 'Only the carbon attached to –OH'], correct: 0, explanation: 'The lone-pair donation from oxygen activates the ortho and para positions.' },
      { itemLabel: 'Aromatic substrate', conditions: [{ value: 'bromine', label: 'Bromine water · model' }], conditionLabel: 'Reagent', readoutLabels: ['Substrate', 'Reaction', 'Product'] }),
    nitration: experiment('Nitration of phenol', substrates, (item, condition) => {
      const product = condition.value === 'dilute' ? 'o- and p-Nitrophenol' : '2,4,6-Trinitrophenol (picric acid)';
      return { readout: [item.name, condition.label, product], starting: item.formula, reaction: 'Electrophilic aromatic substitution', product, status: condition.value === 'dilute' ? 'Mono-nitration pattern' : 'Multiple substitution pattern',
        equation: condition.value === 'dilute' ? 'Phenol + dilute HNO₃ → mixture of o- and p-nitrophenol (conceptual).' : 'Phenol + excess concentrated nitrating mixture → picric acid (conceptual).',
        detail: 'Phenol is strongly activating. The substitution pattern and extent depend on reaction conditions; this model contrasts mono- and multiple substitution.' };
    }, help('Compare nitration patterns', 'Contrast the ortho/para products from dilute nitration with extensive substitution under stronger conditions.', [['Substrate', 'Select phenol or p-cresol.'], ['Nitration condition', 'Switch between dilute and stronger nitrating conditions.']], [['Product', 'The selected condition changes the predicted substitution pattern.'], ['Ring position', 'The –OH group directs incoming electrophiles ortho and para.']]),
      { question: 'What is the major directing effect of the phenolic –OH group?', options: ['Activating and ortho/para directing', 'Deactivating and meta directing', 'No effect on the ring'], correct: 0, explanation: 'Oxygen donates electron density by resonance, activating the ring and directing substitution ortho/para.' },
      { itemLabel: 'Aromatic substrate', conditions: [{ value: 'dilute', label: 'Dilute HNO₃ · mono-nitration model' }, { value: 'strong', label: 'Stronger nitrating conditions · conceptual' }], conditionLabel: 'Nitration condition', readoutLabels: ['Substrate', 'Condition', 'Product pattern'] }),
    kolbe: experiment('Kolbe–Schmitt carboxylation', substrates, (item) => ({
      readout: [item.name + ' → phenoxide intermediate', 'CO₂ addition · model', 'Salicylic acid after work-up'],
      starting: 'Sodium phenoxide', reaction: 'Add CO₂, then protonate', product: '2-Hydroxybenzoic acid', status: 'Ortho carboxylation',
      equation: 'C₆H₅ONa + CO₂ → sodium salicylate → salicylic acid (overall pathway).',
      detail: 'The Kolbe–Schmitt reaction adds a carboxyl group to the activated aromatic ring; acid work-up gives salicylic acid.'
    }), help('Place a carboxyl group on the ring', 'Model the Kolbe–Schmitt reaction and identify the salicylic-acid product.', [['Starting material', 'The reaction proceeds from a phenoxide ion.'], ['Work-up', 'Acidification converts the carboxylate into the acid.']], [['Ring product', 'Highlights ortho carboxylation relative to oxygen.'], ['Product name', 'Salicylic acid is 2-hydroxybenzoic acid.']]),
      { question: 'What is the common name of 2-hydroxybenzoic acid?', options: ['Salicylic acid', 'Benzoic acid', 'Picric acid'], correct: 0, explanation: '2-Hydroxybenzoic acid is commonly called salicylic acid.' },
      { itemLabel: 'Starting phenol', conditions: [{ value: 'kolbe', label: 'Kolbe–Schmitt route · conceptual' }], conditionLabel: 'Route', readoutLabels: ['Precursor', 'Transformation', 'Product'] }),
    reimer: experiment('Reimer–Tiemann formylation', substrates, (item) => ({
      readout: [item.name, 'Formylation · conceptual model', 'Salicylaldehyde'],
      starting: item.formula, reaction: 'Introduce –CHO', product: '2-Hydroxybenzaldehyde', status: 'Ortho formylation',
      equation: 'Phenol + CHCl₃ / base → salicylaldehyde after work-up (overall pathway).',
      detail: 'The Reimer–Tiemann reaction introduces a formyl group, commonly at the ortho position to –OH.'
    }), help('Add a formyl group', 'Connect the Reimer–Tiemann reaction name with its characteristic ortho-formylated phenol product.', [['Substrate', 'Choose phenol or a substituted phenol.'], ['Reaction', 'The displayed reagents identify the named textbook transformation only.']], [['Ring', 'Shows the aromatic framework and the ortho relationship.'], ['Product', 'Salicylaldehyde is 2-hydroxybenzaldehyde.']]),
      { question: 'What group is introduced in the Reimer–Tiemann reaction?', options: ['Formyl · –CHO', 'Carboxyl · –COOH', 'Methyl · –CH₃'], correct: 0, explanation: 'The Reimer–Tiemann reaction introduces a formyl group onto the phenol ring.' },
      { itemLabel: 'Phenol substrate', conditions: [{ value: 'formylation', label: 'Reimer–Tiemann · conceptual' }], conditionLabel: 'Reaction', readoutLabels: ['Substrate', 'Transformation', 'Product'] })
  };
  window.OxygenLabConfig = { topicNo: 6, title: 'Reactions of phenols — electrophilic substitution', description: 'Explore how the phenolic –OH group activates the ring and directs substitution.', labTitle: 'Phenol reactions lab', glyph: 'Ph', initialExperiment: 'bromination', keys: ['Phenolic –OH', 'Ortho · para direction', 'Electrophilic substitution'], experiments };
  window.OxygenExperimentGuide = { note: 'Aromatic reaction schemes are conceptual; do not perform these reactions from this simulation.', experiments: Object.fromEntries(Object.entries(experiments).map(([key, value]) => [key, value.guide])) };
})();
