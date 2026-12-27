import type { ReactNode } from "react";

import { ConfirmDialog } from "../components/confirm-dialog";
import { Text } from "../components/text";

interface TransferOwnershipDialogProps {
  groupName: string;
  // The member who would become the owner. Keep it set while the dialog closes, so its text doesn't
  // change during the closing animation
  newOwnerUsername: string;
  icon: ReactNode;
  isOpen: boolean;
  onChangeOpen: (isOpen: boolean) => void;
  // Transfers ownership. The dialog shows an error if this rejects, and otherwise leaves closing it
  // to the caller
  onConfirm: () => Promise<void>;
}

/** Asks a group's owner to confirm before handing it to another member. */
export function TransferOwnershipDialog({
  groupName,
  newOwnerUsername,
  ...props
}: TransferOwnershipDialogProps) {
  return (
    <ConfirmDialog
      title="Transfer ownership"
      tone="orange"
      confirmLabel="Transfer ownership"
      errorMessage="Couldn't transfer ownership. Please try again."
      {...props}
    >
      <Text className="text-muted-foreground">
        Make {newOwnerUsername} the owner of {groupName}? This happens straight away.
      </Text>
      <Text className="text-muted-foreground">
        You'll become an ordinary member, and your unused invite links will stop working. Only{" "}
        {newOwnerUsername} will be able to make you the owner again.
      </Text>
    </ConfirmDialog>
  );
}
