import js from '@eslint/js';
import globals from 'globals';
import hooks from 'eslint-plugin-react-hooks';

export default [
  { ignores: ['dist/**', 'data/**', 'public/**'] },
  js.configs.recommended,
  { files: ['shared/**/*.js'], languageOptions: { globals: { TextEncoder: 'readonly' } } },
  { files: ['app.js', 'backend/**/*.js', 'test/**/*.js', '*.config.js'], languageOptions: { globals: globals.node } },
  {
    files: ['frontend/**/*.{js,jsx}'],
    languageOptions: { globals: globals.browser, parserOptions: { ecmaFeatures: { jsx: true } } },
    plugins: { 'react-hooks': hooks },
    rules: { ...hooks.configs.recommended.rules, 'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z]' }] },
  },
];
