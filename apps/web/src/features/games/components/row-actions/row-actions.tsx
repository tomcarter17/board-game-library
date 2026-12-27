import { useDeleteGame } from "@board-game-library/data";
import { useState } from "react";

import DeleteGameModal from "../delete-game-modal";

interface RowActionsProps {
  gameId: string;
  gameName: string;
}

export default function RowActions({ gameId, gameName }: RowActionsProps) {
  const { mutate: deleteGame } = useDeleteGame();
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  function onConfirm() {
    deleteGame(gameId);
    setDeleteModalOpen(false);
  }

  return (
    <DeleteGameModal
      isOpen={deleteModalOpen}
      onChangeOpen={setDeleteModalOpen}
      onConfirm={onConfirm}
      gameName={gameName}
    />
  );
}
