import {
  chooseUsername,
  createGame,
  createGroup,
  createInviteLink,
  newUser,
  signUp,
} from "./helpers";
import { expect, test } from "./user-pool";

test("an invited player joins a group and sees the games shared with it", async ({
  browser,
  signedInAs,
}) => {
  const groupName = `Game night ${crypto.randomUUID().slice(0, 8)}`;

  // The owner creates a group and an invite link
  const { page: owner, user: ownerUser } = await signedInAs("inviteOwner");
  await createGroup(owner, groupName);
  const inviteLink = await createInviteLink(owner);

  // Someone without an account follows the link, signs up, and is brought back to join. A separate
  // context, so they don't share the owner's session
  const member = await (await browser.newContext()).newPage();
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

test("the owner hands a group over to another member", async ({ signedInAs }) => {
  const groupName = `Game night ${crypto.randomUUID().slice(0, 8)}`;
  const { page: owner } = await signedInAs("transferOwner");
  const { page: member, user: memberUser } = await signedInAs("transferMember");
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
  const { page: stranger } = await signedInAs("transferStranger");
  await stranger.goto(unusedLink);
  await expect(stranger.getByRole("button", { name: "Join group" })).toBeHidden();
  await expect(stranger.getByText("This invite link doesn't work")).toBeVisible();
});

test("the owner renames a group, and members see the new name", async ({ signedInAs }) => {
  const suffix = crypto.randomUUID().slice(0, 8);
  const oldName = `Game night ${suffix}`;
  const newName = `Board game club ${suffix}`;
  const { page: owner } = await signedInAs("renameOwner");
  const { page: member } = await signedInAs("renameMember");
  await createGroup(owner, oldName);
  await member.goto(await createInviteLink(owner));
  await member.getByRole("button", { name: "Join group" }).click();
  await expect(member.getByRole("heading", { name: oldName, level: 1 })).toBeVisible();

  // Only the owner can rename the group
  await expect(member.getByRole("button", { name: "Rename" })).toBeHidden();

  await owner.getByRole("button", { name: "Rename" }).click();
  const dialog = owner.getByRole("dialog", { name: "Rename group" });
  await dialog.getByLabel("Name").fill(newName);
  await dialog.getByRole("button", { name: "Save" }).click();
  await expect(dialog).toBeHidden();
  await expect(owner.getByRole("heading", { name: newName, level: 1 })).toBeVisible();

  // The member sees the new name on the group's page and in their groups
  await member.reload();
  await expect(member.getByRole("heading", { name: newName, level: 1 })).toBeVisible();
  await member
    .getByRole("navigation", { name: "breadcrumb" })
    .getByRole("link", { name: "Groups" })
    .click();
  await expect(member.getByRole("link", { name: newName })).toBeVisible();
  await expect(member.getByRole("link", { name: oldName })).toBeHidden();
});

test("a member leaves a group, and the owner deletes it by leaving last", async ({
  signedInAs,
}) => {
  const groupName = `Game night ${crypto.randomUUID().slice(0, 8)}`;
  const { page: owner } = await signedInAs("leaveOwner");
  const { page: member, user: memberUser } = await signedInAs("leaveMember");
  await createGroup(owner, groupName);
  await member.goto(await createInviteLink(owner));
  await member.getByRole("button", { name: "Join group" }).click();
  await expect(member.getByRole("heading", { name: groupName, level: 1 })).toBeVisible();

  // The member shares a game with the group
  await member.goto("/");
  await createGame(member, "Cascadia");
  await member.getByRole("link", { name: "Cascadia" }).click();
  const shareSwitch = member.getByRole("checkbox", { name: groupName });
  await member.getByText(groupName).click();
  await expect(shareSwitch).toBeChecked();
  await expect(shareSwitch).toBeEnabled();

  // The owner can't leave while the member is still in the group
  await owner.reload();
  await owner.getByRole("button", { name: "Leave group" }).click();
  const ownerDialog = owner.getByRole("alertdialog", { name: "Leave group" });
  await expect(ownerDialog.getByText("make another member the owner")).toBeVisible();
  await ownerDialog.getByRole("button", { name: "OK" }).click();
  await expect(ownerDialog).toBeHidden();

  // The member leaves, after confirming, and is taken back to their groups
  await member.getByRole("link", { name: "Groups" }).click();
  await member.getByRole("link", { name: groupName }).click();
  await member.getByRole("button", { name: "Leave group" }).click();
  const memberDialog = member.getByRole("alertdialog", { name: "Leave group" });
  await memberDialog.getByRole("button", { name: "Leave group" }).click();
  await expect(member.getByRole("heading", { name: "Groups", level: 1 })).toBeVisible();
  await expect(member.getByRole("link", { name: groupName })).toBeHidden();

  // Their game stays in their library, no longer shared
  await member.getByRole("link", { name: "Games" }).click();
  await member.getByRole("link", { name: "Cascadia" }).click();
  await expect(member.getByRole("checkbox", { name: groupName })).toBeHidden();

  // The owner no longer sees them or their game
  await owner.reload();
  await expect(
    owner.getByRole("region", { name: "Members" }).getByText(memberUser.username),
  ).toBeHidden();
  await expect(owner.getByRole("region", { name: "Library" }).getByText("Cascadia")).toBeHidden();

  // Now the only member, the owner leaves, which deletes the group
  await owner.getByRole("button", { name: "Leave group" }).click();
  await owner
    .getByRole("alertdialog", { name: "Leave group" })
    .getByRole("button", { name: "Leave and delete group" })
    .click();
  await expect(owner.getByRole("heading", { name: "Groups", level: 1 })).toBeVisible();
  await expect(owner.getByRole("link", { name: groupName })).toBeHidden();
});

test("the owner deletes a group that has other members", async ({ signedInAs }) => {
  const groupName = `Game night ${crypto.randomUUID().slice(0, 8)}`;
  const { page: owner } = await signedInAs("deleteOwner");
  const { page: member } = await signedInAs("deleteMember");
  await createGroup(owner, groupName);
  await member.goto(await createInviteLink(owner));
  await member.getByRole("button", { name: "Join group" }).click();
  await expect(member.getByRole("heading", { name: groupName, level: 1 })).toBeVisible();

  // The member shares a game with the group
  await member.goto("/");
  await createGame(member, "Cascadia");
  await member.getByRole("link", { name: "Cascadia" }).click();
  const shareSwitch = member.getByRole("checkbox", { name: groupName });
  await member.getByText(groupName).click();
  await expect(shareSwitch).toBeChecked();
  await expect(shareSwitch).toBeEnabled();

  // Only the owner can delete the group
  await member.goto("/groups");
  await member.getByRole("link", { name: groupName }).click();
  await expect(member.getByRole("button", { name: "Delete group" })).toBeHidden();

  // The owner deletes it, after confirming, and is taken back to their groups
  await owner.reload();
  await owner.getByRole("button", { name: "Delete group" }).click();
  const dialog = owner.getByRole("alertdialog", { name: "Delete group" });
  await expect(dialog.getByText("The 1 other member will lose access")).toBeVisible();
  await dialog.getByRole("button", { name: "Delete group" }).click();
  await expect(owner.getByRole("heading", { name: "Groups", level: 1 })).toBeVisible();
  await expect(owner.getByRole("link", { name: groupName })).toBeHidden();

  // The member can no longer see it, and their game stays in their library, no longer shared
  await member.goto("/groups");
  await expect(member.getByRole("link", { name: groupName })).toBeHidden();
  await member.goto("/");
  await member.getByRole("link", { name: "Cascadia" }).click();
  await expect(member.getByRole("heading", { name: "Cascadia", level: 1 })).toBeVisible();
  await expect(member.getByRole("checkbox", { name: groupName })).toBeHidden();
});
