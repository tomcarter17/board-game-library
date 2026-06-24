/// <reference types="vite/client" />
import { ChakraProvider, Flex } from "@chakra-ui/react";
import { TanStackDevtools } from "@tanstack/react-devtools";
import { formDevtoolsPlugin } from "@tanstack/react-form-devtools";
import type { QueryClient } from "@tanstack/react-query";
import { createRootRouteWithContext, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import "@fontsource-variable/inter";

import "../global.css";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import Sidebar from "components/sidebar";

import { system } from "../theme";

interface RouterContext {
  queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootDocument,
});

function RootDocument() {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <ChakraProvider value={system}>
          <Flex minHeight="100dvh">
            <Sidebar />
            <Outlet />
          </Flex>

          <TanStackDevtools
            plugins={[
              {
                name: "TanStack Router",
                render: <TanStackRouterDevtoolsPanel />,
                defaultOpen: false,
              },
              formDevtoolsPlugin(),
            ]}
          />
          <Scripts />
        </ChakraProvider>
      </body>
    </html>
  );
}
