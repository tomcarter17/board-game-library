import { Heading, Stack } from "@chakra-ui/react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { getGroupDetailQuery, getGroupMembersQuery } from "@/api/groups";
import MemberList from "@/components/member-list";
import PageContainer from "@/components/page-container";
import { pluralize } from "@/utils/format";

export const Route = createFileRoute("/_authed/groups/$groupId")({
  component: GroupDetailPage,
  loader: ({ context, params: { groupId } }) =>
    Promise.all([
      context.queryClient.ensureQueryData(getGroupDetailQuery(groupId)),
      context.queryClient.ensureQueryData(getGroupMembersQuery(groupId)),
    ]),
});

function GroupDetailPage() {
  const { groupId } = Route.useParams();
  const { profile } = Route.useRouteContext();
  const { data: group } = useSuspenseQuery(getGroupDetailQuery(groupId));
  const { data: members } = useSuspenseQuery(getGroupMembersQuery(groupId));

  const breadcrumbs = [
    { title: "Groups", url: "/groups" },
    { title: group.name, url: `/groups/${groupId}` },
  ];

  return (
    <PageContainer
      breadcrumbs={breadcrumbs}
      title={group.name}
      description={pluralize(members.length, "member")}
    >
      <Stack as="section" gap={4} aria-labelledby="group-members-heading">
        <Heading as="h2" id="group-members-heading" size="lg">
          Members
        </Heading>
        <MemberList members={members} currentUsername={profile.username} />
      </Stack>
    </PageContainer>
  );
}
