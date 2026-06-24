import type { DialogOpenChangeDetails } from "@chakra-ui/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { QUERY_KEYS } from "api/query-keys";
import { deleteGame } from "loaders/games";
import { useState } from "react";

import DeleteGameModal from "../delete-game-modal";

interface RowActionsProps {
  gameId: string;
  gameName: string;
}

export default function RowActions({ gameId, gameName }: RowActionsProps) {
  const queryClient = useQueryClient();

  const { mutate: onDelete } = useMutation({
    mutationFn: deleteGame,
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.GAMES });
    },
  });

  const [deleteModalOpen, setDeleteModalOpen] = useState<DialogOpenChangeDetails>({ open: false });

  function onConfirm() {
    onDelete(gameId);
    setDeleteModalOpen({ open: false });
  }

  return (
    <DeleteGameModal
      isOpen={deleteModalOpen.open}
      onChangeOpen={setDeleteModalOpen}
      onConfirm={onConfirm}
      gameName={gameName}
    />
  );
}
