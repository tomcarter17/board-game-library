import noop from "lodash.noop";
import { expect, it, vi } from "vitest";

import { render } from "../../utils/test-utils";
import InviteModal from "./invite-modal";

const LINK = "http://localhost:3000/join/abc123";

const renderModal = (onCreateLink = vi.fn().mockResolvedValue(LINK)) =>
  render(
    <InviteModal
      groupName="Friday night"
      isOpen={true}
      onChangeOpen={noop}
      onCreateLink={onCreateLink}
    />,
  );

it("explains invites before creating a link", async () => {
  const { getByRole, getByText } = await renderModal();

  await expect.element(getByRole("heading", { name: "Invite people" })).toBeVisible();
  await expect.element(getByText(/Each link lets one person join/)).toBeVisible();
  await expect.element(getByRole("textbox")).not.toBeInTheDocument();
});

it("shows the new link, ready to copy", async () => {
  const onCreateLink = vi.fn().mockResolvedValue(LINK);
  const { getByRole } = await renderModal(onCreateLink);

  await getByRole("button", { name: "Create link" }).click();

  await expect.element(getByRole("textbox", { name: "Invite link" })).toHaveValue(LINK);
  await expect.element(getByRole("button", { name: "Copy to clipboard" })).toBeVisible();
  expect(onCreateLink).toHaveBeenCalledTimes(1);
});

it("creates another link on request", async () => {
  const onCreateLink = vi
    .fn()
    .mockResolvedValueOnce(LINK)
    .mockResolvedValueOnce("http://localhost:3000/join/def456");
  const { getByRole } = await renderModal(onCreateLink);

  await getByRole("button", { name: "Create link" }).click();
  await getByRole("button", { name: "Create another link" }).click();

  await expect
    .element(getByRole("textbox", { name: "Invite link" }))
    .toHaveValue("http://localhost:3000/join/def456");
});

it("shows an error if creating the link fails", async () => {
  const { getByRole, getByText } = await renderModal(
    vi.fn().mockRejectedValue(new Error("Network error")),
  );

  await getByRole("button", { name: "Create link" }).click();

  await expect.element(getByText("Couldn't create a link. Please try again.")).toBeVisible();
  await expect.element(getByRole("textbox")).not.toBeInTheDocument();
});
