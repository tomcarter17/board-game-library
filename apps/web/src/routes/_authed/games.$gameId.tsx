import {
  getGameDetailQuery,
  getSharedGroupsQuery,
  useShareGame,
  useUnshareGame,
  formatPlayers,
  getGroupListQuery,
} from "@board-game-library/data";
import { Heading, SimpleGrid, Stack, Text } from "@chakra-ui/react";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";
import ReplayRoundedIcon from "@mui/icons-material/ReplayRounded";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import PageContainer from "@/components/page-container";
import StatCard from "@/components/stat-card";
import ShareGameGroups from "@/features/games/components/share-game-groups";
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

function SharedGroups({ gameId }: { gameId: string }) {
  const { data: groups } = useSuspenseQuery(getGroupListQuery());
  const { data: sharedGroups } = useSuspenseQuery(getSharedGroupsQuery(gameId));
  const { mutateAsync: shareGame } = useShareGame(gameId);
  const { mutateAsync: unshareGame } = useUnshareGame(gameId);

  return (
    <Stack as="section" gap={4} aria-labelledby="game-groups-heading">
      <Stack gap={1}>
        <Heading as="h2" id="game-groups-heading" size="lg">
          Share with groups
        </Heading>
        <Text color="fg.muted" fontSize="sm">
          Members of these groups can see this game in the group's library. It stays in your
          library.
        </Text>
      </Stack>
      <ShareGameGroups
        groups={groups}
        sharedGroupIds={sharedGroups.map((group) => group.id)}
        onShare={async (groupId) => {
          await shareGame(groupId);
        }}
        onUnshare={async (groupId) => {
          await unshareGame(groupId);
        }}
      />
    </Stack>
  );
}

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
      <SharedGroups gameId={gameId} />
    </PageContainer>
  );
}
