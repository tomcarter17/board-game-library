import { describe, expect, it } from "vitest";

import { getSafeRedirect } from "./redirect";

describe("getSafeRedirect", () => {
  it("keeps same-origin paths", () => {
    expect(getSafeRedirect("/games/123?tab=plays")).toBe("/games/123?tab=plays");
  });

  it.each([undefined, "", "games", "https://evil.com", "//evil.com", "/\\evil.com"])(
    "falls back to the home page for %j",
    (redirect) => {
      expect(getSafeRedirect(redirect)).toBe("/");
    },
  );
});
