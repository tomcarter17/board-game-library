import {
  type CreateGroupRequest,
  getGroupListQuery,
  useCreateGroup,
} from "@board-game-library/data";
import { GroupList } from "@board-game-library/ui";
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";

import PageContainer from "@/components/page-container";
import CreateGroupModal from "@/features/groups/components/create-group-modal";

export const Route = createFileRoute("/_authed/groups/")({
  component: GroupListPage,
  loader: ({ context }) =>
    context.queryClient.query({ ...getGroupListQuery(), staleTime: "static" }),
});

function GroupListPage() {
  const { data: groups } = useSuspenseQuery(getGroupListQuery());
  const { mutateAsync: createGroup } = useCreateGroup();
  const [createModalOpen, setCreateModalOpen] = useState(false);

  const onConfirm = async (value: CreateGroupRequest) => {
    await createGroup(value);
    setCreateModalOpen(false);
  };

  // Shown in the page header once there are groups, otherwise in the empty state
  const createGroupModal = (
    <CreateGroupModal
      isOpen={createModalOpen}
      onChangeOpen={setCreateModalOpen}
      onConfirm={onConfirm}
    />
  );
  const hasGroups = groups.length > 0;

  return (
    <PageContainer
      breadcrumbs={[{ title: "Groups", url: "/groups" }]}
      title="Groups"
      description="The groups you play with."
      actions={hasGroups && createGroupModal}
    >
      <GroupList
        groups={groups}
        emptyIcon={<GroupsRoundedIcon className="text-brand-fg" fontSize="large" />}
        emptyAction={createGroupModal}
        renderGroupLink={(group, name) => (
          // The ::after makes the whole card a link
          <Link
            className="hover:text-brand-fg after:absolute after:inset-0 after:rounded-xl"
            to="/groups/$groupId"
            params={{ groupId: group.id }}
          >
            {name}
          </Link>
        )}
      />
    </PageContainer>
  );
}
