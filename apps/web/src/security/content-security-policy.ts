import { createIsomorphicFn, createMiddleware } from "@tanstack/react-start";
import { getRequest, setResponseHeader } from "@tanstack/react-start/server";

// Limits what a page can load and run, so a script injection bug does less damage. Inline scripts
// only run with the request's nonce, which TanStack Start and React add to the ones they write
export function getContentSecurityPolicy(nonce: string, { isDev = false } = {}): string {
  const directives = {
    "default-src": ["'self'"],
    "script-src": ["'self'", `'nonce-${nonce}'`],
    // Google serves the Inter font, until the app hosts it itself (BGL-30).
    // Emotion (Chakra UI) and react-native-web add <style> elements and style attributes as the app
    // runs. A nonce here would make browsers ignore 'unsafe-inline'
    "style-src": ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
    "font-src": ["'self'", "https://fonts.gstatic.com"],
    "img-src": ["'self'", "data:"],
    // The dev server's hot reloading and devtools use other local ports
    "connect-src": ["'self'", ...(isDev ? ["ws:", "http://localhost:*"] : [])],
    // Vite's client starts a worker from a blob to notice the dev server restarting
    "worker-src": ["'self'", ...(isDev ? ["blob:"] : [])],
    "object-src": ["'none'"],
    "base-uri": ["'none'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
  };

  return Object.entries(directives)
    .map(([name, sources]) => `${name} ${sources.join(" ")}`)
    .join("; ");
}

const nonces = new WeakMap<Request, string>();

// Sends the policy with every response the app's server makes, with a new nonce each time
export const contentSecurityPolicy = createMiddleware().server(({ next }) => {
  const nonce = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))));
  nonces.set(getRequest(), nonce);
  setResponseHeader(
    "Content-Security-Policy",
    getContentSecurityPolicy(nonce, { isDev: import.meta.env.DEV }),
  );

  return next();
});

// The current request's nonce, for the router to add to the scripts it renders. In the browser, the
// router reads it from the page itself
export const getCspNonce = createIsomorphicFn()
  .server((): string | undefined => nonces.get(getRequest()))
  .client((): string | undefined => undefined);
