import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { act, renderRouter, screen, userEvent } from "vitest-expo/router";

import { queryClient } from "@/api/query-client";
import { fakeApi, resetFakeApi } from "@/utils/fake-api";

const defaultOptions = queryClient.getDefaultOptions();

beforeEach(() => {
  resetFakeApi();
  fakeApi.isSignedIn = true;
  // Failed requests are retried straight away, so tests don't wait
  queryClient.setDefaultOptions({ queries: { ...defaultOptions.queries, retryDelay: 0 } });
});

afterEach(() => {
  queryClient.setDefaultOptions(defaultOptions);
  queryClient.clear();
});

const openGames = () => renderRouter("./src/app", { initialUrl: "/" });
const addRoot = () => {
  const [azul] = fakeApi.games;
  fakeApi.games = [azul!, { ...azul!, id: "2", name: "Root", playCount: 5 }];
};

// Calls what the native pull to refresh control does when the list is pulled down
const pullToRefresh = async () => {
  const [control] = screen.container.queryAll(({ props }) => "onRefresh" in props);
  await act(async () => control!.props.onRefresh());
};

describe("the Games tab", () => {
  it("shows the library's stats and every game", async () => {
    addRoot();
    await openGames();

    expect(await screen.findByText("Games in library")).toBeOnTheScreen();
    expect(screen.getByText("2")).toBeOnTheScreen();
    expect(screen.getByText("8")).toBeOnTheScreen();
    // The most played game, as well as its row
    expect(screen.getAllByText("Root")).toHaveLength(2);
    expect(screen.getByRole("link", { name: "Azul, 2–4 players, 3 plays" })).toBeOnTheScreen();
    expect(screen.getByRole("link", { name: "Root, 2–4 players, 5 plays" })).toBeOnTheScreen();
  });

  it("shows an empty state when the library is empty", async () => {
    fakeApi.games = [];
    await openGames();

    expect(await screen.findByText("No games yet")).toBeOnTheScreen();
  });

  it("opens a game's details", async () => {
    await openGames();
    await userEvent.press(await screen.findByRole("link", { name: /^Azul/ }));

    expect(await screen.findByText("Added to library")).toBeOnTheScreen();
    expect(screen).toHavePathname("/games/1");
    expect(screen.getByText("1 Dec 2026")).toBeOnTheScreen();
  });

  it("refreshes the list when it's pulled down", async () => {
    await openGames();
    await screen.findByRole("link", { name: /^Azul/ });

    addRoot();
    await pullToRefresh();

    expect(await screen.findByRole("link", { name: /^Root/ })).toBeOnTheScreen();
  });

  it("keeps the list when refreshing fails", async () => {
    await openGames();
    await screen.findByRole("link", { name: /^Azul/ });

    fakeApi.isOffline = true;
    await pullToRefresh();

    expect(await screen.findByText(/couldn’t be refreshed/)).toBeOnTheScreen();
    expect(screen.getByRole("link", { name: /^Azul/ })).toBeOnTheScreen();
  });

  it("shows that games are loading, then an error that can be tried again", async () => {
    let fail = (_error: Error) => {};
    fakeApi.gamesReady = new Promise((_resolve, reject) => {
      fail = reject;
    });
    await openGames();
    expect(await screen.findByLabelText("Loading your games")).toBeOnTheScreen();

    await act(async () => fail(new TypeError("Network request failed")));
    expect(await screen.findByText("Your games couldn’t be loaded.")).toBeOnTheScreen();

    fakeApi.gamesReady = Promise.resolve();
    await userEvent.press(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByRole("link", { name: /^Azul/ })).toBeOnTheScreen();
  });
});
