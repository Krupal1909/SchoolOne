const globals = require('globals');
const pluginJs = require('@eslint/js');

module.exports = [
    { files: ['**/*.js'], languageOptions: { sourceType: 'commonjs' } },
    { languageOptions: { globals: { ...globals.browser, ...globals.node }, ecmaVersion: 'latest' } },
    pluginJs.configs.recommended,
    {
        rules: {
            'no-unused-vars': ['error', { vars: 'all', args: 'none', ignoreRestSiblings: false, caughtErrors: 'none' }],
            indent: 'off',
            'no-console': 'error',
            'no-async-promise-executor': 'error',
        },
    },
    {
        ignores: ['models/*', 'db_up_scripts/*'],
    },
];
