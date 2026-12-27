import { AuthForm } from "@board-game-library/ui";
import { describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";

import { render } from "@/utils/test-utils";

import "@/styles.css";

// The shared form (packages/ui), for what only a browser does. The mobile app tests its rules
describe("AuthForm in a browser", () => {
  it.each(["Email", "Password"])("submits when Enter is pressed in %s", async (label) => {
    const onSubmit = vi.fn(async () => undefined);
    const { getByLabelText } = await render(<AuthForm mode="sign-in" onSubmit={onSubmit} />);

    await getByLabelText("Email").fill("ada@example.com");
    await getByLabelText("Password").fill("correct-horse");
    await getByLabelText(label).click();
    await userEvent.keyboard("{Enter}");

    await expect
      .poll(() => onSubmit.mock.calls)
      .toEqual([[{ email: "ada@example.com", password: "correct-horse" }]]);
    await expect.element(getByLabelText(label)).toHaveFocus();
  });

  it("is a form that a password manager can fill in and submit", async () => {
    const onSubmit = vi.fn(async () => undefined);
    const { container, getByLabelText } = await render(
      <AuthForm mode="sign-in" onSubmit={onSubmit} />,
    );

    await expect.element(getByLabelText("Email")).toHaveAttribute("autocomplete", "email");
    await expect.element(getByLabelText("Password")).toHaveAttribute("type", "password");
    await expect
      .element(getByLabelText("Password"))
      .toHaveAttribute("autocomplete", "current-password");
    await getByLabelText("Email").fill("ada@example.com");
    await getByLabelText("Password").fill("correct-horse");
    container.querySelector("form")!.requestSubmit();

    await expect.poll(() => onSubmit.mock.calls.length).toBe(1);
  });

  it("links to the pages that signing up agrees to", async () => {
    const { getByRole } = await render(
      <AuthForm
        mode="sign-up"
        onSubmit={async () => undefined}
        renderLegalLink={(page, text) => <a href={`/${page}`}>{text}</a>}
      />,
    );

    await expect.element(getByRole("link", { name: "terms" })).toHaveAttribute("href", "/terms");
    await expect
      .element(getByRole("link", { name: "privacy policy" }))
      .toHaveAttribute("href", "/privacy");
  });
});
