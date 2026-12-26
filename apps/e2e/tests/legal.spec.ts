import { expect, test } from "./user-pool";

test("signed-out visitors can read the privacy policy and terms", async ({ page }) => {
  await page.goto("/auth/sign-in");
  await page.getByRole("contentinfo").getByRole("link", { name: "Privacy" }).click();
  await expect(page).toHaveURL("/privacy");
  await expect(page.getByRole("heading", { name: "Privacy policy", level: 1 })).toBeVisible();

  await page.getByRole("contentinfo").getByRole("link", { name: "Terms" }).click();
  await expect(page).toHaveURL("/terms");
  await expect(page.getByRole("heading", { name: "Terms of use", level: 1 })).toBeVisible();
});

test("sign-up links to both without losing what was typed", async ({ context, page }) => {
  await page.goto("/auth/sign-up");
  await page.waitForLoadState("networkidle");
  await page.getByLabel("Name", { exact: true }).fill("Ada");
  const form = page.locator("form");

  for (const [name, heading] of [
    ["terms", "Terms of use"],
    ["privacy policy", "Privacy policy"],
  ] as const) {
    const newTab = context.waitForEvent("page");
    await form.getByRole("link", { name }).click();
    await expect((await newTab).getByRole("heading", { name: heading, level: 1 })).toBeVisible();
  }

  await expect(page.getByLabel("Name", { exact: true })).toHaveValue("Ada");
});

test("every signed-in page links to both", async ({ signedInAs }) => {
  const { page } = await signedInAs("legalUser");

  for (const path of ["/", "/groups", "/settings"]) {
    await page.goto(path);
    const footer = page.getByRole("contentinfo");
    await expect(footer.getByRole("link", { name: "Privacy" })).toHaveAttribute("href", "/privacy");
    await expect(footer.getByRole("link", { name: "Terms" })).toHaveAttribute("href", "/terms");
  }
});
