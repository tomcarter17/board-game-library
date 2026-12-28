import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import type { ReactNode } from "react";
import { type ComponentRenderOptions, render } from "vitest-browser-react";

export { render };

/** Renders inside a router, for components that render links. Every path renders the UI. */
export function renderWithRouter(ui: ReactNode, options?: ComponentRenderOptions) {
  const router = createRouter({
    routeTree: createRootRoute({ component: () => ui }),
    history: createMemoryHistory({ initialEntries: ["/"] }),
  });

  return render(<RouterProvider router={router} />, options);
}
