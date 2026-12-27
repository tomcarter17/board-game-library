import {
  type GroupMember,
  getGroupDetailQuery,
  getGroupGamesQuery,
  getGroupInvitesQuery,
  getGroupMembersQuery,
  getInviteUrl,
  useCreateInvite,
  useDeleteGroup,
  useLeaveGroup,
  useRenameGroup,
  useRevokeInvite,
  useTransferOwnership,
  pluralize,
} from "@board-game-library/data";
import { GroupLibrary, MemberList, PendingInvites } from "@board-game-library/ui";
import ExtensionRoundedIcon from "@mui/icons-material/ExtensionRounded";
import LinkRoundedIcon from "@mui/icons-material/LinkRounded";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";

import PageContainer from "@/components/page-container";
import DeleteGroupModal from "@/features/groups/components/delete-group-modal";
import InviteModal from "@/features/groups/components/invite-modal";
import LeaveGroupModal from "@/features/groups/components/leave-group-modal";
import RenameGroupModal from "@/features/groups/components/rename-group-modal";
import TransferOwnershipModal from "@/features/groups/components/transfer-ownership-modal";
import { orNotFound } from "@/utils/or-not-found";

export const Route = createFileRoute("/_authed/groups/$groupId")({
  component: GroupDetailPage,
  loader: async ({ context, params: { groupId } }) => {
    const [group] = await orNotFound(
      Promise.all([
        context.queryClient.query({ ...getGroupDetailQuery(groupId), staleTime: "static" }),
        context.queryClient.query({ ...getGroupMembersQuery(groupId), staleTime: "static" }),
        context.queryClient.query({ ...getGroupGamesQuery(groupId), staleTime: "static" }),
      ]),
    );

    // Only the owner can see invites
    if (group.role === "owner") {
      await context.queryClient.query({ ...getGroupInvitesQuery(groupId), staleTime: "static" });
    }
  },
});

function OwnerInviteModal({ groupId, groupName }: { groupId: string; groupName: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const { mutateAsync: createInvite } = useCreateInvite(groupId);

  const onCreateLink = async () =>
    getInviteUrl((await createInvite()).token, window.location.origin);

  return (
    <InviteModal
      groupName={groupName}
      isOpen={isOpen}
      onChangeOpen={setIsOpen}
      onCreateLink={onCreateLink}
    />
  );
}

function OwnerRenameModal({ groupId, groupName }: { groupId: string; groupName: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const { mutateAsync: renameGroup } = useRenameGroup(groupId);

  return (
    <RenameGroupModal
      groupName={groupName}
      isOpen={isOpen}
      onChangeOpen={setIsOpen}
      onConfirm={async (input) => {
        await renameGroup(input);
        setIsOpen(false);
      }}
    />
  );
}

function LeaveGroup({
  groupId,
  groupName,
  isOwner,
  isLastMember,
}: {
  groupId: string;
  groupName: string;
  isOwner: boolean;
  isLastMember: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = Route.useNavigate();
  const { mutateAsync: leaveGroup } = useLeaveGroup(groupId, () =>
    navigate({ to: "/groups", replace: true }),
  );

  return (
    <LeaveGroupModal
      groupName={groupName}
      isOwner={isOwner}
      isLastMember={isLastMember}
      isOpen={isOpen}
      onChangeOpen={setIsOpen}
      onConfirm={leaveGroup}
    />
  );
}

function OwnerDeleteModal({
  groupId,
  groupName,
  memberCount,
}: {
  groupId: string;
  groupName: string;
  memberCount: number;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = Route.useNavigate();
  const { mutateAsync: deleteGroup } = useDeleteGroup(groupId, () =>
    navigate({ to: "/groups", replace: true }),
  );

  return (
    <DeleteGroupModal
      groupName={groupName}
      memberCount={memberCount}
      isOpen={isOpen}
      onChangeOpen={setIsOpen}
      onConfirm={deleteGroup}
    />
  );
}

function OwnerInvites({ groupId }: { groupId: string }) {
  const { data: invites } = useSuspenseQuery(getGroupInvitesQuery(groupId));
  const { mutateAsync: revokeInvite } = useRevokeInvite(groupId);

  return (
    <PendingInvites
      icon={<LinkRoundedIcon fontSize="small" />}
      invites={invites}
      onRevoke={revokeInvite}
    />
  );
}

function Members({
  groupId,
  groupName,
  isOwner,
  currentUsername,
}: {
  groupId: string;
  groupName: string;
  isOwner: boolean;
  currentUsername: string;
}) {
  const { data: members } = useSuspenseQuery(getGroupMembersQuery(groupId));
  const { mutateAsync: transferOwnership } = useTransferOwnership(groupId);
  // Kept after the dialog closes, so its text doesn't change while it animates out
  const [newOwner, setNewOwner] = useState<GroupMember>();
  const [isConfirming, setIsConfirming] = useState(false);

  return (
    <>
      <MemberList
        members={members}
        currentUsername={currentUsername}
        onMakeOwner={
          isOwner
            ? (member) => {
                setNewOwner(member);
                setIsConfirming(true);
              }
            : undefined
        }
      />
      {newOwner && (
        <TransferOwnershipModal
          groupName={groupName}
          newOwnerUsername={newOwner.username}
          isOpen={isConfirming}
          onChangeOpen={setIsConfirming}
          onConfirm={async () => {
            await transferOwnership(newOwner.id);
            setIsConfirming(false);
          }}
        />
      )}
    </>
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
      actions={
        <div className="flex flex-wrap gap-3">
          <LeaveGroup
            groupId={groupId}
            groupName={group.name}
            isOwner={isOwner}
            isLastMember={members.length === 1}
          />
          {isOwner && <OwnerRenameModal groupId={groupId} groupName={group.name} />}
          {isOwner && (
            <OwnerDeleteModal
              groupId={groupId}
              groupName={group.name}
              memberCount={members.length}
            />
          )}
          {isOwner && <OwnerInviteModal groupId={groupId} groupName={group.name} />}
        </div>
      }
    >
      <GroupLibrary
        games={games}
        currentUsername={profile.username}
        emptyIcon={<ExtensionRoundedIcon className="text-brand-fg" fontSize="large" />}
        renderGameLink={(game, name) => (
          <Link to="/games/$gameId" params={{ gameId: game.id }}>
            {name}
          </Link>
        )}
      />
      <Members
        groupId={groupId}
        groupName={group.name}
        isOwner={isOwner}
        currentUsername={profile.username}
      />
      {isOwner && <OwnerInvites groupId={groupId} />}
    </PageContainer>
  );
}
