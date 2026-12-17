import { expect, test } from "@playwright/test";

import { newUser } from "./helpers";

const APP_ORIGIN = "boardgamelibrary://";

// Talks to the web app's /api proxy the way the mobile app does (docs/adr/0005): no browser and no
// cookie jar. Like Better Auth's Expo client, it keeps the session cookie itself and sends it as a
// header, and it sends the app's URL scheme as Origin
class AppClient {
  private readonly cookies = new Map<string, string>();

  constructor(
    private readonly baseUrl: string,
    private readonly origin = APP_ORIGIN,
  ) {}

  async request(method: string, path: string, body?: unknown) {
    const headers: Record<string, string> = { origin: this.origin };
    if (body !== undefined) headers["content-type"] = "application/json";
    const cookie = [...this.cookies].map(([name, value]) => `${name}=${value}`).join("; ");
    if (cookie) headers.cookie = cookie;

    const response = await fetch(new URL(path, this.baseUrl), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      redirect: "manual",
    });

    for (const setCookie of response.headers.getSetCookie()) {
      const [pair = ""] = setCookie.split(";");
      const separator = pair.indexOf("=");
      const name = pair.slice(0, separator);
      const value = pair.slice(separator + 1);
      // Better Auth clears a cookie by setting it empty, with Max-Age=0
      if (value && !/max-age=0/i.test(setCookie)) this.cookies.set(name, value);
      else this.cookies.delete(name);
    }

    return response;
  }

  // A copy of this client's session, as someone who'd taken it from the device might keep
  copy(origin = this.origin) {
    const copy = new AppClient(this.baseUrl, origin);
    for (const [name, value] of this.cookies) copy.cookies.set(name, value);
    return copy;
  }
}

const baseUrl = () => test.info().project.use.baseURL ?? "";

test("the mobile app can sign up, call the API, sign out and sign back in", async () => {
  const user = newUser();
  const app = new AppClient(baseUrl());

  const signUp = await app.request("POST", "/api/auth/sign-up/email", {
    name: user.name,
    email: user.email,
    password: user.password,
  });
  expect(signUp.status).toBe(200);

  // Reading and changing data both work with the app's origin
  expect((await app.request("GET", "/api/games")).status).toBe(200);
  const create = await app.request("POST", "/api/games", {
    name: "Azul",
    minimumPlayers: 2,
    maximumPlayers: 4,
  });
  expect(create.status).toBe(201);
  const games = await (await app.request("GET", "/api/games")).json();
  expect(games).toEqual([expect.objectContaining({ name: "Azul" })]);

  // Signing out ends the session on the next request, even for a copy of the cookie
  const stolen = app.copy();
  expect((await app.request("POST", "/api/auth/sign-out", {})).status).toBe(200);
  expect((await app.request("GET", "/api/games")).status).toBe(401);
  expect((await stolen.request("GET", "/api/games")).status).toBe(401);

  const signIn = await app.request("POST", "/api/auth/sign-in/email", {
    email: user.email,
    password: user.password,
  });
  expect(signIn.status).toBe(200);
  expect((await app.request("GET", "/api/games")).status).toBe(200);
});

test("requests that change state from an unknown origin are rejected", async () => {
  const user = newUser();
  const app = new AppClient(baseUrl());
  await app.request("POST", "/api/auth/sign-up/email", {
    name: user.name,
    email: user.email,
    password: user.password,
  });

  for (const origin of ["otherapp://", "https://evil.example.com"]) {
    const other = app.copy(origin);

    // Reading needs only the session
    expect((await other.request("GET", "/api/games")).status).toBe(200);
    // Changing data, in our routes or Better Auth's, needs a trusted origin
    const create = await other.request("POST", "/api/games", {
      name: "Azul",
      minimumPlayers: 2,
      maximumPlayers: 4,
    });
    expect(create.status).toBe(403);
    expect((await other.request("POST", "/api/auth/sign-out", {})).status).toBe(403);
  }

  // The session still works, because the rejected sign-outs didn't end it
  expect((await app.request("GET", "/api/games")).status).toBe(200);
});

test("deleting the account from the mobile app ends its session", async () => {
  const user = newUser();
  const app = new AppClient(baseUrl());
  await app.request("POST", "/api/auth/sign-up/email", {
    name: user.name,
    email: user.email,
    password: user.password,
  });
  const stolen = app.copy();

  expect((await app.request("DELETE", "/api/account")).status).toBe(204);

  expect((await stolen.request("GET", "/api/games")).status).toBe(401);
  const signIn = await app.request("POST", "/api/auth/sign-in/email", {
    email: user.email,
    password: user.password,
  });
  expect(signIn.status).toBe(401);
});
