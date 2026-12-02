import type { CreateGameRequest, Game } from "@board-game-library/contracts";
import type { DialogOpenChangeDetails } from "@chakra-ui/react";
import { Badge, Card, Heading, HStack, SimpleGrid } from "@chakra-ui/react";
import EmojiEventsRoundedIcon from "@mui/icons-material/EmojiEventsRounded";
import ExtensionRoundedIcon from "@mui/icons-material/ExtensionRounded";
import ReplayRoundedIcon from "@mui/icons-material/ReplayRounded";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { createGame, getGameListQuery } from "@/api/games";
import { QUERY_KEYS } from "@/api/query-keys";
import type { Breadcrumb } from "@/components/breadcrumbs";
import CreateGameModal from "@/components/create-game-modal";
import GamesTable from "@/components/game-table/game-table";
import PageContainer from "@/components/page-container";
import StatCard from "@/components/stat-card";

export const Route = createFileRoute("/")({
  component: GameListPage,
  loader: ({ context }) => context.queryClient.ensureQueryData(getGameListQuery()),
});

function getMostPlayed(games: Game[]) {
  return games.reduce<Game | undefined>(
    (best, game) => (game.playCount > (best?.playCount ?? 0) ? game : best),
    undefined,
  );
}

function GameListPage() {
  const queryClient = useQueryClient();

  const { mutateAsync: onCreate } = useMutation({
    mutationFn: createGame,
    onSettled: async () => await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.GAMES }),
  });

  const { data: games } = useSuspenseQuery(getGameListQuery());

  const [createModalOpen, setCreateModalOpen] = useState<DialogOpenChangeDetails>({ open: false });

  const onConfirm = async (value: CreateGameRequest) => {
    await onCreate(value);
    setCreateModalOpen({ open: false });
  };

  const breadcrumbs: Breadcrumb[] = [{ title: "Games", url: "/" }];

  const totalPlays = games.reduce((total, game) => total + game.playCount, 0);
  const mostPlayed = getMostPlayed(games);

  const createGameModal = (
    <CreateGameModal
      isOpen={createModalOpen.open}
      onChangeOpen={setCreateModalOpen}
      onConfirm={onConfirm}
    />
  );

  return (
    <PageContainer
      breadcrumbs={breadcrumbs}
      title="Games"
      description="Track the games on your shelf and how often they hit the table."
      actions={games.length > 0 && createGameModal}
    >
      <SimpleGrid columns={{ base: 1, sm: 3 }} gap={4}>
        <StatCard icon={ExtensionRoundedIcon} label="Games in library" value={games.length} />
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
          helpText={mostPlayed ? `${mostPlayed.playCount} plays` : "No plays logged yet"}
          colorPalette="orange"
        />
      </SimpleGrid>

      <Card.Root variant="outline" rounded="xl" shadow="xs" overflow="hidden">
        <Card.Header paddingX={5} paddingY={4} borderBottomWidth="1px" borderColor="border">
          <HStack justify="space-between">
            <Heading as="h2" size="md">
              Collection
            </Heading>
            <Badge variant="subtle" rounded="full">
              {games.length} {games.length === 1 ? "game" : "games"}
            </Badge>
          </HStack>
        </Card.Header>
        <Card.Body padding={0}>
          <GamesTable games={games} emptyAction={games.length === 0 && createGameModal} />
        </Card.Body>
      </Card.Root>
    </PageContainer>
  );
}
