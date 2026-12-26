import { createSystem, defaultConfig, defineConfig } from "@chakra-ui/react";

const fontStack =
  "'Inter Variable', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif";

const config = defineConfig({
  globalCss: {
    "html, body": {
      bg: "bg.subtle",
      color: "fg",
      fontFeatureSettings: "'cv11', 'ss01'",
    },
  },
  theme: {
    tokens: {
      fonts: {
        heading: { value: fontStack },
        body: { value: fontStack },
      },
      colors: {
        // A tabletop "felt" green used as the brand palette.
        brand: {
          50: { value: "#effaf5" },
          100: { value: "#d8f3e6" },
          200: { value: "#b4e6d0" },
          300: { value: "#82d2b3" },
          400: { value: "#4fb792" },
          500: { value: "#2d9b78" },
          600: { value: "#1f7d61" },
          700: { value: "#1a6450" },
          800: { value: "#175042" },
          900: { value: "#144237" },
          950: { value: "#0a251f" },
        },
      },
    },
    semanticTokens: {
      colors: {
        brand: {
          solid: { value: "{colors.brand.600}" },
          contrast: { value: "white" },
          fg: { value: { _light: "{colors.brand.700}", _dark: "{colors.brand.300}" } },
          muted: { value: { _light: "{colors.brand.100}", _dark: "{colors.brand.900}" } },
          subtle: { value: { _light: "{colors.brand.50}", _dark: "{colors.brand.950}" } },
          emphasized: { value: { _light: "{colors.brand.200}", _dark: "{colors.brand.800}" } },
          focusRing: { value: "{colors.brand.500}" },
        },
      },
    },
  },
});

export const system = createSystem(defaultConfig, config);
