import { describe, expect, it } from "vitest";

import { createOriginMatcher } from "./allowed-origins.js";

const matches = createOriginMatcher([
  "https://games.example.com",
  "https://web-*-my-team.vercel.app",
]);

describe("createOriginMatcher", () => {
  it.each([
    "https://games.example.com",
    "https://web-abc123def-my-team.vercel.app",
    "https://web-git-feature-login-my-team.vercel.app",
  ])("allows %s", (origin) => {
    expect(matches(origin)).toBe(origin);
  });

  it.each([
    // Wrong scheme, extra subdomain, port or suffix
    "http://games.example.com",
    "https://evil.games.example.com",
    "https://games.example.com:8443",
    "https://games.example.com.evil.com",
    // The wildcard needs at least one character and can't cross a dot
    "https://web--my-team.vercel.app",
    "https://web-x.evil.com-my-team.vercel.app",
    "https://evil.web-abc-my-team.vercel.app",
    // Another team's deployment, or a lookalike suffix
    "https://web-abc-other-team.vercel.app",
    "https://web-abc-my-team.vercel.app.evil.com",
    // `.` in a pattern is literal, not "any character"
    "https://games-example.com",
    "",
  ])("rejects %j", (origin) => {
    expect(matches(origin)).toBeNull();
  });
});
