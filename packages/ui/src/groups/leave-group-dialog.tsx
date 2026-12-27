import type { ReactNode } from "react";

import { ConfirmDialog } from "../components/confirm-dialog";
import { Text } from "../components/text";

interface LeaveGroupDialogProps {
  groupName: string;
  isOwner: boolean;
  // Whether the signed-in user is the group's only member
  isLastMember: boolean;
  icon: ReactNode;
  isOpen: boolean;
  onChangeOpen: (isOpen: boolean) => void;
  // Leaves the group. The dialog shows an error if this rejects, and otherwise leaves closing it,
  // or navigating away, to the caller
  onConfirm: () => Promise<void>;
}

/**
 * Asks a member to confirm leaving a group. The owner can only leave as the last member, which deletes
 * the group, so they're told that or told to hand the group over first.
 */
export function LeaveGroupDialog({
  groupName,
  isOwner,
  isLastMember,
  onConfirm,
  ...props
}: LeaveGroupDialogProps) {
  const mustTransfer = isOwner && !isLastMember;
  const deletesGroup = isOwner && isLastMember;

  return (
    <ConfirmDialog
      title="Leave group"
      confirmLabel={deletesGroup ? "Leave and delete group" : "Leave group"}
      errorMessage={
        deletesGroup
          ? "Couldn't delete the group. Please try again."
          : "Couldn't leave the group. Please try again."
      }
      onConfirm={mustTransfer ? undefined : onConfirm}
      {...props}
    >
      {mustTransfer ? (
        <Text className="text-muted-foreground">
          You're the owner of {groupName}. Before you can leave, make another member the owner from
          the members list. Or, to close the group down, delete it.
        </Text>
      ) : deletesGroup ? (
        <>
          <Text className="text-muted-foreground">
            You're the only member of {groupName}, so leaving will delete the group. This can't be
            undone.
          </Text>
          <Text className="text-muted-foreground">Your games will stay in your library.</Text>
        </>
      ) : (
        <>
          <Text className="text-muted-foreground">
            Leave {groupName}? You'll need a new invite to join again.
          </Text>
          <Text className="text-muted-foreground">
            Games you've shared with the group will no longer be shared with it. They'll stay in
            your library.
          </Text>
        </>
      )}
    </ConfirmDialog>
  );
}
