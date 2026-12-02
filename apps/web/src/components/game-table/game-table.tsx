import type { Game } from "@board-game-library/contracts";
import { Badge, EmptyState, Flex, HStack, Link, Text, VStack } from "@chakra-ui/react";
import ExtensionRoundedIcon from "@mui/icons-material/ExtensionRounded";
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";
import { Link as RouterLink } from "@tanstack/react-router";
import { createColumnHelper, tableFeatures, useTable } from "@tanstack/react-table";
import type { ReactNode } from "react";

import Table from "../table";
import RowActions from "./row-actions";

interface GamesTableProps {
  emptyAction?: ReactNode;
  games: Game[];
}

const features = tableFeatures({});
const columnHelper = createColumnHelper<typeof features, Game>();

export function formatPlayers({ minimumPlayers, maximumPlayers }: Game) {
  if (minimumPlayers === maximumPlayers) {
    return `${minimumPlayers} ${minimumPlayers === 1 ? "player" : "players"}`;
  }

  return `${minimumPlayers}–${maximumPlayers} players`;
}

const columns = columnHelper.columns([
  columnHelper.accessor("name", {
    header: () => "Game",
    cell: ({ row }) => (
      <HStack gap={3}>
        <Flex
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
          {row.original.name.charAt(0).toUpperCase()}
        </Flex>
        <Link asChild fontWeight="medium" color="fg" _hover={{ color: "brand.fg" }}>
          <RouterLink to="/games/$gameId" params={{ gameId: row.original.id }}>
            {row.original.name}
          </RouterLink>
        </Link>
      </HStack>
    ),
  }),
  columnHelper.display({
    id: "players",
    header: () => "Players",
    cell: ({ row }) => (
      <HStack gap={1.5} color="fg.muted" fontSize="sm">
        <GroupsRoundedIcon fontSize="small" />
        <Text>{formatPlayers(row.original)}</Text>
      </HStack>
    ),
  }),
  columnHelper.accessor("playCount", {
    header: () => "Plays",
    cell: ({ getValue }) => {
      const plays = getValue();

      return (
        <Badge
          colorPalette={plays > 0 ? "brand" : "gray"}
          variant="subtle"
          size="md"
          rounded="full"
        >
          {plays} {plays === 1 ? "play" : "plays"}
        </Badge>
      );
    },
  }),
  columnHelper.display({
    id: "actions",
    header: () => <Text srOnly>Actions</Text>,
    cell: ({ row }) => <RowActions gameId={row.original.id} gameName={row.original.name} />,
  }),
]);

export default function GamesTable({ emptyAction, games }: GamesTableProps) {
  const instance = useTable({
    features,
    data: games,
    columns,
  });

  return (
    <Table
      instance={instance}
      emptyState={
        <EmptyState.Root paddingY={16}>
          <EmptyState.Content>
            <EmptyState.Indicator color="brand.fg" fontSize="4xl">
              <ExtensionRoundedIcon fontSize="inherit" />
            </EmptyState.Indicator>
            <VStack textAlign="center">
              <EmptyState.Title>No games yet</EmptyState.Title>
              <EmptyState.Description>
                Add your first game to start building your library.
              </EmptyState.Description>
            </VStack>
            {emptyAction}
          </EmptyState.Content>
        </EmptyState.Root>
      }
    />
  );
}
