import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { render } from "@/utils/test-utils";

import ErrorPage from "./error-page";

import "@/styles.css";

// Opens a page whose data loads with `loader`, in a router set up as the app's is
function renderPage(loader: () => Promise<string>) {
  const rootRoute = createRootRoute();
  const pageRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/",
    loader,
    component: () => <h1>{pageRoute.useLoaderData()}</h1>,
  });
  const router = createRouter({
    routeTree: rootRoute.addChildren([pageRoute]),
    history: createMemoryHistory({ initialEntries: ["/"] }),
    defaultErrorComponent: ErrorPage,
  });

  return render(<RouterProvider router={router} />);
}

describe("ErrorPage", () => {
  beforeEach(() => {
    // React and the router log the error themselves
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("says something went wrong, without the error's details", async () => {
    const { container, getByRole } = await renderPage(() =>
      Promise.reject(new Error("connect ECONNREFUSED 10.0.0.1:5432")),
    );

    await expect
      .element(getByRole("heading", { name: "Something went wrong", level: 1 }))
      .toBeVisible();
    await expect.element(getByRole("link", { name: "Go home" })).toHaveAttribute("href", "/");
    expect(container.textContent).not.toContain("ECONNREFUSED");
  });

  it("shows the page once trying again works", async () => {
    const loader = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(new Error("Offline"))
      .mockRejectedValueOnce(new Error("Still offline"))
      .mockResolvedValue("Games");
    const { getByRole } = await renderPage(loader);
    const tryAgain = getByRole("button", { name: "Try again" });

    await tryAgain.click();
    await expect.poll(() => loader.mock.calls.length).toBe(2);
    await expect.element(tryAgain).toBeEnabled();

    await tryAgain.click();
    await expect.element(getByRole("heading", { name: "Games" })).toBeVisible();
  });
});
