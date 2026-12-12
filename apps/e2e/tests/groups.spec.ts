import { expect, test } from "@playwright/test";

import { chooseUsername, createGame, newUser, signUp, signUpNewUser } from "./helpers";

test("an invited player joins a group and sees the games shared with it", async ({ browser }) => {
  // Separate contexts, so the two users have separate sessions
  const owner = await (await browser.newContext()).newPage();
  const member = await (await browser.newContext()).newPage();
  const groupName = `Game night ${crypto.randomUUID().slice(0, 8)}`;

  // The owner creates a group and an invite link
  const ownerUser = await signUpNewUser(owner);
  await owner.getByRole("link", { name: "Groups" }).click();
  await owner.getByRole("button", { name: "Create group" }).click();
  const createDialog = owner.getByRole("dialog", { name: "Create group" });
  await createDialog.getByLabel("Name").fill(groupName);
  await createDialog.getByRole("button", { name: "Create" }).click();
  await owner.getByRole("link", { name: groupName }).click();
  await expect(owner.getByRole("heading", { name: groupName, level: 1 })).toBeVisible();

  await owner.getByRole("button", { name: "Invite people" }).click();
  const inviteDialog = owner.getByRole("dialog", { name: "Invite people" });
  await inviteDialog.getByRole("button", { name: "Create link" }).click();
  const inviteLink = await inviteDialog.getByRole("textbox", { name: "Invite link" }).inputValue();
  expect(inviteLink).toMatch(/\/join\/\S+$/);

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
