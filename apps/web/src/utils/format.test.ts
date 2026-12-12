import { expect, it } from "vitest";

import { pluralize } from "./format";

it("pluralizes words unless the count is one", () => {
  expect(pluralize(0, "play")).toBe("0 plays");
  expect(pluralize(1, "play")).toBe("1 play");
  expect(pluralize(2, "play")).toBe("2 plays");
});
