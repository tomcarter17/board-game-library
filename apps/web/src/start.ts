import { createCsrfMiddleware, createStart } from "@tanstack/react-start";

import { contentSecurityPolicy } from "./security/content-security-policy";

export const startInstance = createStart(() => ({
  requestMiddleware: [
    contentSecurityPolicy,
    // Only accept server function calls from this site. TanStack Start does this by default, but not
    // once this file exists, so don't remove it. The API checks the origin of /api requests itself
    createCsrfMiddleware({ filter: ({ handlerType }) => handlerType === "serverFn" }),
  ],
}));
