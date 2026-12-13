// Storybook stand-in for @tanstack/react-start and @tanstack/react-start/server.
// The real package needs the TanStack Start Vite plugin, which Storybook can't use
// (see main.ts). Stories run in the browser only, so isomorphic functions resolve to
// their client implementation and anything server-side throws if it's ever called.

function serverOnly(name: string) {
  return () => {
    throw new Error(`${name} is server-only and isn't available in Storybook`);
  };
}

export function createIsomorphicFn() {
  const builder = {
    server: () => builder,
    client: <T>(fn: T) => fn,
  };
  return builder;
}

export function createServerOnlyFn(_fn: unknown) {
  return serverOnly("createServerOnlyFn");
}

export function createServerFn(_options?: unknown) {
  const builder = {
    inputValidator: () => builder,
    middleware: () => builder,
    handler: (_fn: unknown) => serverOnly("createServerFn"),
  };
  return builder;
}

// Everything src/ imports from @tanstack/react-start/server
export const appendResponseHeader = serverOnly("appendResponseHeader");
export const getRequest = serverOnly("getRequest");
export const getRequestIP = serverOnly("getRequestIP");
