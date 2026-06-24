import type { DialogOpenChangeDetails } from "@chakra-ui/react";
import { Box } from "@chakra-ui/react";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { createGame, getGameListQuery } from "api/games";
import { QUERY_KEYS } from "api/query-keys";
import type { Breadcrumb } from "components/breadcrumbs";
import CreateGameModal from "components/create-game-modal";
import GamesTable from "components/game-table/game-table";
import PageContainer from "components/page-container";
import { useState } from "react";
import type { CreateGameRequest } from "types.ts";

export const Route = createFileRoute("/")({
  component: GameListPage,
  loader: ({ context }) => context.queryClient.ensureQueryData(getGameListQuery()),
});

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

  return (
    <PageContainer breadcrumbs={breadcrumbs} title="Games">
      <Box display="flex" justifyContent="flex-end">
        <CreateGameModal
          isOpen={createModalOpen.open}
          onChangeOpen={setCreateModalOpen}
          onConfirm={onConfirm}
        />
      </Box>
      <GamesTable games={games} />
    </PageContainer>
  );
}
