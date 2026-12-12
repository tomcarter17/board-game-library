import { Heading, Stack, Text } from "@chakra-ui/react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import {
  getGroupDetailQuery,
  getGroupGamesQuery,
  getGroupInvitesQuery,
  getGroupMembersQuery,
  getInviteUrl,
  useCreateInvite,
  useRevokeInvite,
} from "@/api/groups";
import GroupLibrary from "@/components/group-library";
import InviteModal from "@/components/invite-modal";
import MemberList from "@/components/member-list";
import PageContainer from "@/components/page-container";
import PendingInviteList from "@/components/pending-invite-list";
import { pluralize } from "@/utils/format";

export const Route = createFileRoute("/_authed/groups/$groupId")({
  component: GroupDetailPage,
  loader: async ({ context, params: { groupId } }) => {
    const [group] = await Promise.all([
      context.queryClient.query({ ...getGroupDetailQuery(groupId), staleTime: "static" }),
      context.queryClient.query({ ...getGroupMembersQuery(groupId), staleTime: "static" }),
      context.queryClient.query({ ...getGroupGamesQuery(groupId), staleTime: "static" }),
    ]);

    // Only the owner can see invites
    if (group.role === "owner") {
      await context.queryClient.query({ ...getGroupInvitesQuery(groupId), staleTime: "static" });
    }
  },
});

function OwnerInviteModal({ groupId, groupName }: { groupId: string; groupName: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const { mutateAsync: createInvite } = useCreateInvite(groupId);

  const onCreateLink = async () => getInviteUrl((await createInvite()).token);

  return (
    <InviteModal
      groupName={groupName}
      isOpen={isOpen}
      onChangeOpen={({ open }) => setIsOpen(open)}
      onCreateLink={onCreateLink}
    />
  );
}

function PendingInvites({ groupId }: { groupId: string }) {
  const { data: invites } = useSuspenseQuery(getGroupInvitesQuery(groupId));
  const { mutateAsync: revokeInvite } = useRevokeInvite(groupId);

  return (
    <Stack as="section" gap={4} aria-labelledby="group-invites-heading">
      <Stack gap={1}>
        <Heading as="h2" id="group-invites-heading" size="lg">
          Invite links
        </Heading>
        <Text color="fg.muted" fontSize="sm">
          Links you've created that haven't been used yet. Only you can see these.
        </Text>
      </Stack>
      <PendingInviteList
        invites={invites}
        onRevoke={async (inviteId) => {
          await revokeInvite(inviteId);
        }}
      />
    </Stack>
  );
}

function GroupDetailPage() {
  const { groupId } = Route.useParams();
  const { profile } = Route.useRouteContext();
  const { data: group } = useSuspenseQuery(getGroupDetailQuery(groupId));
  const { data: members } = useSuspenseQuery(getGroupMembersQuery(groupId));
  const { data: games } = useSuspenseQuery(getGroupGamesQuery(groupId));

  const breadcrumbs = [
    { title: "Groups", url: "/groups" },
    { title: group.name, url: `/groups/${groupId}` },
  ];
  const isOwner = group.role === "owner";

  return (
    <PageContainer
      breadcrumbs={breadcrumbs}
      title={group.name}
      description={pluralize(members.length, "member")}
      actions={isOwner && <OwnerInviteModal groupId={groupId} groupName={group.name} />}
    >
      <Stack as="section" gap={4} aria-labelledby="group-library-heading">
        <Stack gap={1}>
          <Heading as="h2" id="group-library-heading" size="lg">
            Library
          </Heading>
          <Text color="fg.muted" fontSize="sm">
            Games members have shared with the group. To share one of yours, open it from your
            games.
          </Text>
        </Stack>
        <GroupLibrary games={games} currentUsername={profile.username} />
      </Stack>
      <Stack as="section" gap={4} aria-labelledby="group-members-heading">
        <Heading as="h2" id="group-members-heading" size="lg">
          Members
        </Heading>
        <MemberList members={members} currentUsername={profile.username} />
      </Stack>
      {isOwner && <PendingInvites groupId={groupId} />}
    </PageContainer>
  );
}
