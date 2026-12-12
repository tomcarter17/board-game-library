import { expect, test } from "@playwright/test";

import {
  chooseUsername,
  createGame,
  createGroup,
  createInviteLink,
  newUser,
  signUp,
  signUpNewUser,
} from "./helpers";

test("an invited player joins a group and sees the games shared with it", async ({ browser }) => {
  // Separate contexts, so the two users have separate sessions
  const owner = await (await browser.newContext()).newPage();
  const member = await (await browser.newContext()).newPage();
  const groupName = `Game night ${crypto.randomUUID().slice(0, 8)}`;

  // The owner creates a group and an invite link
  const ownerUser = await signUpNewUser(owner);
  await createGroup(owner, groupName);
  const inviteLink = await createInviteLink(owner);

  // Someone without an account follows the link, signs up, and is brought back to join
  const memberUser = newUser();
  await member.goto(inviteLink);
  await member.getByRole("link", { name: "Create an account" }).click();
  await signUp(member, memberUser);
  await chooseUsername(member, memberUser);
  await expect(member.getByText(`${ownerUser.username} invited you to join`)).toBeVisible();
  await member.getByRole("button", { name: "Join group" }).click();

  await expect(member.getByRole("heading", { name: groupName, level: 1 })).toBeVisible();
  const members = member.getByRole("region", { name: "Members" });
  await expect(members.getByText(ownerUser.username)).toBeVisible();
  await expect(members.getByText(memberUser.username)).toBeVisible();

  // The owner adds a game and shares it with the group
  await owner.goto("/");
  await createGame(owner, "Cascadia");
  await owner.getByRole("link", { name: "Cascadia" }).click();
  const shareSwitch = owner.getByRole("checkbox", { name: groupName });
  await owner.getByText(groupName).click();
  await expect(shareSwitch).toBeChecked();
  // Wait for the share to be saved: the switch is disabled while it's in flight
  await expect(shareSwitch).toBeEnabled();

  // The member sees it in the group's library, with who owns it
  await member.reload();
  const library = member.getByRole("region", { name: "Library" });
  await expect(library.getByText("Cascadia")).toBeVisible();
  await expect(library.getByText(ownerUser.username)).toBeVisible();
});

test("the owner hands a group over to another member", async ({ browser }) => {
  const owner = await (await browser.newContext()).newPage();
  const member = await (await browser.newContext()).newPage();
  const groupName = `Game night ${crypto.randomUUID().slice(0, 8)}`;

  await signUpNewUser(owner);
  const memberUser = await signUpNewUser(member);
  await createGroup(owner, groupName);
  await member.goto(await createInviteLink(owner));
  await member.getByRole("button", { name: "Join group" }).click();
  await expect(member.getByRole("heading", { name: groupName, level: 1 })).toBeVisible();
  // A second link, left unused, which should stop working once ownership is handed over
  const unusedLink = await createInviteLink(owner);

  // The owner makes the member the owner, after confirming. Reload to see the new member
  await owner.reload();
  await owner.getByRole("button", { name: `Make ${memberUser.username} the owner` }).click();
  const confirmDialog = owner.getByRole("alertdialog", { name: "Transfer ownership" });
  await expect(confirmDialog.getByText(`Make ${memberUser.username} the owner`)).toBeVisible();
  await confirmDialog.getByRole("button", { name: "Transfer ownership" }).click();
  await expect(confirmDialog).toBeHidden();

  // The old owner is now an ordinary member: no owner actions or invite links
  const ownerMembers = owner.getByRole("region", { name: "Members" });
  await expect(
    ownerMembers.getByRole("listitem").filter({ hasText: memberUser.username }).getByText("Owner"),
  ).toBeVisible();
  await expect(owner.getByRole("button", { name: /Make .* the owner/ })).toHaveCount(0);
  await expect(owner.getByRole("button", { name: "Invite people" })).toBeHidden();
  await expect(owner.getByRole("region", { name: "Invite links" })).toBeHidden();

  // The new owner can now invite people
  await member.reload();
  await expect(member.getByRole("button", { name: "Invite people" })).toBeVisible();

  // The old owner's unused link no longer works
  const stranger = await (await browser.newContext()).newPage();
  await signUpNewUser(stranger);
  await stranger.goto(unusedLink);
  await expect(stranger.getByRole("button", { name: "Join group" })).toBeHidden();
  await expect(stranger.getByText("This invite link doesn't work")).toBeVisible();
});
