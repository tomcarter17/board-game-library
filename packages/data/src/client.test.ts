import { createClient } from "@board-game-library/api/client";
import { expect, it } from "vitest";

import { getApiClient, setApiClient } from "./client";

it("throws until an app sets the client", () => {
  expect(() => getApiClient()).toThrow("setApiClient");
});

it("builds the client with the app's function on every call", () => {
  let calls = 0;
  setApiClient(() => {
    calls++;
    return createClient("https://games.example.com/api");
  });

  getApiClient();
  getApiClient();

  expect(calls).toBe(2);
});
