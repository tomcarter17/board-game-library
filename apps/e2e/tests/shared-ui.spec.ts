import { expect, type Page, test } from "@playwright/test";

import { createGame, createGroup, createInviteLink, signUpNewUser } from "./helpers.ts";

const PATHS = ["/auth/sign-in", "/auth/sign-up"];

// Where each part of the page is, and its colours. In the browser, so passed as a string: the tests
// have no DOM types
const getLooks = (page: Page, parts = "form, h1") =>
  page.evaluate<string[]>(`
    [...document.querySelectorAll("body *")]
      .filter((element) => element.closest(${JSON.stringify(parts)}) && !element.closest("script, style"))
      .map((element) => {
        const { x, y, width, height } = element.getBoundingClientRect();
        const { color, backgroundColor, borderColor, borderWidth, fontSize } = getComputedStyle(element);
        const box = [x, y, width, height].map(Math.round).join(" ");
        // Elements with no text or border still have colours for them, from Chakra UI's page styles
        const hasText = [...element.childNodes].some((node) => node.nodeType === Node.TEXT_NODE);
        const textColor = hasText || element.tagName === "INPUT" ? color : "";
        const border = parseFloat(borderWidth) > 0 ? borderColor : "";
        return [element.tagName, box, textColor, backgroundColor, border, fontSize].join(" | ");
      })
  `);

// The shared components' styles must all be in the server's HTML, or the page jumps as it loads
for (const colorScheme of ["light", "dark"] as const) {
  test(`shared components look the same before and after JavaScript runs (${colorScheme})`, async ({
    browser,
    page,
  }) => {
    // Only the shared components: Chakra UI's dark mode needs a class that JavaScript adds
    const serverContext = await browser.newContext({ javaScriptEnabled: false, colorScheme });
    const serverPage = await serverContext.newPage();
    await page.emulateMedia({ colorScheme });

    for (const path of PATHS) {
      await serverPage.goto(path);
      await page.goto(path);
      await page.waitForLoadState("networkidle");

      const looks = await getLooks(page);
      expect(looks.length).toBeGreaterThan(5);
      expect(await getLooks(serverPage)).toEqual(looks);
    }
    await serverContext.close();
  });
}

for (const colorScheme of ["light", "dark"] as const) {
  test(`the games and groups pages look the same before and after JavaScript runs (${colorScheme})`, async ({
    browser,
    page,
  }) => {
    await page.emulateMedia({ colorScheme });
    await signUpNewUser(page);
    await createGroup(page, "Friday night");
    const groupPage = page.url();
    const inviteLink = await createInviteLink(page);
    await page.goto("/");
    await createGame(page, "Azul");
    await page.getByRole("link", { name: "Azul" }).click();
    await expect(page.getByRole("switch", { name: "Friday night" })).toBeVisible();

    const serverContext = await browser.newContext({
      javaScriptEnabled: false,
      colorScheme,
      storageState: await page.context().storageState(),
    });
    const serverPage = await serverContext.newPage();

    for (const path of [page.url(), "/", "/groups", groupPage, inviteLink]) {
      await serverPage.goto(path);
      await page.goto(path);
      await page.waitForLoadState("networkidle");

      // The shared components' lists and headings. The page's header and sidebar are still Chakra UI
      const parts = "[role=list], ul, section, h1.font-semibold";
      const looks = await getLooks(page, parts);
      expect(looks.length).toBeGreaterThan(path === inviteLink ? 0 : 5);
      expect(await getLooks(serverPage, parts)).toEqual(looks);
    }
    await serverContext.close();
  });
}
