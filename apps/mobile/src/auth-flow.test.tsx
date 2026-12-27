import { act, cleanup, userEvent } from "@testing-library/react-native";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { renderRouter, screen } from "vitest-expo/router";

// Loaded before renderRouter loads the routes, so the tests and the app share one copy of each.
// Otherwise the tests would check a session and a cache the app doesn't use
import { queryClient } from "@/api/query-client";
import { authClient } from "@/auth/client";
import { USER_WITH_USERNAME_KEY } from "@/auth/use-has-username";
import { ada, fakeApi, PASSWORD, resetFakeApi } from "@/utils/fake-api";

const openApp = () => renderRouter("./src/app", { initialUrl: "/" });

async function signIn(password = PASSWORD) {
  await userEvent.type(await screen.findByLabelText("Email"), ada.email);
  await userEvent.type(screen.getByLabelText("Password"), password);
  await userEvent.press(screen.getByRole("button", { name: "Sign in" }));
}

async function signOut() {
  await openSettings();
  await userEvent.press(await screen.findByRole("button", { name: "Sign out" }));
}

async function chooseUsername(username: string) {
  await userEvent.type(await screen.findByLabelText("Username"), username);
  await screen.findByText("Username available");
  await userEvent.press(screen.getByRole("button", { name: "Continue" }));
}

async function openSettings() {
  await act(async () => router.navigate("/settings"));
}

// The real routes, with a fake API
describe("signing in and out", () => {
  beforeEach(resetFakeApi);

  // The saved session outlives a test, as it does an app restart
  afterEach(async () => {
    fakeApi.isOffline = false;
    await authClient.signOut();
    await SecureStore.deleteItemAsync(USER_WITH_USERNAME_KEY);
  });

  it("starts at sign-in, and shows the user's games once they sign in", async () => {
    await openApp();
    expect(await screen.findByText("Welcome back")).toBeOnTheScreen();

    await signIn();

    expect(await screen.findByText("Collection")).toBeOnTheScreen();
    expect(screen.queryByText("Welcome back")).not.toBeOnTheScreen();
  });

  it("keeps the form and shows the API's message when the password is wrong", async () => {
    await openApp();
    await signIn("wrong-password");

    expect(await screen.findByText("Invalid email or password")).toBeOnTheScreen();
    expect(screen.getByLabelText("Email")).toHaveDisplayValue(ada.email);
  });

  it("creates an account, and asks for a username before showing the tabs", async () => {
    await openApp();
    await userEvent.press(await screen.findByText("Create an account"));

    expect(await screen.findByRole("link", { name: "terms" })).toBeOnTheScreen();
    expect(screen.getByRole("link", { name: "privacy policy" })).toBeOnTheScreen();
    await userEvent.type(await screen.findByLabelText("Name"), ada.name);
    await userEvent.type(screen.getByLabelText("Email"), ada.email);
    await userEvent.type(screen.getByLabelText("Password"), PASSWORD);
    await userEvent.press(screen.getByRole("button", { name: "Create account" }));

    expect(await screen.findByText("Choose a username")).toBeOnTheScreen();
    expect(screen.queryByText("Groups")).not.toBeOnTheScreen();
    await chooseUsername("ada");

    expect(await screen.findByText("Collection")).toBeOnTheScreen();
  });

  it("signs out from Settings and leaves nothing of the user's data", async () => {
    await openApp();
    await signIn();
    await screen.findByText("Collection");
    expect(queryClient.getQueryCache().getAll()).not.toEqual([]);

    await signOut();

    expect(await screen.findByText("Welcome back")).toBeOnTheScreen();
    expect(screen.queryByText(ada.email)).not.toBeOnTheScreen();
    // The root layout can add its profile query back after the cache is cleared, but without any data
    const queries = queryClient.getQueryCache().getAll();
    expect(queries.filter((query) => query.state.data !== undefined)).toEqual([]);
  });

  it("signs out on this device when there's no connection", async () => {
    await openApp();
    await signIn();
    await screen.findByText("Collection");
    fakeApi.isOffline = true;

    await signOut();

    expect(await screen.findByText("Welcome back")).toBeOnTheScreen();
  });

  it("returns to sign-in when the API says the session has ended", async () => {
    await openApp();
    await signIn();
    await screen.findByText("Collection");
    fakeApi.isSignedIn = false;

    await act(async () => queryClient.refetchQueries());

    expect(await screen.findByText("Welcome back")).toBeOnTheScreen();
  });

  it("is still signed in when the app is opened again", async () => {
    await openApp();
    await signIn();
    await screen.findByText("Collection");
    await cleanup();

    await openApp();

    expect(await screen.findByText("Collection")).toBeOnTheScreen();
    expect(screen.queryByText("Welcome back")).not.toBeOnTheScreen();
  });

  it("opens a returning user's app without a connection", async () => {
    await openApp();
    await signIn();
    await screen.findByText("Collection");
    await cleanup();
    queryClient.clear();
    fakeApi.isOffline = true;

    await openApp();
    await openSettings();

    expect(await screen.findByText(ada.email)).toBeOnTheScreen();
    expect(screen.getByRole("link", { name: "Privacy" })).toBeOnTheScreen();
    expect(screen.getByRole("link", { name: "Terms" })).toBeOnTheScreen();
  });
});

describe("choosing a username", () => {
  beforeEach(() => {
    resetFakeApi();
    fakeApi.username = null;
  });

  afterEach(async () => {
    fakeApi.isOffline = false;
    await authClient.signOut();
    await SecureStore.deleteItemAsync(USER_WITH_USERNAME_KEY);
  });

  it("keeps a user without a username away from the tabs", async () => {
    await openApp();
    await signIn();
    await screen.findByText("Choose a username");

    await openSettings();

    expect(screen.getByText("Choose a username")).toBeOnTheScreen();
    expect(screen.queryByText(ada.email)).not.toBeOnTheScreen();
  });

  it("lets the user try another name when someone takes theirs first", async () => {
    await openApp();
    await signIn();
    await userEvent.type(await screen.findByLabelText("Username"), "grace");
    await screen.findByText("Username available");
    fakeApi.takenUsernames.push("grace");
    await userEvent.press(screen.getByRole("button", { name: "Continue" }));
    expect(await screen.findByText("That username is taken")).toBeOnTheScreen();

    await userEvent.clear(screen.getByLabelText("Username"));
    await chooseUsername("ada");

    expect(await screen.findByText("Collection")).toBeOnTheScreen();
  });

  it("signs out from the username screen", async () => {
    await openApp();
    await signIn();

    await userEvent.press(await screen.findByRole("button", { name: "Sign out" }));

    expect(await screen.findByText("Welcome back")).toBeOnTheScreen();
  });
});
