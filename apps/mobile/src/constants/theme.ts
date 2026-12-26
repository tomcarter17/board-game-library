// The Expo template's colours, for the placeholder screens only. Everything else uses the shared theme
// (packages/ui/src/theme.css)
export const Colors = {
  light: {
    text: "#000000",
    textSecondary: "#60646C",
    background: "#ffffff",
    backgroundElement: "#F0F0F3",
  },
  dark: {
    text: "#ffffff",
    textSecondary: "#B0B4BA",
    background: "#000000",
    backgroundElement: "#212225",
  },
} as const;

// Colours defined for both themes
export type ThemeColor = Extract<keyof typeof Colors.light, keyof typeof Colors.dark>;

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;
