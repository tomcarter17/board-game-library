import type { Group } from "@board-game-library/data";
import {
  Badge,
  Card,
  EmptyState,
  Flex,
  HStack,
  LinkOverlay,
  SimpleGrid,
  Text,
  VStack,
} from "@chakra-ui/react";
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";
import { Link as RouterLink } from "@tanstack/react-router";
import type { ReactNode } from "react";

interface GroupListProps {
  emptyAction?: ReactNode;
  groups: Group[];
}

const createdDate = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });

function GroupCard({ group }: { group: Group }) {
  return (
    // Positioned so the name's LinkOverlay stretches over the whole card
    <Card.Root
      as="li"
      position="relative"
      variant="outline"
      rounded="xl"
      shadow="xs"
      _hover={{ shadow: "sm" }}
    >
      <Card.Body padding={5}>
        <HStack gap={3} align="flex-start">
          <Flex
            aria-hidden
            align="center"
            justify="center"
            boxSize={10}
            flexShrink={0}
            rounded="lg"
            bg="brand.subtle"
            color="brand.fg"
            fontWeight="semibold"
          >
            {group.name.charAt(0).toUpperCase()}
          </Flex>
          <VStack align="flex-start" gap={1} minWidth={0}>
            <Text as="h2" fontWeight="semibold" truncate maxWidth="full">
              <LinkOverlay asChild _hover={{ color: "brand.fg" }}>
                <RouterLink to="/groups/$groupId" params={{ groupId: group.id }}>
                  {group.name}
                </RouterLink>
              </LinkOverlay>
            </Text>
            <Text fontSize="sm" color="fg.muted">
              Created {createdDate.format(new Date(group.createdAt))}
            </Text>
          </VStack>
          {group.role === "owner" && (
            <Badge colorPalette="brand" variant="subtle" rounded="full" marginStart="auto">
              Owner
            </Badge>
          )}
        </HStack>
      </Card.Body>
    </Card.Root>
  );
}

function GroupsEmptyState({ action }: { action?: ReactNode }) {
  return (
    <Card.Root variant="outline" rounded="xl" shadow="xs">
      <EmptyState.Root paddingY={16}>
        <EmptyState.Content>
          <EmptyState.Indicator color="brand.fg" fontSize="4xl">
            <GroupsRoundedIcon fontSize="inherit" />
          </EmptyState.Indicator>
          <VStack textAlign="center">
            <EmptyState.Title>No groups yet</EmptyState.Title>
            <EmptyState.Description>
              Create a group for the people you play with.
            </EmptyState.Description>
          </VStack>
          {action}
        </EmptyState.Content>
      </EmptyState.Root>
    </Card.Root>
  );
}

export default function GroupList({ emptyAction, groups }: GroupListProps) {
  if (groups.length === 0) {
    return <GroupsEmptyState action={emptyAction} />;
  }

  return (
    <SimpleGrid as="ul" columns={{ base: 1, sm: 2, lg: 3 }} gap={4} listStyleType="none">
      {groups.map((group) => (
        <GroupCard key={group.id} group={group} />
      ))}
    </SimpleGrid>
  );
}
