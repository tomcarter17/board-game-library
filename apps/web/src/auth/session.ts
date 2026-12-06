import { createServerFn } from "@tanstack/react-start";

import { getSessionUser } from "./server";

// Callable from route guards on both the server (SSR) and the client (navigations)
export const getSession = createServerFn({ method: "GET" }).handler(() => getSessionUser());
