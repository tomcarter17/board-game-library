/// <reference lib="dom" />
import { writeFileSync } from "node:fs";

import type { Page } from "@playwright/test";

import { createGame } from "./helpers";
import { expect, test } from "./user-pool";

const SCREENSHOTS = process.env.SHARED_UI_SCREENSHOTS;

// What the shared components (@board-game-library/ui) look like: where each thing is, and its colours
async function readStyles(page: Page) {
  const list = page.getByRole("list").filter({ has: page.getByRole("link", { name: "Azul" }) });
  await expect(list).toBeVisible();
  await page.evaluate(() => document.fonts.ready);

  const elements = {
    statLabel: page.getByText("Games in library"),
    collectionHeading: page.getByRole("heading", { name: "Collection" }),
    row: list.getByRole("listitem"),
    link: page.getByRole("link", { name: "Azul" }).locator("> *"),
    badge: page.getByText("0 plays"),
  };

  const styles: Record<string, unknown> = {};
  for (const [name, locator] of Object.entries(elements)) {
    styles[name] = await locator.first().evaluate((element) => {
      const { x, y, width, height } = element.getBoundingClientRect();
      const { color, backgroundColor, display, fontFamily, fontSize, padding } =
        getComputedStyle(element);
      return {
        box: [x, y, width, height].map(Math.round),
        color,
        backgroundColor,
        display,
        fontFamily,
        fontSize,
        padding,
      };
    });
  }
  return styles;
}

for (const { colorScheme, user, foreground } of [
  { colorScheme: "light", user: "sharedUiLight", foreground: "rgb(9, 9, 11)" },
  { colorScheme: "dark", user: "sharedUiDark", foreground: "rgb(250, 250, 250)" },
] as const) {
  test(`the server sends shared components fully styled, in ${colorScheme} mode`, async ({
    signedInAs,
    browser,
  }) => {
    const { page: setupPage } = await signedInAs(user);
    await createGame(setupPage, "Azul");
    await expect(setupPage.getByRole("link", { name: "Azul" })).toBeVisible();
    const storageState = await setupPage.context().storageState();

    // Without the app's JavaScript, the page is what the server sent: what people see before it
    // hydrates. Inline scripts still run, as they do before the first paint
    const serverContext = await browser.newContext({ storageState, colorScheme });
    const serverPage = await serverContext.newPage();
    await serverPage.route("**/assets/*.js", (route) => route.abort());
    await serverPage.goto("/games-next");

    const browserContext = await browser.newContext({ storageState, colorScheme });
    const browserPage = await browserContext.newPage();
    const errors: string[] = [];
    browserPage.on("pageerror", (error) => errors.push(error.message));
    browserPage.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    await browserPage.goto("/games-next", { waitUntil: "networkidle" });

    if (SCREENSHOTS) {
      await serverPage.screenshot({ path: `${SCREENSHOTS}/server-${colorScheme}.png` });
      await browserPage.screenshot({ path: `${SCREENSHOTS}/browser-${colorScheme}.png` });
    }

    const hydrated = await readStyles(browserPage);
    expect(await readStyles(serverPage)).toEqual(hydrated);
    expect(hydrated.collectionHeading).toMatchObject({ color: foreground });
    expect(errors).toEqual([]);

    // The shared components' stylesheet leaves the Chakra UI pages alone
    await browserPage.goto("/", { waitUntil: "networkidle" });
    const withStyles = await browserPage.screenshot();
    await browserPage.route("**/assets/*.css", (route) => route.abort());
    await browserPage.reload({ waitUntil: "networkidle" });
    const withoutStyles = await browserPage.screenshot();
    if (SCREENSHOTS) {
      writeFileSync(`${SCREENSHOTS}/chakra-${colorScheme}.png`, withStyles);
      writeFileSync(`${SCREENSHOTS}/chakra-only-${colorScheme}.png`, withoutStyles);
    }
    expect(withStyles.equals(withoutStyles)).toBe(true);
  });
}
