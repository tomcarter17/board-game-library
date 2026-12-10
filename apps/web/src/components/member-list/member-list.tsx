import { Avatar, Badge, Card, HStack, Stack, StackSeparator, Text } from "@chakra-ui/react";

import type { GroupMember } from "@/api/groups";

interface MemberListProps {
  // Marks the signed-in user's own row. Usernames are unique, ignoring case
  currentUsername?: string;
  members: GroupMember[];
}

const joinedDate = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });

function MemberRow({ member, isCurrentUser }: { member: GroupMember; isCurrentUser: boolean }) {
  return (
    <HStack as="li" gap={3} paddingX={5} paddingY={4}>
      <Avatar.Root size="sm" colorPalette="brand" variant="subtle">
        <Avatar.Fallback name={member.username} />
      </Avatar.Root>
      <Stack gap={0} minWidth={0}>
        <Text fontWeight="medium" truncate>
          {member.username}
          {isCurrentUser && (
            <Text as="span" color="fg.muted" fontWeight="normal">
              {" "}
              (you)
            </Text>
          )}
        </Text>
        <Text fontSize="sm" color="fg.muted">
          Joined {joinedDate.format(new Date(member.joinedAt))}
        </Text>
      </Stack>
      {member.role === "owner" && (
        <Badge colorPalette="brand" variant="subtle" rounded="full" marginStart="auto">
          Owner
        </Badge>
      )}
    </HStack>
  );
}

export default function MemberList({ currentUsername, members }: MemberListProps) {
  return (
    <Card.Root variant="outline" rounded="xl" shadow="xs" overflow="hidden">
      <Stack as="ul" gap={0} listStyleType="none" separator={<StackSeparator />}>
        {members.map((member) => (
          <MemberRow
            key={member.id}
            member={member}
            isCurrentUser={member.username.toLowerCase() === currentUsername?.toLowerCase()}
          />
        ))}
      </Stack>
    </Card.Root>
  );
}
