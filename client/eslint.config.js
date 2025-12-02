import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';
import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended';
import pluginImport from 'eslint-plugin-import';
import { defineConfig } from 'eslint/config';

export default defineConfig([
  {
    ignores: ['dist/', 'node_modules/', 'eslint.config.js'],
  },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      ...tseslint.configs.recommended,
      reactHooks.configs['recommended-latest'],
      reactRefresh.configs.vite,
      eslintPluginPrettierRecommended,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: {
      import: pluginImport,
    },
    rules: {
      curly: ['error', 'all'],
      'import/exports-last': 'error',
      'import/newline-after-import': ['error', { count: 1 }],
      'no-console': 'warn',
      'no-multiple-empty-lines': ['error', { max: 2, maxBOF: 1, maxEOF: 1 }],
      'no-unused-vars': 'off',
      'padding-line-between-statements': [
        'error',
        {
          blankLine: 'always',
          next: ['if', 'for', 'while', 'do', 'switch', 'try'],
          prev: ['*'],
        },
        {
          blankLine: 'always',
          next: ['*'],
          prev: ['if', 'for', 'while', 'do', 'switch', 'try', 'break', 'continue'],
        },
        { blankLine: 'always', next: ['function', 'class'], prev: '*' },
        { blankLine: 'always', next: '*', prev: ['function', 'class'] },
        { blankLine: 'always', next: 'return', prev: '*' },
      ],
      'prettier/prettier': ['error', { endOfLine: 'lf', singleQuote: true }],
      'sort-imports': ['error', { ignoreCase: true, ignoreDeclarationSort: true }],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-unsafe-argument': 'error',
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          varsIgnorePattern: '^_',
          argsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
        },
      ],
    },
  },
  {
    files: ['**/*.spec.ts', '**/*.test.ts', '**/*.spec.tsx', '**/*.test.tsx'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
    },
  },
]);
