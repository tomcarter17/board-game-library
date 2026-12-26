import {
  getCatalogGame,
  getGameListQuery,
  searchCatalogGames,
  useCreateGame,
} from "@board-game-library/data";
import { GameLibrary } from "@board-game-library/ui";
import EmojiEventsRoundedIcon from "@mui/icons-material/EmojiEventsRounded";
import ExtensionRoundedIcon from "@mui/icons-material/ExtensionRounded";
import ReplayRoundedIcon from "@mui/icons-material/ReplayRounded";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";

import PageContainer from "@/components/page-container";
import CreateGameModal from "@/features/games/components/create-game-modal";
import RowActions from "@/features/games/components/game-table/row-actions";

// The game list built with the shared components (BGL-64), next to the Chakra UI version at / so the
// two can be compared. The page header and dialogs are still Chakra UI
export const Route = createFileRoute("/_authed/games-next")({
  component: GameListPage,
  loader: ({ context }) =>
    context.queryClient.query({ ...getGameListQuery(), staleTime: "static" }),
});

const icons = {
  games: <ExtensionRoundedIcon className="text-brand-fg" fontSize="small" />,
  plays: <ReplayRoundedIcon className="text-blue-fg" fontSize="small" />,
  mostPlayed: <EmojiEventsRoundedIcon className="text-orange-fg" fontSize="small" />,
};

function GameListPage() {
  const { data: games } = useSuspenseQuery(getGameListQuery());
  const { mutateAsync: createGame } = useCreateGame();
  const [createModalOpen, setCreateModalOpen] = useState(false);

  const createGameModal = (
    <CreateGameModal
      isOpen={createModalOpen}
      onChangeOpen={({ open }) => setCreateModalOpen(open)}
      onConfirm={async (value) => {
        await createGame(value);
        setCreateModalOpen(false);
      }}
      searchCatalog={searchCatalogGames}
      getCatalogGame={getCatalogGame}
    />
  );
  const hasGames = games.length > 0;

  return (
    <PageContainer
      breadcrumbs={[{ title: "Games", url: "/games-next" }]}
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
