import type { CatalogGame } from "@board-game-library/data";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import noop from "lodash.noop";
import type { ComponentProps } from "react";
import { expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";

import { render } from "@/utils/test-utils";

import CreateGameModal from "./create-game-modal";

const catan: CatalogGame = {
  catalogId: "13",
  name: "Catan",
  yearPublished: 1995,
  minimumPlayers: 3,
  maximumPlayers: 4,
  playingTimeMinutes: 120,
  minimumAge: 10,
};

const searchCatalog = async (search: string) =>
  search.toLowerCase().startsWith("cat")
    ? [
        { catalogId: "13", name: "Catan", yearPublished: 1995 },
        { catalogId: "278", name: "Catan Card Game", yearPublished: 1996 },
      ]
    : [];

function renderModal(props: Partial<ComponentProps<typeof CreateGameModal>> = {}) {
  const queryClient = new QueryClient();

  return render(
    <QueryClientProvider client={queryClient}>
      <CreateGameModal
        isOpen={true}
        onChangeOpen={noop}
        onConfirm={vi.fn()}
        searchCatalog={searchCatalog}
        getCatalogGame={async () => catan}
        {...props}
      />
    </QueryClientProvider>,
  );
}

it("renders title, empty name input and default player counts", async () => {
  const { getByRole } = await renderModal();

  await expect.element(getByRole("heading", { name: "Create game" })).toBeVisible();
  await expect.element(getByRole("searchbox", { name: "Find a game" })).toHaveValue("");
  await expect.element(getByRole("textbox", { name: "Name" })).toHaveValue("");
  await expect.element(getByRole("spinbutton", { name: "Minimum players" })).toHaveValue("1");
  await expect.element(getByRole("spinbutton", { name: "Maximum players" })).toHaveValue("4");
  await expect.element(getByRole("button", { name: "Submit" })).toBeDisabled();
  await expect.element(getByRole("link", { name: "BoardGameGeek" })).toBeVisible();
});

it("disables submit button when name is empty", async () => {
  const { getByRole, getByText } = await renderModal();

  await getByRole("textbox", { name: "Name" }).fill("test");
  await expect.element(getByRole("button", { name: "Submit" })).toBeEnabled();

  await getByRole("textbox", { name: "Name" }).clear();
  await expect.element(getByRole("button", { name: "Submit" })).toBeDisabled();
  await expect.element(getByText("You must enter a name")).toBeVisible();
});

it("shows an error when maximum players is below minimum", async () => {
  const { getByRole, getByText } = await renderModal();

  await getByRole("textbox", { name: "Name" }).fill("test");
  await getByRole("spinbutton", { name: "Minimum players" }).fill("5");

  await expect.element(getByText("Can't be below the minimum")).toBeVisible();
  await expect.element(getByRole("button", { name: "Submit" })).toBeDisabled();
});

it("shows the player range error before a name is entered", async () => {
  const { getByRole, getByText } = await renderModal();

  await getByRole("spinbutton", { name: "Minimum players" }).fill("5");

  await expect.element(getByText("Can't be below the minimum")).toBeVisible();
});

it("calls onConfirm with the form values when submit button is clicked", async () => {
  const onConfirm = vi.fn().mockResolvedValue(undefined);
  const { getByRole } = await renderModal({ onConfirm });

  await getByRole("textbox", { name: "Name" }).fill("test");
  await getByRole("button", { name: "Submit" }).click();

  await expect.poll(() => onConfirm.mock.calls.length).toBe(1);
  expect(onConfirm.mock.calls[0]?.[0]).toStrictEqual({
    name: "test",
    minimumPlayers: 1,
    maximumPlayers: 4,
  });
});

it("fills in the form from a catalog game, and submits its catalog ID", async () => {
  const onConfirm = vi.fn().mockResolvedValue(undefined);
  const { getByRole, getByText } = await renderModal({ onConfirm });

  await getByRole("searchbox", { name: "Find a game" }).fill("catan");
  await getByRole("button", { name: "Catan (1995)" }).click();

  await expect.element(getByText("Filled in from")).toBeVisible();
  await expect.element(getByRole("textbox", { name: "Name" })).toHaveValue("Catan");
  await expect.element(getByRole("spinbutton", { name: "Minimum players" })).toHaveValue("3");
  await expect.element(getByRole("spinbutton", { name: "Maximum players" })).toHaveValue("4");

  await getByRole("button", { name: "Submit" }).click();

  await expect.poll(() => onConfirm.mock.calls.length).toBe(1);
  expect(onConfirm).toHaveBeenCalledWith({
    name: "Catan",
    minimumPlayers: 3,
    maximumPlayers: 4,
    catalogId: "13",
  });
});

it("drops the catalog link when the user searches again", async () => {
  const onConfirm = vi.fn().mockResolvedValue(undefined);
  const { getByRole } = await renderModal({ onConfirm });

  await getByRole("searchbox", { name: "Find a game" }).fill("catan");
  await getByRole("button", { name: "Catan (1995)" }).click();
  await getByRole("button", { name: "Search again" }).click();
  await getByRole("button", { name: "Submit" }).click();

  await expect.poll(() => onConfirm.mock.calls.length).toBe(1);
  expect(onConfirm.mock.calls[0]?.[0]).not.toHaveProperty("catalogId");
});

it("says when nothing matches", async () => {
  const { getByRole, getByText } = await renderModal();

  await getByRole("searchbox", { name: "Find a game" }).fill("zzzz");

  await expect.element(getByText(/No games found/)).toBeVisible();
});

it("lets the user add a game by hand when search is unavailable", async () => {
  const onConfirm = vi.fn().mockResolvedValue(undefined);
  const { getByRole, getByText } = await renderModal({
    onConfirm,
    searchCatalog: () => Promise.reject(new Error("503")),
  });

  await getByRole("searchbox", { name: "Find a game" }).fill("catan");
  await expect.element(getByText(/Search isn't available/)).toBeVisible();

  await getByRole("textbox", { name: "Name" }).fill("Catan");
  await getByRole("button", { name: "Submit" }).click();

  await expect.poll(() => onConfirm.mock.calls.length).toBe(1);
});

it("says when a game's details can't be loaded", async () => {
  const { getByRole, getByText } = await renderModal({
    getCatalogGame: () => Promise.reject(new Error("503")),
  });

  await getByRole("searchbox", { name: "Find a game" }).fill("catan");
  await getByRole("button", { name: "Catan (1995)" }).click();

  await expect.element(getByText(/Couldn't load that game/)).toBeVisible();
  await expect.element(getByRole("textbox", { name: "Name" })).toHaveValue("");
});

it("changes the player counts with the buttons and arrow keys, within the limits", async () => {
  const { getByRole } = await renderModal();
  const minimum = getByRole("spinbutton", { name: "Minimum players" });

  await expect.element(getByRole("button", { name: "Decrease minimum players" })).toBeDisabled();
  await getByRole("button", { name: "Increase minimum players" }).click();
  await expect.element(minimum).toHaveValue("2");

  await minimum.click();
  await userEvent.keyboard("{ArrowUp}{ArrowUp}{ArrowDown}");
  await expect.element(minimum).toHaveValue("3");

  await minimum.fill("500");
  await userEvent.keyboard("{Tab}");
  await expect.element(minimum).toHaveValue("100");
});

it("shows an error, and keeps what was typed, when creating the game fails", async () => {
  const { getByRole, getByText } = await renderModal({
    onConfirm: vi.fn().mockRejectedValue(new Error("Network error")),
  });

  await getByRole("textbox", { name: "Name" }).fill("Catan");
  await getByRole("button", { name: "Submit" }).click();

  await expect.element(getByText("Something went wrong. Please try again.")).toBeVisible();
  await expect.element(getByRole("textbox", { name: "Name" })).toHaveValue("Catan");
});
