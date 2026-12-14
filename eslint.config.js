// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const pluginQuery = require('@tanstack/eslint-plugin-query');

module.exports = defineConfig([
  expoConfig,
  pluginQuery.configs['flat/recommended'],
  {
    // @typescript-eslint is registered by expoConfig only for TS files
    files: ['**/*.ts', '**/*.tsx'],
    rules: {
      '@typescript-eslint/ban-ts-comment': ['warn', { 'ts-expect-error': true }],
    },
  },
  {
    // Flat config doesn't read .gitignore, so generated folders are listed here
    ignores: ['dist/**', 'android/**', 'ios/**', '.expo/**', 'coverage/**'],
  },
]);
