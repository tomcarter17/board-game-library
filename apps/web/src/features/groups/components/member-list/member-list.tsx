import type { GroupMember } from "@board-game-library/data";
import { Avatar, Badge, Button, Card, HStack, Stack, StackSeparator, Text } from "@chakra-ui/react";

interface MemberListProps {
  // Marks the signed-in user's own row. Usernames are unique, ignoring case
  currentUsername?: string;
  members: GroupMember[];
  // Shows a "Make owner" button on every other member's row. Only pass this to the group's owner
  onMakeOwner?: (member: GroupMember) => void;
}

const joinedDate = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });

interface MemberRowProps {
  member: GroupMember;
  isCurrentUser: boolean;
  onMakeOwner?: (member: GroupMember) => void;
}

function MemberRow({ member, isCurrentUser, onMakeOwner }: MemberRowProps) {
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
      {onMakeOwner && member.role !== "owner" && (
        <Button
          aria-label={`Make ${member.username} the owner`}
          size="sm"
          variant="outline"
          marginStart="auto"
          onClick={() => onMakeOwner(member)}
        >
          Make owner
        </Button>
      )}
    </HStack>
  );
}

export default function MemberList({ currentUsername, members, onMakeOwner }: MemberListProps) {
  return (
    <Card.Root variant="outline" rounded="xl" shadow="xs" overflow="hidden">
      <Stack as="ul" gap={0} listStyleType="none" separator={<StackSeparator />}>
        {members.map((member) => (
          <MemberRow
            key={member.id}
            member={member}
            isCurrentUser={member.username.toLowerCase() === currentUsername?.toLowerCase()}
            onMakeOwner={onMakeOwner}
          />
        ))}
      </Stack>
    </Card.Root>
  );
}
