/* global module */
/** @type {import('jest').Config} */
const config = {
  testEnvironment: 'node',
  transform: {
    '^.+\\.(js|jsx|ts|tsx|mjs)$': [
      'babel-jest',
      {
        presets: [
          ['@babel/preset-env', { targets: { node: 'current' }, modules: 'commonjs' }],
          ['@babel/preset-react', { runtime: 'automatic' }],
        ],
      },
    ],
  },
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  testMatch: ['**/generate-error.test.js'],
  // Transform ESM packages to CJS for Jest
  transformIgnorePatterns: [
    'node_modules/(?!(@tailwindcss|recharts|jose|d3-|victory-|internmap|robust-predicates)/)',
  ],
  extensionsToTreatAsEsm: [],
};

module.exports = config;
