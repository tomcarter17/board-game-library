import { Text } from "@board-game-library/ui";
import { QueryClientProvider, useSuspenseQuery } from "@tanstack/react-query";
import { type Href, router, Stack } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderRouter, screen, userEvent } from "vitest-expo/router";

import { queryClient } from "@/api/query-client";
import { authClient } from "@/auth/client";
import { USER_WITH_USERNAME_KEY } from "@/auth/use-has-username";
import { ada, fakeApi, PASSWORD, resetFakeApi } from "@/utils/fake-api";

import { ErrorScreen } from "./status-screen";

describe("an unknown link", () => {
  const users = [
    { user: "signed-in", isSignedIn: true, username: "ada", home: "Collection" },
    { user: "new", isSignedIn: true, username: null, home: "Choose a username" },
    { user: "signed-out", isSignedIn: false, username: null, home: "Welcome back" },
  ];

  beforeEach(resetFakeApi);
  // The saved session outlives a test, as it does an app restart
  afterEach(async () => {
    await authClient.signOut();
    await SecureStore.deleteItemAsync(USER_WITH_USERNAME_KEY);
    queryClient.clear();
  });

  it.each(users)("opens the app at the not-found screen, for $user users", async (user) => {
    fakeApi.username = user.username;
    if (user.isSignedIn) await authClient.signIn.email({ email: ada.email, password: PASSWORD });
    await renderRouter("./src/app", { initialUrl: "/no/such/screen" });

    expect(await screen.findByRole("heading", { name: "Page not found" })).toBeOnTheScreen();
    await userEvent.press(screen.getByRole("link", { name: "Go home" }));

    expect(await screen.findByText(user.home)).toBeOnTheScreen();
    expect(screen.queryByText("Page not found")).not.toBeOnTheScreen();
  });

  it.each(users)("shows it over the open app, for $user users", async (user) => {
    fakeApi.username = user.username;
    if (user.isSignedIn) await authClient.signIn.email({ email: ada.email, password: PASSWORD });
    await renderRouter("./src/app", { initialUrl: "/" });
    expect(await screen.findByText(user.home)).toBeOnTheScreen();

    await act(async () => router.push("/no/such/screen" as Href));
    expect(await screen.findByRole("heading", { name: "Page not found" })).toBeOnTheScreen();
    await userEvent.press(screen.getByRole("link", { name: "Go home" }));

    expect(await screen.findByText(user.home)).toBeOnTheScreen();
    expect(screen.queryByText("Page not found")).not.toBeOnTheScreen();
  });
});

describe("a screen that fails", () => {
  beforeEach(() => {
    // React logs the error itself
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
    queryClient.clear();
  });

  it("shows the error screen without the error's details, and can be tried again", async () => {
    const load = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(new Error("connect ECONNREFUSED"))
      .mockResolvedValue("Azul");
    function Screen() {
      const { data } = useSuspenseQuery({ queryKey: ["test"], queryFn: load, retry: false });
      return <Text>{data}</Text>;
    }
    await renderRouter({
      _layout: {
        default: () => (
          <QueryClientProvider client={queryClient}>
            <Stack />
          </QueryClientProvider>
        ),
        unstable_settings: { screenErrorBoundary: ErrorScreen },
      },
      index: Screen,
    });

    expect(await screen.findByRole("heading", { name: "Something went wrong" })).toBeOnTheScreen();
    expect(screen.queryByText(/ECONNREFUSED/)).not.toBeOnTheScreen();
    await userEvent.press(screen.getByRole("button", { name: "Try again" }));

    expect(await screen.findByText("Azul")).toBeOnTheScreen();
    expect(load).toHaveBeenCalledTimes(2);
  });
});
