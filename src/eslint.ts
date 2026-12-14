import fs from 'node:fs';
import path from 'node:path';
import pluginReact from '@eslint-react/eslint-plugin';
import { includeIgnoreFile } from '@eslint/compat';
import pluginJs from '@eslint/js';
import confusingBrowserGlobals from 'confusing-browser-globals';
import pluginJSDoc from 'eslint-plugin-jsdoc';
import { type Config, defineConfig } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

// @todo сделать namespace с отдельными config'ами чтобы можно было точечно подключать?
// @todo сделать функцию с настройками вроде preset({ gitignore: false, react: false })?

const gitignorePath = path.resolve(process.cwd(), '.gitignore');

const configs: Array<Config | Config[] | null> = [
  // Global ignores
  fs.existsSync(gitignorePath)
    ? includeIgnoreFile(gitignorePath, 'Imported .gitignore patterns')
    : null,

  // Basics
  {
    files: ['**/*.{js,mjs,cjs,jsx,ts,mts,cts,tsx}'],
  },
  {
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
  },
  pluginJs.configs.recommended,
  tseslint.configs.recommended,
  {
    rules: {
      'object-shorthand': 'error',
      'no-console': 'error',
      eqeqeq: 'error',
      'no-param-reassign': 'error',
      'no-restricted-globals': ['error', { globals: confusingBrowserGlobals }],
      '@typescript-eslint/no-explicit-any': 'error',
      'no-shadow': 'off',
      '@typescript-eslint/no-shadow': 'error',
      '@typescript-eslint/no-empty-object-type': [
        'error',
        {
          allowInterfaces: 'always',
        },
      ],
    },
  },

  // CommonJS
  {
    files: ['**/*.{cjs,cts}'],
    rules: {
      '@typescript-eslint/no-require-imports': 'off',
    },
  },

  // React
  pluginReact.configs['recommended-typescript'],
  {
    rules: {
      '@eslint-react/dom-no-dangerously-set-innerhtml': 'off',
      '@eslint-react/web-api-no-leaked-timeout': 'off',
    },
  },

  // React hooks
  {
    rules: {
      '@eslint-react/rules-of-hooks': 'error',
      '@eslint-react/exhaustive-deps': [
        'warn',
        {
          additionalHooks: '(useIsomorphicLayoutEffect)',
        },
      ],
      '@eslint-react/no-use-context': 'off',

      // next rules are disabled because it downgrades DX of creating components
      '@eslint-react/immutability': 'off',
      '@eslint-react/refs': 'off',
      '@eslint-react/set-state-in-effect': 'off',
      '@eslint-react/use-memo': 'off',
    },
  },

  // JSDoc
  pluginJSDoc.configs['flat/recommended'],
  {
    rules: {
      'jsdoc/require-description-complete-sentence': 'warn',
      'jsdoc/require-param': [
        'warn',
        {
          checkDestructured: false,
        },
      ],
      'jsdoc/check-param-names': [
        'warn',
        {
          checkDestructured: false,
        },
      ],
      'jsdoc/require-jsdoc': 'error',
      'jsdoc/tag-lines': 'off',

      // no types required in JSDoc because TS types is preferred
      'jsdoc/require-param-type': 'off',
      'jsdoc/require-property-type': 'off',
      'jsdoc/require-returns-type': 'off',
      'jsdoc/require-yields-type': 'off',
      'jsdoc/require-throws-type': 'off',
    },
  },
  {
    // no require JSDoc in tests
    files: ['**/*.{test,spec}.{js,mjs,cjs,ts,jsx,tsx}'],
    rules: {
      'jsdoc/require-jsdoc': 'off',
    },
  },
];

const preset: Config[] = defineConfig(configs.filter(item => item !== null));

export default preset;
