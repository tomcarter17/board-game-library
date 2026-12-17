import {
  type CreateGroupRequest,
  getGroupListQuery,
  useCreateGroup,
} from "@board-game-library/data";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import PageContainer from "@/components/page-container";
import CreateGroupModal from "@/features/groups/components/create-group-modal";
import GroupList from "@/features/groups/components/group-list";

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
      onChangeOpen={({ open }) => setCreateModalOpen(open)}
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
      <GroupList groups={groups} emptyAction={!hasGroups && createGroupModal} />
    </PageContainer>
  );
}
