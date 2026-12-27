import { DetailedError } from "hono/client";

export const hasStatus = (error: unknown, status: number) =>
  error instanceof DetailedError && error.statusCode === status;

/**
 * Whether the API has nothing with the requested ID, or nothing this user may see. A malformed ID gets
 * a 400 rather than a 404, so use this only for requests that send nothing but IDs.
 */
export const isNotFoundError = (error: unknown) => hasStatus(error, 404) || hasStatus(error, 400);

/** Whether the API refused a request because the user is signed out. */
export const isSignedOutError = (error: unknown) => hasStatus(error, 401);
