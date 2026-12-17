import type { GroupInvite } from "@board-game-library/data";
import { expect, it, vi } from "vitest";

import { render } from "@/utils/test-utils";

import PendingInviteList from "./pending-invite-list";

const createdAt = new Date(2026, 11, 9);
const created = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(createdAt);
const invites: GroupInvite[] = [{ id: "invite-1", createdAt: createdAt.toISOString() }];

it("lists each invite with when it was created", async () => {
  const { getByRole } = await render(<PendingInviteList invites={invites} onRevoke={vi.fn()} />);

  await expect.element(getByRole("listitem").getByText(`Created ${created}`)).toBeVisible();
});

it("revokes an invite", async () => {
  const onRevoke = vi.fn().mockResolvedValue(undefined);
  const { getByRole } = await render(<PendingInviteList invites={invites} onRevoke={onRevoke} />);

  await getByRole("button", { name: `Revoke invite link created ${created}` }).click();

  expect(onRevoke).toHaveBeenCalledWith("invite-1");
});

it("shows an error if revoking fails", async () => {
  const onRevoke = vi.fn().mockRejectedValue(new Error("Network error"));
  const { getByRole, getByText } = await render(
    <PendingInviteList invites={invites} onRevoke={onRevoke} />,
  );

  await getByRole("button", { name: /Revoke/ }).click();

  await expect.element(getByText("Couldn't revoke the link. Please try again.")).toBeVisible();
});

it("says when there are no invites", async () => {
  const { getByText } = await render(<PendingInviteList invites={[]} onRevoke={vi.fn()} />);

  await expect.element(getByText("No unused invite links.")).toBeVisible();
});
