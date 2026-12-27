import { isNotFound } from "@tanstack/react-router";
import { DetailedError } from "hono/client";
import { describe, expect, it } from "vitest";

import { orNotFound } from "./or-not-found";

const failWith = (statusCode: number) =>
  orNotFound(Promise.reject(new DetailedError("Failed", { statusCode }))).catch(
    (error: unknown) => error,
  );

describe("orNotFound", () => {
  it("returns the data when it loads", async () => {
    await expect(orNotFound(Promise.resolve("game"))).resolves.toBe("game");
  });

  it.each([
    [404, "nothing has that ID"],
    [400, "the ID is malformed"],
  ])("shows the not-found page for a %i, when %s", async (status) => {
    expect(isNotFound(await failWith(status))).toBe(true);
  });

  it.each([401, 403, 429, 500])("leaves a %i for the error page", async (status) => {
    const error = await failWith(status);

    expect(isNotFound(error)).toBe(false);
    expect(error).toBeInstanceOf(DetailedError);
  });
});
