const tseslint = require('typescript-eslint');
const unusedImports = require('eslint-plugin-unused-imports');

module.exports = tseslint.config(
  {
    // eslint.config.js is excluded because typescript-eslint's base/recommended configs have
    // no `files` restriction and would otherwise lint this CommonJS config file itself
    // (flagging its own require() calls) — a known flat-config self-linting gotcha.
    ignores: ['node_modules/**', 'backend/**', 'dist/**', '.expo/**', 'docs/**', 'scripts/**', 'eslint.config.js'],
  },
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    plugins: { 'unused-imports': unusedImports },
    rules: {
      // Design-system gate: no raw numeric fontSize/borderRadius — use theme tokens.
      'no-restricted-syntax': ['warn', {
        selector: "Property[key.name=/^(fontSize|borderRadius)$/] > Literal[raw=/^[0-9.]/]",
        message: 'Use theme tokens (typography.* / radii.*) from src/theme/useTheme instead of a raw fontSize/borderRadius value.',
      }],
      'unused-imports/no-unused-imports': 'warn',
      // keep the gate readable; do not fail CI on the huge legacy surface
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-unused-vars': 'off',
      // pre-existing guarded runtime require() (try/catch feature-detection); not in scope for this task
      '@typescript-eslint/no-require-imports': 'off',
    },
  },
  {
    // Primitives gate: the design-system building blocks in src/components/ui/** must stay
    // permanently free of raw fontSize/borderRadius literals — escalate the shared rule to
    // 'error' here so a regression fails lint, while the rest of the app keeps the 'warn' above.
    files: ['src/components/ui/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-syntax': ['error', {
        selector: "Property[key.name=/^(fontSize|borderRadius)$/] > Literal[raw=/^[0-9.]/]",
        message: 'Use theme tokens (typography.* / radii.*) from src/theme/useTheme instead of a raw fontSize/borderRadius value.',
      }],
    },
  },
);
