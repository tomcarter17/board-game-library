import { expect, it } from "vitest";

import { render } from "@/utils/test-utils";

import ContactEmail from "./contact-email";

it("links to the address", async () => {
  const screen = await render(<ContactEmail email="privacy@example.com" />);

  await expect
    .element(screen.getByRole("link", { name: "privacy@example.com" }))
    .toHaveAttribute("href", "mailto:privacy@example.com");
});

it("says so when there's no address yet", async () => {
  const screen = await render(<ContactEmail email={null} />);

  await expect.element(screen.getByText("[contact email to be added before launch]")).toBeVisible();
});
