/**
 * Saf store/servis testleri için Jest yapılandırması.
 * Metro'yu etkilememek için babel ayarı yalnızca burada tanımlanır.
 */
const babelPresetExpo = require.resolve('babel-preset-expo', {
  paths: [require.resolve('expo/package.json')],
});

/** @type {import('jest').Config} */
module.exports = {
  testEnvironment: 'node',
  roots: ['<rootDir>/__tests__'],
  transform: {
    '^.+\\.[jt]sx?$': ['babel-jest', { presets: [babelPresetExpo], babelrc: false, configFile: false }],
  },
};
