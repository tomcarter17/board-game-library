import { DetailedError } from "hono/client";

export const hasStatus = (error: unknown, status: number) =>
  error instanceof DetailedError && error.statusCode === status;

/** Whether the API refused a request because the user is signed out. */
export const isSignedOutError = (error: unknown) => hasStatus(error, 401);
