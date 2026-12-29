import type { FragmentsConfig } from '@usefragments/core';

const config: FragmentsConfig = {
  // Repo-root-relative app/source path used by Cloud and doctor.
  app: {
    path: '.',
    // Governance scan scope — what `fragments check` reads. Kept app-wide
    // so CI matches the editor write-hook. (`components` below is the
    // narrower auto-doc primitives glob — do not conflate the two.)
    include: [
      '**/*.{tsx,jsx}',
      '**/*.{scss,css}',
    ],
  },

  // Glob patterns for finding fragment/story files
  include: [
    'src/components/ui/**/*.contract.json'
  ],

  // Glob patterns to exclude
  exclude: ['**/node_modules/**'],

  // Glob patterns for finding component files (for auto-documentation)
  components: [
    'src/components/ui/**/*.tsx'
  ],


  // Framework (react, vue, svelte)
  framework: 'react',

  // Pinned guardrails preset. Upgrade explicitly via fragments init --preset.
  govern: {
    presets: ['tailwind@2'],
    // Canonical component source — detected by fragments init. Raw HTML
    // equivalents (e.g. <button>) are flagged with a canonical suggestion.
    canonicalSources: [
      {
        kind: 'npm',
        specifier: '@usefragments/ui',
        // Starter include list — extend it with your package's component names.
        include: [
          'Alert',
          'Button',
          'Checkbox',
          'Dialog',
          'IconButton',
          'Input',
          'Link',
          'Menu',
          'NumberInput',
          'PasswordInput',
          'Progress',
          'Radio',
          'Select',
          'Slider',
          'Switch',
          'Table',
          'Tabs',
          'Textarea',
        ],
      },
    ],
  },

  // Design token files (CSS custom properties, SCSS vars, DTCG)
  tokens: {
    sources: [
      { path: 'src/index.css', format: 'css' }
    ],
    // Design-system packages whose shipped fragments.json token
    // vocabulary seeds the known-token set (so their --fui-* vars are
    // not flagged as off-contract drift).
    packages: ['@usefragments/ui'],
  },
};

export default config;
