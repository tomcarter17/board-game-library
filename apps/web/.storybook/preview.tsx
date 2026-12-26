/// <reference types="vite/client" />
import { ChakraProvider } from "@chakra-ui/react";
import type { Preview } from "@storybook/react-vite";

import { system } from "../src/theme";

import "../src/styles.css";

const preview: Preview = {
  decorators: [
    (Story) => (
      <ChakraProvider value={system}>
        <Story />
      </ChakraProvider>
    ),
  ],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
};

export default preview;
