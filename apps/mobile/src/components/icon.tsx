import { SymbolView } from "expo-symbols";
import { withUniwind } from "uniwind";

// An SF Symbol on iOS and a Material Symbol on Android. colorClassName takes one of the theme's
// colours, as accent-*
export const Icon = withUniwind(SymbolView, {
  tintColor: { fromClassName: "colorClassName", styleProperty: "accentColor" },
});
