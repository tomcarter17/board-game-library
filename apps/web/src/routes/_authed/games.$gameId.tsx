import {
  formatDate,
  getGameDetailQuery,
  getGroupListQuery,
  getSharedGroupsQuery,
  useShareGame,
  useUnshareGame,
} from "@board-game-library/data";
import { GameStats, ShareGame } from "@board-game-library/ui";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarDaysIcon, RotateCcwIcon, UsersIcon } from "lucide-react";

import PageContainer from "@/components/page-container";
import { orNotFound } from "@/utils/or-not-found";

export const Route = createFileRoute("/_authed/games/$gameId")({
  component: GameDetailPage,
  loader: ({ context, params: { gameId } }) =>
    orNotFound(
      Promise.all([
        context.queryClient.query({ ...getGameDetailQuery(gameId), staleTime: "static" }),
        context.queryClient.query({ ...getSharedGroupsQuery(gameId), staleTime: "static" }),
        context.queryClient.query({ ...getGroupListQuery(), staleTime: "static" }),
      ]),
    ),
});

const icons = {
  players: <UsersIcon className="size-5 text-brand-fg" />,
  plays: <RotateCcwIcon className="size-5 text-blue-fg" />,
  added: <CalendarDaysIcon className="size-5 text-orange-fg" />,
};

function GameDetailPage() {
  const { gameId } = Route.useParams();
  const { data: game } = useSuspenseQuery(getGameDetailQuery(gameId));
  const { data: groups } = useSuspenseQuery(getGroupListQuery());
  const { data: sharedGroups } = useSuspenseQuery(getSharedGroupsQuery(gameId));
  const { mutateAsync: shareGame } = useShareGame(gameId);
  const { mutateAsync: unshareGame } = useUnshareGame(gameId);

  const breadcrumbs = [
    { title: "Games", url: "/" },
    { title: game.name, url: `/games/${gameId}` },
  ];

  return (
    <PageContainer
      breadcrumbs={breadcrumbs}
      title={game.name}
      description={`Added ${formatDate(game.createdAt)}`}
    >
      <GameStats game={game} icons={icons} />
      <ShareGame
        groups={groups}
        sharedGroupIds={sharedGroups.map((group) => group.id)}
        onShare={shareGame}
        onUnshare={unshareGame}
        renderGroupsLink={(text) => <Link to="/groups">{text}</Link>}
      />
    </PageContainer>
  );
}
