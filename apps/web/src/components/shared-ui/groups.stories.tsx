import {
  GroupLibrary,
  GroupList,
  JoinGroupCard,
  MemberList,
  PendingInvites,
} from "@board-game-library/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";

// The content of the groups pages, from packages/ui
const meta = {
  title: "Shared UI/Groups",
  tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const createdAt = "2026-12-01T00:00:00.000Z";
const slowly = () =>
  new Promise<undefined>((resolve) => setTimeout(() => resolve(undefined), 1000));
const link = (text: ReactNode) => <a href="/">{text}</a>;

export const Groups: Story = {
  render: () => (
    <GroupList
      emptyIcon={null}
      groups={[
        { id: "1", name: "Family", role: "owner", createdAt, updatedAt: createdAt },
        { id: "2", name: "Friday game night", role: "member", createdAt, updatedAt: createdAt },
      ]}
      renderGroupLink={(_group, name) => link(name)}
    />
  ),
};

export const NoGroups: Story = {
  render: () => (
    <GroupList emptyIcon={null} groups={[]} renderGroupLink={(_g, name) => link(name)} />
  ),
};

export const Library: Story = {
  render: () => (
    <GroupLibrary
      currentUsername="bob"
      emptyIcon={null}
      games={[
        {
          id: "1",
          name: "Azul",
          minimumPlayers: 2,
          maximumPlayers: 4,
          owner: { id: "a", username: "alice" },
          sharedAt: createdAt,
        },
        {
          id: "2",
          name: "Twilight Imperium: Fourth Edition",
          minimumPlayers: 3,
          maximumPlayers: 6,
          owner: { id: "b", username: "bob" },
          sharedAt: createdAt,
        },
      ]}
      renderGameLink={(_game, name) => link(name)}
    />
  ),
};

export const EmptyLibrary: Story = {
  render: () => (
    <GroupLibrary
      currentUsername="bob"
      emptyIcon={null}
      games={[]}
      renderGameLink={(_game, name) => link(name)}
    />
  ),
};

export const MembersAsOwner: Story = {
  render: () => (
    <MemberList
      currentUsername="alice"
      members={[
        { id: "1", username: "alice", role: "owner", joinedAt: createdAt },
        { id: "2", username: "Dave_the_meeple", role: "member", joinedAt: createdAt },
      ]}
      onMakeOwner={() => {}}
    />
  ),
};

export const Invites: Story = {
  render: () => (
    <PendingInvites
      icon={null}
      invites={[
        { id: "1", createdAt },
        { id: "2", createdAt },
      ]}
      onRevoke={slowly}
    />
  ),
};

const preview = {
  group: { id: "1", name: "Friday game night" },
  memberCount: 4,
  invitedBy: { id: "alice", username: "alice" },
  isMember: false,
};
const cardProps = {
  onJoin: slowly,
  invalidIcon: null,
  groupsLink: link("Go to your groups"),
  renderGroupLink: () => link("Go to group"),
};

export const Join: Story = {
  render: () => <JoinGroupCard preview={preview} {...cardProps} />,
};

export const JoinAsMember: Story = {
  render: () => <JoinGroupCard preview={{ ...preview, isMember: true }} {...cardProps} />,
};

export const InvalidInvite: Story = {
  render: () => <JoinGroupCard preview={null} {...cardProps} />,
};
