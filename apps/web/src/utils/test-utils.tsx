import { ChakraProvider } from "@chakra-ui/react";
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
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

/** Like render, inside a router, for components that render links. Every path renders the UI. */
export function renderWithRouter(ui: ReactNode, options?: ComponentRenderOptions) {
  const router = createRouter({
    routeTree: createRootRoute({ component: () => ui }),
    history: createMemoryHistory({ initialEntries: ["/"] }),
  });

  return render(<RouterProvider router={router} />, options);
}
