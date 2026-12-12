import { dirname } from "path";
import { fileURLToPath } from "url";

import type { StorybookConfig } from "@storybook/react-vite";
import type { PluginOption } from "vite";

/**
 * This function is used to resolve the absolute path of a package.
 * It is needed in projects that use Yarn PnP or are set up within a monorepo.
 */
function getAbsolutePath(value: string) {
  return dirname(fileURLToPath(import.meta.resolve(`${value}/package.json`)));
}

// Plugins from the app's vite.config.ts that Storybook must not use: TanStack Start (and its
// router and devtools plugins) and Nitro turn the build into a multi-environment SSR app build,
// which breaks `storybook build`. Stories only need the React plugin.
const APP_ONLY_PLUGIN_PREFIXES = ["@tanstack/devtools", "tanstack", "nitro"];

const tanstackStartMock = fileURLToPath(new URL("./mocks/tanstack-start.ts", import.meta.url));

async function flattenPlugins(plugins: PluginOption[]): Promise<PluginOption[]> {
  const flat: PluginOption[] = [];
  for (const option of plugins) {
    // Plugin options can be promises and nested arrays
    const plugin = await option;
    flat.push(...(Array.isArray(plugin) ? await flattenPlugins(plugin) : [plugin]));
  }
  return flat;
}

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"],
  addons: [],
  framework: getAbsolutePath("@storybook/react-vite"),
  viteFinal: async (config) => {
    const plugins = await flattenPlugins(config.plugins ?? []);

    return {
      ...config,
      plugins: plugins.filter(
        (plugin) =>
          !(
            plugin &&
            "name" in plugin &&
            APP_ONLY_PLUGIN_PREFIXES.some((prefix) => plugin.name.startsWith(prefix))
          ),
      ),
      resolve: {
        ...config.resolve,
        // Without the Start plugin, @tanstack/react-start can't be bundled; swap in a stub
        alias: [
          { find: /^@tanstack\/react-start(\/server)?$/, replacement: tanstackStartMock },
          ...(Array.isArray(config.resolve?.alias)
            ? config.resolve.alias
            : Object.entries(config.resolve?.alias ?? {}).map(([find, replacement]) => ({
                find,
                replacement,
              }))),
        ],
      },
    };
  },
};
export default config;
