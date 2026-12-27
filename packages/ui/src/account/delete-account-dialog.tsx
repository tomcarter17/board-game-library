import { type ReactNode, useState } from "react";
import { View } from "react-native";

import { ConfirmDialog } from "../components/confirm-dialog";
import { Text } from "../components/text";

interface GroupToHandOver {
  id: string;
  name: string;
}

interface DeleteAccountDialogProps {
  icon: ReactNode;
  isOpen: boolean;
  onChangeOpen: (isOpen: boolean) => void;
  // Deletes the account. Resolves to the groups the user must hand over first, if any, in which case
  // nothing was deleted and the dialog lists them. Otherwise navigating away is left to the caller.
  // The dialog shows an error if this rejects
  onConfirm: () => Promise<GroupToHandOver[]>;
}

/** Asks the user to confirm deleting their account, or to hand over the groups they own first. */
export function DeleteAccountDialog({
  icon,
  isOpen,
  onChangeOpen,
  onConfirm,
}: DeleteAccountDialogProps) {
  const [groupsToHandOver, setGroupsToHandOver] = useState<GroupToHandOver[]>([]);
  const mustHandOver = groupsToHandOver.length > 0;

  return (
    <ConfirmDialog
      title="Delete account"
      icon={icon}
      isOpen={isOpen}
      onChangeOpen={(open) => {
        // They may have handed the groups over by the next time
        if (!open) setGroupsToHandOver([]);
        onChangeOpen(open);
      }}
      confirmLabel="Delete account"
      errorMessage="Couldn't delete your account. Please try again."
      onConfirm={mustHandOver ? undefined : async () => setGroupsToHandOver(await onConfirm())}
    >
      {mustHandOver ? (
        <>
          <Text className="text-muted-foreground">
            You own groups that have other members. Before you can delete your account, make another
            member the owner of each, from the group's members list:
          </Text>
          <View role="list" className="border-border gap-1 border-l-2 pl-3">
            {groupsToHandOver.map((group) => (
              <View key={group.id} role="listitem">
                <Text className="font-medium">{group.name}</Text>
              </View>
            ))}
          </View>
        </>
      ) : (
        <>
          <Text className="text-muted-foreground">
            Permanently delete your account? This happens straight away and can't be undone.
          </Text>
          <Text className="text-muted-foreground">
            Your games, your username and your sign-in details will be deleted, and you'll be
            removed from every group. Groups where you're the only member will be deleted.
          </Text>
        </>
      )}
    </ConfirmDialog>
  );
}
