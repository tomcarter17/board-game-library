import { Button, DeleteAccountDialog, Text } from "@board-game-library/ui";
import { UserMinusIcon } from "lucide-react";
import type { ComponentProps } from "react";

type DeleteAccountModalProps = Omit<ComponentProps<typeof DeleteAccountDialog>, "icon">;

// A "Delete account" button, and the dialog it opens
export default function DeleteAccountModal(props: DeleteAccountModalProps) {
  return (
    <>
      <Button variant="outline" className="self-start" onPress={() => props.onChangeOpen(true)}>
        <UserMinusIcon className="size-5 text-destructive-fg" />
        <Text className="text-destructive-fg">Delete account</Text>
      </Button>
      <DeleteAccountDialog
        icon={<UserMinusIcon className="size-5 text-destructive-fg" />}
        {...props}
      />
    </>
  );
}
