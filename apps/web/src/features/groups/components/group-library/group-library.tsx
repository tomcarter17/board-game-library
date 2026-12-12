import {
  Card,
  EmptyState,
  Flex,
  HStack,
  Link,
  Stack,
  StackSeparator,
  Text,
  VStack,
} from "@chakra-ui/react";
import ExtensionRoundedIcon from "@mui/icons-material/ExtensionRounded";
import { Link as RouterLink } from "@tanstack/react-router";

import { formatPlayers } from "@/features/games/format";
import type { GroupGame } from "@/features/groups/api";

interface GroupLibraryProps {
  // Marks the signed-in user's own games, which link to their pages. Usernames are unique,
  // ignoring case
  currentUsername?: string;
  games: GroupGame[];
}

function GroupGameRow({ game, isOwn }: { game: GroupGame; isOwn: boolean }) {
  return (
    <HStack as="li" gap={3} paddingX={5} paddingY={4}>
      <Flex
        aria-hidden
        align="center"
        justify="center"
        boxSize={9}
        flexShrink={0}
        rounded="lg"
        bg="brand.subtle"
        color="brand.fg"
        fontWeight="semibold"
        fontSize="sm"
      >
        {game.name.charAt(0).toUpperCase()}
      </Flex>
      <Stack gap={0} minWidth={0}>
        {/* Only the owner can open a game's page */}
        {isOwn ? (
          <Link asChild fontWeight="medium" color="fg" _hover={{ color: "brand.fg" }} truncate>
            <RouterLink to="/games/$gameId" params={{ gameId: game.id }}>
              {game.name}
            </RouterLink>
          </Link>
        ) : (
          <Text fontWeight="medium" truncate>
            {game.name}
          </Text>
        )}
        <Text fontSize="sm" color="fg.muted">
          {formatPlayers(game)}
        </Text>
      </Stack>
      <Text fontSize="sm" color="fg.muted" marginStart="auto" flexShrink={0}>
        {isOwn ? "Yours" : game.owner.username}
      </Text>
    </HStack>
  );
}

function LibraryEmptyState() {
  return (
    <Card.Root variant="outline" rounded="xl" shadow="xs">
      <EmptyState.Root paddingY={12}>
        <EmptyState.Content>
          <EmptyState.Indicator color="brand.fg" fontSize="4xl">
            <ExtensionRoundedIcon fontSize="inherit" />
          </EmptyState.Indicator>
          <VStack textAlign="center">
            <EmptyState.Title>No games shared yet</EmptyState.Title>
            <EmptyState.Description>
              Members can share games from their library on each game's page.
            </EmptyState.Description>
          </VStack>
        </EmptyState.Content>
      </EmptyState.Root>
    </Card.Root>
  );
}

// Every game the group's members have shared with it, with who owns each
export default function GroupLibrary({ currentUsername, games }: GroupLibraryProps) {
  if (games.length === 0) {
    return <LibraryEmptyState />;
  }

  return (
    <Card.Root variant="outline" rounded="xl" shadow="xs" overflow="hidden">
      <Stack as="ul" gap={0} listStyleType="none" separator={<StackSeparator />}>
        {games.map((game) => (
          <GroupGameRow
            key={game.id}
            game={game}
            isOwn={game.owner.username.toLowerCase() === currentUsername?.toLowerCase()}
          />
        ))}
      </Stack>
    </Card.Root>
  );
}
