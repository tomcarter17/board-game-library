import { beforeEach, describe, expect, it } from "vitest";
import { renderRouter, screen } from "vitest-expo/router";

import { ada, fakeApi } from "@/utils/fake-api";

beforeEach(() => {
  fakeApi.isSignedIn = true;
});

const tabs = [
  { path: "/", message: "Collection" },
  { path: "/groups", message: "Your groups will appear here." },
  { path: "/settings", message: ada.email },
];

// Renders the real routes in src/app, so these catch a tab or route that's been moved or broken
describe("navigation", () => {
  it.each(tabs)("opens $path on its own tab", async ({ path, message }) => {
    await renderRouter("./src/app", { initialUrl: path });

    expect(screen).toHavePathname(path);
    expect(await screen.findByText(message)).toBeOnTheScreen();
    for (const other of tabs.filter((tab) => tab.path !== path)) {
      expect(screen.queryByText(other.message)).not.toBeOnTheScreen();
    }
  });
});
