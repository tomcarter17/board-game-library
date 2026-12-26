/// <reference types="vite/client" />
import { ChakraProvider } from "@chakra-ui/react";
import interFont from "@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url";
import { TanStackDevtools } from "@tanstack/react-devtools";
import { formDevtoolsPlugin } from "@tanstack/react-form-devtools";
import type { QueryClient } from "@tanstack/react-query";
import { createRootRouteWithContext, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";

import { NativeStyles, ThemeScript } from "../components/native-styles";
import { system } from "../theme";

import appCss from "../styles.css?url";

interface RouterContext {
  queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<RouterContext>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Board Game Library" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      // Every weight is in this one file. Loading it early means text rarely shows in another font first
      { rel: "preload", href: interFont, as: "font", type: "font/woff2", crossOrigin: "anonymous" },
    ],
  }),
  component: RootDocument,
});

function RootDocument() {
  return (
    // The theme class is added in the browser, so it's never in the server's HTML
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeScript />
        <HeadContent />
        <NativeStyles />
      </head>
      <body>
        <ChakraProvider value={system}>
          {/* Pages that need a signed-in user render inside the _authed layout, with the sidebar */}
          <Outlet />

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
