import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  Router,
  RouterProvider,
} from "@tanstack/react-router";
import type { DecoratorFunction } from "storybook/internal/csf";

export const withRouter: DecoratorFunction = (Story, context) => {
  const rootRoute = createRootRoute();
  const indexRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/",
  });
  const memoryHistory = createMemoryHistory({ initialEntries: ["/"] });
  const routeTree = rootRoute.addChildren([indexRoute]);
  const router = new Router({ routeTree, history: memoryHistory });

  return <RouterProvider router={router} defaultComponent={() => <Story {...context} />} />;
};

export const withQueryClient: DecoratorFunction = (Story, context) => {
  const queryClient = new QueryClient();

  return (
    <QueryClientProvider client={queryClient}>
      <Story {...context} />
    </QueryClientProvider>
  );
};
