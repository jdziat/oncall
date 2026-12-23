const { grafanaESModules, nodeModulesToTransform } = require('./.config/jest/utils');

// ESM-only dependencies of @grafana/* (v13) that Jest must transform. Not covered by the scaffolded `grafanaESModules`.
const additionalESModules = [
  '@formatjs/bigdecimal',
  '@formatjs/fast-memoize',
  '@formatjs/intl-durationformat',
  '@formatjs/intl-localematcher',
  '@grafana/react-data-grid',
  '@react-hookz/web',
  '@ver0/deep-equal',
  '@wojtekmaj/date-utils',
  '@zarrita/storage',
  'd3-array',
  'd3-axis',
  'd3-brush',
  'd3-chord',
  'd3-contour',
  'd3-delaunay',
  'd3-dispatch',
  'd3-drag',
  'd3-dsv',
  'd3-ease',
  'd3-fetch',
  'd3-format',
  'd3-geo',
  'd3-hierarchy',
  'd3-path',
  'd3-polygon',
  'd3-quadtree',
  'd3-random',
  'd3-scale',
  'd3-selection',
  'd3-shape',
  'd3-time',
  'd3-time-format',
  'd3-timer',
  'd3-transition',
  'd3-zoom',
  'delaunator',
  'earcut',
  'get-user-locale',
  'internmap',
  'marked',
  'memoize',
  'mimic-function',
  'numcodecs',
  'pbf',
  'quick-lru',
  'quickselect',
  'rbush',
  'react-calendar',
  'robust-predicates',
  'unzipit',
  'zarrita',
];

module.exports = {
  ...require('./.config/jest.config'),
  transformIgnorePatterns: [nodeModulesToTransform([...grafanaESModules, ...additionalESModules])],
  testEnvironment: 'jsdom',

  moduleDirectories: ['node_modules', 'src'],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'd.ts', 'cjs'],

  moduleNameMapper: {
    'grafana/app/(.*)': '<rootDir>/src/jest/grafanaMock.ts',
    'openapi-fetch': '<rootDir>/src/jest/openapiFetchMock.ts',
    'jest/matchMedia': '<rootDir>/src/jest/matchMedia.ts',
    '^jest$': '<rootDir>/src/jest',
    '^.+\\.(css|scss)$': '<rootDir>/src/jest/styleMock.ts',
    '^lodash-es$': 'lodash',
    '^.+\\.svg$': '<rootDir>/src/jest/svgTransform.ts',
    '^.+\\.png$': '<rootDir>/src/jest/grafanaMock.ts',
  },

  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],

  reporters: process.env.HTML_REPORT_ENABLED
    ? [
        'default',
        [
          'jest-html-reporters',
          {
            openReport: process.env.NODE_ENV !== 'production',
          },
        ],
      ]
    : ['default'],

  testTimeout: 10000,
  testPathIgnorePatterns: ['/node_modules/', '/e2e-tests/'],
  transform: {
    '^.+\\.(t|j)sx?$': [
      '@swc/jest',
      {
        sourceMaps: 'inline',
        jsc: {
          parser: {
            syntax: 'typescript',
            tsx: true,
            decorators: true,
            dynamicImport: true,
          },
        },
      },
    ],
  },
};
