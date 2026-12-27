import tailwindcss from "@tailwindcss/vite";
import { uniwind } from "uniwind/vite";
import { type PluginOption, transformWithOxc } from "vite";

// Vite's own list, which setting resolve.extensions replaces
const DEFAULT_EXTENSIONS = [".mjs", ".js", ".mts", ".ts", ".jsx", ".tsx", ".json"];

const RN_PRIMITIVES = /node_modules\/@rn-primitives\/.*\.m?js$/;

// @rn-primitives packages are published with JSX in their .mjs files, which Vite doesn't expect
const compileRnPrimitives: PluginOption = {
  name: "compile-rn-primitives",
  enforce: "pre",
  config: () => ({
    optimizeDeps: { rolldownOptions: { moduleTypes: { ".mjs": "jsx" } } },
  }),
  transform: {
    filter: { id: RN_PRIMITIVES },
    handler: (code, id) =>
      transformWithOxc(code, id, { lang: "jsx", jsx: { runtime: "automatic" } }),
  },
};

// Uniwind reads __DEV__, which React Native's bundler defines and Vite doesn't. Dependencies are
// bundled separately in development, so they need it too
const defineDev: PluginOption = {
  name: "define-dev",
  config: (_, { mode }) => {
    const define = { __DEV__: JSON.stringify(mode !== "production") };
    return { define, optimizeDeps: { rolldownOptions: { transform: { define } } } };
  },
};

// Picks a component's web version (dialog.web.tsx) over the one for iOS and Android, as Metro does
const resolveWebFiles: PluginOption = {
  name: "resolve-web-files",
  config: () => ({
    resolve: { extensions: [".web.tsx", ...DEFAULT_EXTENSIONS] },
  }),
};

/**
 * Everything Vite needs to render @board-game-library/ui, for the app, its tests and Storybook.
 *
 * Doesn't use vite-plugin-rnw, which Uniwind's docs suggest: it replaces `global` with `window`
 * everywhere, which doesn't exist on the server.
 */
export const sharedUi = (): PluginOption[] => [
  compileRnPrimitives,
  defineDev,
  resolveWebFiles,
  tailwindcss(),
  uniwind({ cssEntryFile: "./src/styles.css", dtsFile: "./src/uniwind-types.d.ts" }),
];
