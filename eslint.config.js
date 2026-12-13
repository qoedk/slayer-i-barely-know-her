import ts from 'typescript-eslint'
export default [
  ...ts.configs.recommended,
  {
    files: ['src/sim/**/*.ts'],
    rules: {
      'no-restricted-properties': [
        'error',
        ...['sin', 'cos', 'atan2', 'random'].map((property) => ({ object: 'Math', property })),
      ],
      'no-restricted-globals': ['error', 'window', 'document', 'performance', 'Date'],
      'no-restricted-imports': [
        'error',
        { patterns: ['three', 'three/*', '**/render/*', 'preact', '@preact/*'] },
      ],
    },
  },
]
