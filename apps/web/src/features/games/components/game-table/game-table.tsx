import { Badge, EmptyState, Flex, HStack, Link, Text, VStack } from "@chakra-ui/react";
import ExtensionRoundedIcon from "@mui/icons-material/ExtensionRounded";
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";
import { Link as RouterLink } from "@tanstack/react-router";
import { createColumnHelper, tableFeatures, useTable } from "@tanstack/react-table";
import type { ReactNode } from "react";

import Table from "@/components/table";
import type { Game } from "@/features/games/api";
import { formatPlayers } from "@/features/games/format";
import { pluralize } from "@/utils/format";

import RowActions from "./row-actions";

interface GamesTableProps {
  emptyAction?: ReactNode;
  games: Game[];
}

function GameNameCell({ game }: { game: Game }) {
  return (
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
        {game.name.charAt(0).toUpperCase()}
      </Flex>
      <Link asChild fontWeight="medium" color="fg" _hover={{ color: "brand.fg" }}>
        <RouterLink to="/games/$gameId" params={{ gameId: game.id }}>
          {game.name}
        </RouterLink>
      </Link>
    </HStack>
  );
}

function PlayersCell({ game }: { game: Game }) {
  return (
    <HStack gap={1.5} color="fg.muted" fontSize="sm">
      <GroupsRoundedIcon fontSize="small" />
      <Text>{formatPlayers(game)}</Text>
    </HStack>
  );
}

function PlayCountBadge({ plays }: { plays: number }) {
  return (
    <Badge colorPalette={plays > 0 ? "brand" : "gray"} variant="subtle" size="md" rounded="full">
      {pluralize(plays, "play")}
    </Badge>
  );
}

function GamesEmptyState({ action }: { action?: ReactNode }) {
  return (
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
        {action}
      </EmptyState.Content>
    </EmptyState.Root>
  );
}

const features = tableFeatures({});
const columnHelper = createColumnHelper<typeof features, Game>();

const columns = columnHelper.columns([
  columnHelper.accessor("name", {
    header: () => "Game",
    cell: ({ row }) => <GameNameCell game={row.original} />,
  }),
  columnHelper.display({
    id: "players",
    header: () => "Players",
    cell: ({ row }) => <PlayersCell game={row.original} />,
  }),
  columnHelper.accessor("playCount", {
    header: () => "Plays",
    cell: ({ getValue }) => <PlayCountBadge plays={getValue()} />,
  }),
  columnHelper.display({
    id: "actions",
    header: () => <Text srOnly>Actions</Text>,
    cell: ({ row }) => <RowActions gameId={row.original.id} gameName={row.original.name} />,
  }),
]);

export default function GamesTable({ emptyAction, games }: GamesTableProps) {
  const instance = useTable({ features, data: games, columns });

  return <Table instance={instance} emptyState={<GamesEmptyState action={emptyAction} />} />;
}
