import type { ReactNode } from "react";

import { ConfirmDialog } from "../components/confirm-dialog";
import { Text } from "../components/text";

interface DeleteGameDialogProps {
  gameName: string;
  icon: ReactNode;
  isOpen: boolean;
  onChangeOpen: (isOpen: boolean) => void;
  onConfirm: () => Promise<void> | void;
}

/** Asks the user to confirm deleting a game. */
export function DeleteGameDialog({ gameName, ...props }: DeleteGameDialogProps) {
  return (
    <ConfirmDialog
      title="Delete game"
      confirmLabel="Delete"
      errorMessage="Couldn't delete the game. Please try again."
      {...props}
    >
      <Text className="text-muted-foreground">
        Delete {gameName}? It will be permanently removed from your library, along with its play
        count.
      </Text>
    </ConfirmDialog>
  );
}
