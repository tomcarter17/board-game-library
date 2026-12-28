import {
  type CreateGameRequest,
  getCatalogGame,
  getGameListQuery,
  searchCatalogGames,
  useCreateGame,
} from "@board-game-library/data";
import { GameLibrary } from "@board-game-library/ui";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { PuzzleIcon, RotateCcwIcon, TrophyIcon } from "lucide-react";
import { useState } from "react";

import type { Breadcrumb } from "@/components/breadcrumbs";
import PageContainer from "@/components/page-container";
import CreateGameModal from "@/features/games/components/create-game-modal";
import RowActions from "@/features/games/components/row-actions";

export const Route = createFileRoute("/_authed/")({
  component: GameListPage,
  loader: ({ context }) =>
    context.queryClient.query({ ...getGameListQuery(), staleTime: "static" }),
});

const breadcrumbs: Breadcrumb[] = [{ title: "Games", url: "/" }];

const icons = {
  games: <PuzzleIcon className="size-5 text-brand-fg" />,
  plays: <RotateCcwIcon className="size-5 text-blue-fg" />,
  mostPlayed: <TrophyIcon className="size-5 text-orange-fg" />,
  empty: <PuzzleIcon className="size-9 text-brand-fg" />,
};

function GameListPage() {
  const { data: games } = useSuspenseQuery(getGameListQuery());
  const { mutateAsync: createGame } = useCreateGame();
  const [createModalOpen, setCreateModalOpen] = useState(false);

  const onConfirm = async (value: CreateGameRequest) => {
    await createGame(value);
    setCreateModalOpen(false);
  };

  // Shown in the page header once there are games, otherwise in the empty list
  const createGameModal = (
    <CreateGameModal
      isOpen={createModalOpen}
      onChangeOpen={setCreateModalOpen}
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
      <GameLibrary
        games={games}
        icons={icons}
        emptyAction={createGameModal}
        renderGameLink={(game, name) => (
          <Link to="/games/$gameId" params={{ gameId: game.id }}>
            {name}
          </Link>
        )}
        renderRowActions={(game) => <RowActions gameId={game.id} gameName={game.name} />}
      />
    </PageContainer>
  );
}
