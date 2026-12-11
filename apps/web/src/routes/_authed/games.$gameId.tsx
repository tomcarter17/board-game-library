import { SimpleGrid } from "@chakra-ui/react";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";
import ReplayRoundedIcon from "@mui/icons-material/ReplayRounded";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { getGameDetailQuery } from "@/api/games";
import PageContainer from "@/components/page-container";
import StatCard from "@/components/stat-card";
import { formatPlayers } from "@/utils/format";

export const Route = createFileRoute("/_authed/games/$gameId")({
  component: GameDetailPage,
  loader: ({ context, params: { gameId } }) =>
    context.queryClient.query({ ...getGameDetailQuery(gameId), staleTime: "static" }),
});

// Fixed locale and time zone so server and client render the same string.
const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function GameDetailPage() {
  const { gameId } = Route.useParams();
  const { data: game } = useSuspenseQuery(getGameDetailQuery(gameId));

  const breadcrumbs = [
    { title: "Games", url: "/" },
    { title: game.name, url: `/games/${gameId}` },
  ];

  const addedOn = dateFormatter.format(new Date(game.createdAt));

  return (
    <PageContainer breadcrumbs={breadcrumbs} title={game.name} description={`Added ${addedOn}`}>
      <SimpleGrid columns={{ base: 1, sm: 3 }} gap={4}>
        <StatCard icon={GroupsRoundedIcon} label="Players" value={formatPlayers(game)} />
        <StatCard
          icon={ReplayRoundedIcon}
          label="Times played"
          value={game.playCount}
          colorPalette="blue"
        />
        <StatCard
          icon={CalendarMonthRoundedIcon}
          label="Added to library"
          value={addedOn}
          colorPalette="orange"
        />
      </SimpleGrid>
    </PageContainer>
  );
}
