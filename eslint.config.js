import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  // The classroom script fragments share a global scope. site.py checks the assembled scripts.
  globalIgnores(['dist', 'worker/.wrangler/**', 'public/langdu/**', 'public/xiaojingyingyu/**',
    'scripts/math-coach/**/*.js', 'scripts/subject-review/**/*.js', 'public/grade4-review/revision/lesson.js']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs['recommended-latest'],
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: {
        ...globals.browser,
        gsap: 'readonly',
        module: 'readonly',
      },
      parserOptions: {
        ecmaVersion: 'latest',
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    rules: {
      'no-unused-vars': ['warn', { varsIgnorePattern: '^[A-Z_]' }],
    },
  },
  {
    files: ['vite.config.js', 'generate-article.js'],
    languageOptions: {
      globals: globals.node,
    },
  },
])
