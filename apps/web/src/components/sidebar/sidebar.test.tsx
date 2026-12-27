import { afterEach, expect, it, vi } from "vitest";
import { page } from "vitest/browser";

import { renderWithRouter } from "@/utils/test-utils";

import Sidebar from "./sidebar";

import "@/styles.css";

const user = { name: "Ada King Lovelace", email: "ada@example.com", image: null };

afterEach(() => page.viewport(1280, 800));

for (const [device, width] of [
  ["desktop", 1280],
  ["phone", 375],
] as const) {
  it(`links to each part of the app, marking the current one (${device})`, async () => {
    await page.viewport(width, 800);
    const { getByRole } = await renderWithRouter(<Sidebar user={user} onSignOut={vi.fn()} />);

    // Only the one for this screen size is visible to screen readers
    const nav = getByRole("navigation", { name: "Main" });
    await expect.element(nav.getByRole("link", { name: "Games" })).toHaveAttribute("href", "/");
    await expect
      .element(nav.getByRole("link", { name: "Games" }))
      .toHaveAttribute("aria-current", "page");
    await expect
      .element(nav.getByRole("link", { name: "Settings" }))
      .toHaveAttribute("href", "/settings");
    await expect
      .element(nav.getByRole("link", { name: "Settings" }))
      .not.toHaveAttribute("aria-current");
  });

  it(`logs out (${device})`, async () => {
    await page.viewport(width, 800);
    const onSignOut = vi.fn();
    const { getByRole } = await renderWithRouter(<Sidebar user={user} onSignOut={onSignOut} />);

    await getByRole("button", { name: "Log out" }).click();

    expect(onSignOut).toHaveBeenCalledOnce();
  });
}

it("shows who's signed in, with their initials when they have no picture", async () => {
  await page.viewport(1280, 800);
  const { getByRole } = await renderWithRouter(<Sidebar user={user} onSignOut={vi.fn()} />);

  const sidebar = getByRole("complementary");
  await expect.element(sidebar.getByText("Ada King Lovelace")).toBeVisible();
  await expect.element(sidebar.getByText("ada@example.com")).toBeVisible();
  await expect.element(sidebar.getByText("AL", { exact: true })).toBeVisible();
});
