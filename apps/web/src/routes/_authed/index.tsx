import { Badge, Card, Heading, HStack, SimpleGrid } from "@chakra-ui/react";
import EmojiEventsRoundedIcon from "@mui/icons-material/EmojiEventsRounded";
import ExtensionRoundedIcon from "@mui/icons-material/ExtensionRounded";
import ReplayRoundedIcon from "@mui/icons-material/ReplayRounded";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { type ReactNode, useState } from "react";

import { type CreateGameRequest, type Game, getGameListQuery, useCreateGame } from "@/api/games";
import type { Breadcrumb } from "@/components/breadcrumbs";
import CreateGameModal from "@/components/create-game-modal";
import GamesTable from "@/components/game-table/game-table";
import PageContainer from "@/components/page-container";
import StatCard from "@/components/stat-card";
import { pluralize } from "@/utils/format";
import { getLibraryStats } from "@/utils/library-stats";

export const Route = createFileRoute("/_authed/")({
  component: GameListPage,
  loader: ({ context }) =>
    context.queryClient.query({ ...getGameListQuery(), staleTime: "static" }),
});

const breadcrumbs: Breadcrumb[] = [{ title: "Games", url: "/" }];

function LibraryStats({ games }: { games: Game[] }) {
  const { gameCount, totalPlays, mostPlayed } = getLibraryStats(games);

  return (
    <SimpleGrid columns={{ base: 1, sm: 3 }} gap={4}>
      <StatCard icon={ExtensionRoundedIcon} label="Games in library" value={gameCount} />
      <StatCard
        icon={ReplayRoundedIcon}
        label="Total plays"
        value={totalPlays}
        colorPalette="blue"
      />
      <StatCard
        icon={EmojiEventsRoundedIcon}
        label="Most played"
        value={mostPlayed?.name ?? "—"}
        helpText={mostPlayed ? pluralize(mostPlayed.playCount, "play") : "No plays logged yet"}
        colorPalette="orange"
      />
    </SimpleGrid>
  );
}

function CollectionCard({ games, emptyAction }: { games: Game[]; emptyAction: ReactNode }) {
  return (
    <Card.Root variant="outline" rounded="xl" shadow="xs" overflow="hidden">
      <Card.Header paddingX={5} paddingY={4} borderBottomWidth="1px" borderColor="border">
        <HStack justify="space-between">
          <Heading as="h2" size="md">
            Collection
          </Heading>
          <Badge variant="subtle" rounded="full">
            {pluralize(games.length, "game")}
          </Badge>
        </HStack>
      </Card.Header>
      <Card.Body padding={0}>
        <GamesTable games={games} emptyAction={emptyAction} />
      </Card.Body>
    </Card.Root>
  );
}

function GameListPage() {
  const { data: games } = useSuspenseQuery(getGameListQuery());
  const { mutateAsync: createGame } = useCreateGame();
  const [createModalOpen, setCreateModalOpen] = useState(false);

  const onConfirm = async (value: CreateGameRequest) => {
    await createGame(value);
    setCreateModalOpen(false);
  };

  // Shown in the page header once there are games, otherwise in the empty table
  const createGameModal = (
    <CreateGameModal
      isOpen={createModalOpen}
      onChangeOpen={({ open }) => setCreateModalOpen(open)}
      onConfirm={onConfirm}
    />
  );
  const hasGames = games.length > 0;

  return (
    <PageContainer
      breadcrumbs={breadcrumbs}
      title="Games"
      description="Track the games on your shelf and how often they hit the table."
      actions={hasGames && createGameModal}
    >
      <LibraryStats games={games} />
      <CollectionCard games={games} emptyAction={!hasGames && createGameModal} />
    </PageContainer>
  );
}
