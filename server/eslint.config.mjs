// @ts-check
import eslint from '@eslint/js';
import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended';
import pluginImport from 'eslint-plugin-import';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
	{
		ignores: ['dist/', 'node_modules/', 'eslint.config.mjs'],
	},
	eslint.configs.recommended,
	...tseslint.configs.recommendedTypeChecked,
	eslintPluginPrettierRecommended,
	{
		languageOptions: {
			sourceType: 'commonjs',
			globals: {
				...globals.node,
				...globals.jest,
			},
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
			'prettier/prettier': ['error', { endOfLine: 'lf' }],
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
		files: ['**/*.spec.ts', '**/*.test.ts'],
		rules: {
			'@typescript-eslint/no-explicit-any': 'off',
		},
	}
);
