const { getDefaultConfig } = require("expo/metro-config");
const { withUniwindConfig } = require("uniwind/metro");

// withUniwindConfig must be the outermost wrapper
module.exports = withUniwindConfig(getDefaultConfig(__dirname), {
  cssEntryFile: "./src/styles.css",
  dtsFile: "./src/types/uniwind-types.d.ts",
});
