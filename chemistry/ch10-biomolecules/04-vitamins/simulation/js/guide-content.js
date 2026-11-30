window.BiomoleculeGuide = {
  note: 'These are qualitative classroom models, not nutritional advice or measured solubility/degradation data.',
  experiments: {
    solubility: {
      title: 'Vitamin solubility',
      description: 'Classify vitamins by solubility and observe how a simplified two-phase mixture represents their preferred phase. Vitamins B₁ and C are water-soluble; A, D, E and K are fat-soluble.',
      controls: [
        { label: 'Vitamin:', text: 'Selecting a vitamin changes its water-soluble or fat-soluble classification.' },
        { label: 'Water in the mixture:', text: 'Changes the relative amount of the water-rich phase; the selected vitamin is shown mainly in its preferred phase.' },
        { label: 'Heat / storage stress:', text: 'Disabled in this experiment; switch to storage and stability to use the stress control.' }
      ],
      visuals: [
        { label: 'Blue-green layer:', text: 'The water-rich phase.' },
        { label: 'Gold layer:', text: 'The oil-rich phase.' },
        { label: 'Red particles:', text: 'Schematic vitamin molecules; the phase preference illustrates the solubility class, not an exact partition coefficient.' }
      ]
    },
    stability: {
      title: 'Storage and stability',
      description: 'Compare a simplified vitamin-retention model as storage stress increases. The display is intended to show a trend, not a laboratory degradation rate.',
      controls: [
        { label: 'Vitamin:', text: 'Select a vitamin; the model applies a different illustrative retention factor.' },
        { label: 'Heat / storage stress:', text: 'Increasing stress lowers the modelled percentage retained.' },
        { label: 'Water in the mixture:', text: 'Disabled here because phase proportions are not part of this stability model.' }
      ],
      visuals: [
        { label: 'Vial:', text: 'Represents a stored sample.' },
        { label: 'Red particles:', text: 'Represent the modelled vitamin remaining; grey particles represent the portion not retained in the simplified calculation.' },
        { label: 'Retention percentage:', text: 'Reports the model output for this setting, not a real-world potency value.' }
      ]
    }
  }
};
