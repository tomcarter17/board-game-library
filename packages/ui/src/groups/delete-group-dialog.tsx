import { pluralize } from "@board-game-library/data";
import type { ReactNode } from "react";

import { ConfirmDialog } from "../components/confirm-dialog";
import { Text } from "../components/text";

interface DeleteGroupDialogProps {
  groupName: string;
  memberCount: number;
  icon: ReactNode;
  isOpen: boolean;
  onChangeOpen: (isOpen: boolean) => void;
  // Deletes the group. The dialog shows an error if this rejects, and otherwise leaves closing it,
  // or navigating away, to the caller
  onConfirm: () => Promise<void>;
}

/** Asks a group's owner to confirm deleting it, and says it goes for every member. */
export function DeleteGroupDialog({ groupName, memberCount, ...props }: DeleteGroupDialogProps) {
  const otherMembers = memberCount - 1;

  return (
    <ConfirmDialog
      title="Delete group"
      confirmLabel="Delete group"
      errorMessage="Couldn't delete the group. Please try again."
      {...props}
    >
      <Text className="text-muted-foreground">
        Delete {groupName} for everyone? This can't be undone.
      </Text>
      <Text className="text-muted-foreground">
        {otherMembers > 0
          ? `The ${pluralize(otherMembers, "other member")} will lose access to the group, its library and its invite links.`
          : "Its library and invite links will be deleted."}{" "}
        Everyone's games will stay in their own libraries.
      </Text>
    </ConfirmDialog>
  );
}
