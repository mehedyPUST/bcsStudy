import firebaseRulesPlugin from '@firebase/eslint-plugin-security-rules';

export default [
  {
    ignores: ['dist/**/*', 'node_modules/**/*', '.next/**/*', '.next-dev/**/*', 'out/**/*'],
  },
  firebaseRulesPlugin.configs['flat/recommended'],
];
