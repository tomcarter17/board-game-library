import { Button, DeleteAccountDialog, Text } from "@board-game-library/ui";
import PersonRemoveRoundedIcon from "@mui/icons-material/PersonRemoveRounded";
import type { ComponentProps } from "react";

type DeleteAccountModalProps = Omit<ComponentProps<typeof DeleteAccountDialog>, "icon">;

// A "Delete account" button, and the dialog it opens
export default function DeleteAccountModal(props: DeleteAccountModalProps) {
  return (
    <>
      <Button variant="outline" className="self-start" onPress={() => props.onChangeOpen(true)}>
        <PersonRemoveRoundedIcon className="text-destructive-fg" fontSize="small" />
        <Text className="text-destructive-fg">Delete account</Text>
      </Button>
      <DeleteAccountDialog
        icon={<PersonRemoveRoundedIcon className="text-destructive-fg" fontSize="small" />}
        {...props}
      />
    </>
  );
}
