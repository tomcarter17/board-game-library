// Placeholder colours until the design tokens issue lands. `tint` is the brand green from
// apps/web/src/theme.ts (brand.600 in light mode, brand.300 in dark mode)
export const Colors = {
  light: {
    text: "#000000",
    textSecondary: "#60646C",
    background: "#ffffff",
    backgroundElement: "#F0F0F3",
    tint: "#1f7d61",
  },
  dark: {
    text: "#ffffff",
    textSecondary: "#B0B4BA",
    background: "#000000",
    backgroundElement: "#212225",
    tint: "#82d2b3",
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
