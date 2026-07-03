import { Stack, Text } from "@chakra-ui/react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { getGameDetailQuery } from "api/games";
import PageContainer from "components/page-container";

export const Route = createFileRoute("/games/$gameId")({
  component: GameDetailPage,
  loader: ({ context, params: { gameId } }) =>
    context.queryClient.ensureQueryData(getGameDetailQuery(gameId)),
});

function GameDetailPage() {
  const { gameId } = Route.useParams();
  const { data: game } = useSuspenseQuery(getGameDetailQuery(gameId));

  const breadcrumbs = [
    { title: "Games", url: "/" },
    { title: game.name, url: `/games/${gameId}` },
  ];

  return (
    <PageContainer breadcrumbs={breadcrumbs} title={game.name}>
      <Stack gap={2}>
        <Text>{game.name}</Text>
      </Stack>
    </PageContainer>
  );
}
