import type { APIResponse, Page } from "@playwright/test";

import { createGame, createGroup, createInviteLink } from "./helpers";
import { expect, test } from "./user-pool";

function expectSecurityHeaders(response: APIResponse) {
  const headers = response.headers();
  expect(headers).toMatchObject({
    "strict-transport-security": "max-age=63072000; includeSubDomains",
    "x-frame-options": "DENY",
    "x-content-type-options": "nosniff",
    "referrer-policy": "strict-origin-when-cross-origin",
  });
  expect(headers["permissions-policy"]).toContain("camera=()");
}

// Collects what the Content Security Policy blocks, and hydration errors, which a script or style
// that didn't run can cause
function watchForProblems(page: Page) {
  const problems: string[] = [];
  page.on("console", (message) => {
    if (/content security policy|hydrat/i.test(message.text())) problems.push(message.text());
  });
  page.on("pageerror", (error) => problems.push(error.message));
  return problems;
}

test("every kind of response has the security headers", async ({ request }) => {
  const document = await request.get("/auth/sign-in");
  expectSecurityHeaders(document);

  const asset = /\/assets\/[^"]+\.js/.exec(await document.text())?.[0];
  expect(asset).toBeTruthy();

  const responses = {
    redirect: await request.get("/groups", { maxRedirects: 0 }),
    api: await request.get("/api/games"),
    notFound: await request.get("/no-such-page"),
    asset: await request.get(asset!),
  };
  expect(responses.redirect.status()).toBe(307);
  expect(responses.api.status()).toBe(401);
  expect(responses.asset.status()).toBe(200);

  for (const response of Object.values(responses)) expectSecurityHeaders(response);

  // Static files don't run the app's server, and the policy does nothing on them
  for (const response of [document, responses.redirect, responses.api, responses.notFound]) {
    expect(response.headers()["content-security-policy"]).toContain("frame-ancestors 'none'");
  }
});

test("the Content Security Policy has a new nonce for each request", async ({ request }) => {
  const getNonce = async () => {
    const response = await request.get("/auth/sign-in");
    return /'nonce-([^']+)'/.exec(response.headers()["content-security-policy"] ?? "")?.[1];
  };

  const first = await getNonce();
  expect(first).toBeTruthy();
  expect(await getNonce()).not.toBe(first);
});

test("the main pages work with the Content Security Policy on", async ({ page, signedInAs }) => {
  const signedOutProblems = watchForProblems(page);
  for (const path of ["/auth/sign-in", "/auth/sign-up"]) {
    await page.goto(path);
    await expect(page.getByLabel("Email", { exact: true })).toBeVisible();
    await page.waitForLoadState("networkidle");
  }
  expect(signedOutProblems).toEqual([]);

  const { page: member } = await signedInAs("securityUser");
  const problems = watchForProblems(member);

  await createGame(member, "Azul");
  await member.getByRole("link", { name: "Azul" }).click();
  await expect(member.getByRole("heading", { name: "Azul", level: 1 })).toBeVisible();
  await createGroup(member, "Policy testers");
  const inviteLink = await createInviteLink(member);

  // Load each page from the server too, where the inline scripts and styles are
  for (const path of [member.url(), inviteLink, "/", "/games-next", "/groups", "/settings"]) {
    await member.goto(path);
    await expect(member.getByRole("heading", { level: 1 }).first()).toBeVisible();
    await member.waitForLoadState("networkidle");
  }
  expect(problems).toEqual([]);
});

test("the Content Security Policy blocks an injected script", async ({ page }) => {
  await page.goto("/auth/sign-in");
  const blocked = page.waitForEvent("console", (message) =>
    /content security policy/i.test(message.text()),
  );

  await page.evaluate(`
    const script = document.createElement("script");
    script.textContent = "document.title = 'injected'";
    document.body.append(script);
  `);

  await blocked;
  await expect(page).not.toHaveTitle("injected");
});

// Other sites would see visitors' IP addresses. It also means Inter comes from this site
test("pages load nothing from other sites, and use the Inter font", async ({ page, baseURL }) => {
  const requests: string[] = [];
  page.on("request", (request) => requests.push(request.url()));

  await page.goto("/auth/sign-in");
  await page.waitForLoadState("networkidle");

  expect(requests.filter((url) => new URL(url).origin !== baseURL)).toEqual([]);
  // One file has every weight. Two would mean the preloaded one isn't the one the page uses
  expect(requests.filter((url) => url.endsWith(".woff2"))).toHaveLength(1);

  const fonts = await page.evaluate<string[]>(
    `[...document.fonts].filter((font) => font.status === "loaded").map((font) => font.family + " " + font.weight)`,
  );
  expect(fonts.map((font) => font.replaceAll('"', ""))).toEqual(["Inter Variable 100 900"]);
  for (const element of [page.getByRole("heading"), page.getByRole("button")]) {
    await expect(element).toHaveCSS("font-family", /^"?Inter Variable/);
  }
});

// TanStack Start only checks this by itself while the app has no src/start.ts
test("server functions refuse calls from other sites", async ({ page, request }) => {
  await page.goto("/auth/sign-in");
  const call = page.waitForRequest(/\/_serverFn\//);
  await page.getByRole("link", { name: "Create an account" }).click();
  const url = (await call).url();

  const crossSite = await request.get(url, { headers: { "Sec-Fetch-Site": "cross-site" } });
  expect(crossSite.status()).toBe(403);
  expectSecurityHeaders(crossSite);
});
