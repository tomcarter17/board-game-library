import { expect, type Page, test } from "@playwright/test";

const PATHS = ["/auth/sign-in", "/auth/sign-up"];

// Where each part of the page is, and its colours. In the browser, so passed as a string: the tests
// have no DOM types
const getLooks = (page: Page) =>
  page.evaluate<string[]>(`
    [...document.querySelectorAll("body *")]
      .filter((element) => element.closest("form, h1") && !element.closest("script"))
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
