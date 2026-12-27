import * as WebBrowser from "expo-web-browser";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { render, screen, userEvent } from "@/utils/test-utils";

import { LegalLinks, LegalTextLink } from "./legal-links";

vi.mock("expo-web-browser", () => ({ openBrowserAsync: vi.fn(async () => ({ type: "opened" })) }));

const pages = {
  privacy: "http://localhost:8000/privacy",
  terms: "http://localhost:8000/terms",
};

describe("links to the privacy policy and terms", () => {
  beforeEach(() => vi.mocked(WebBrowser.openBrowserAsync).mockClear());

  it.each([
    ["terms", pages.terms],
    ["privacy", pages.privacy],
  ] as const)("opens the web app's page from a sentence: %s", async (page, url) => {
    await render(<LegalTextLink page={page}>Read it</LegalTextLink>);

    await userEvent.press(screen.getByRole("link", { name: "Read it" }));

    expect(WebBrowser.openBrowserAsync).toHaveBeenCalledExactlyOnceWith(url);
  });

  it.each([
    ["Privacy", pages.privacy],
    ["Terms", pages.terms],
  ])("opens the web app's page from Settings: %s", async (name, url) => {
    await render(<LegalLinks />);

    await userEvent.press(screen.getByRole("link", { name }));

    expect(WebBrowser.openBrowserAsync).toHaveBeenCalledExactlyOnceWith(url);
  });
});
