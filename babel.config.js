module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      // Reanimated 4 split the worklet plugin out into react-native-worklets.
      // It must be the LAST plugin in this list.
      'react-native-worklets/plugin',
    ],
  };
};
