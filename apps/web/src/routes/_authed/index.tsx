import { Badge, Card, Heading, HStack } from "@chakra-ui/react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { type ReactNode, useState } from "react";

import type { Breadcrumb } from "@/components/breadcrumbs";
import PageContainer from "@/components/page-container";
import { getCatalogGame, searchCatalogGames } from "@/features/catalog/api";
import {
  type CreateGameRequest,
  type Game,
  getGameListQuery,
  useCreateGame,
} from "@/features/games/api";
import CreateGameModal from "@/features/games/components/create-game-modal";
import GamesTable from "@/features/games/components/game-table/game-table";
import LibraryStats from "@/features/games/components/library-stats";
import { pluralize } from "@/utils/format";

export const Route = createFileRoute("/_authed/")({
  component: GameListPage,
  loader: ({ context }) =>
    context.queryClient.query({ ...getGameListQuery(), staleTime: "static" }),
});

const breadcrumbs: Breadcrumb[] = [{ title: "Games", url: "/" }];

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
      searchCatalog={searchCatalogGames}
      getCatalogGame={getCatalogGame}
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
