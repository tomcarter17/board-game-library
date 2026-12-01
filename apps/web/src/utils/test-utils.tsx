import { ChakraProvider } from "@chakra-ui/react";
import type { PropsWithChildren, ReactNode } from "react";
import { render as baseRender, type ComponentRenderOptions } from "vitest-browser-react";

import { system } from "../theme";

function Providers({ children }: PropsWithChildren) {
  return <ChakraProvider value={system}>{children}</ChakraProvider>;
}

/** Renders a component wrapped in the providers the app relies on (currently Chakra UI). */
export function render(ui: ReactNode, options?: ComponentRenderOptions) {
  return baseRender(ui, { wrapper: Providers, ...options });
}
