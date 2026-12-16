import { describe, expect, it } from "vitest";
import { renderRouter, screen } from "vitest-expo/router";

const tabs = [
  { path: "/", message: "Your games will appear here." },
  { path: "/groups", message: "Your groups will appear here." },
  { path: "/settings", message: "Your account settings will appear here." },
];

// Renders the real routes in src/app, so these catch a tab or route that's been moved or broken
describe("navigation", () => {
  it.each(tabs)("opens $path on its own tab", async ({ path, message }) => {
    await renderRouter("./src/app", { initialUrl: path });

    expect(screen).toHavePathname(path);
    expect(screen.getByText(message)).toBeOnTheScreen();
    for (const other of tabs.filter((tab) => tab.path !== path)) {
      expect(screen.queryByText(other.message)).not.toBeOnTheScreen();
    }
  });
});
