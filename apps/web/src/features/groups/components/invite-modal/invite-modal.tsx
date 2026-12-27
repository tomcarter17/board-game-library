import { Button, InviteDialog, Text } from "@board-game-library/ui";
import PersonAddRoundedIcon from "@mui/icons-material/PersonAddRounded";
import type { ComponentProps } from "react";

type InviteModalProps = Omit<ComponentProps<typeof InviteDialog>, "copyText">;

// An "Invite people" button, and the dialog it opens. Only the group's owner should be shown it
export default function InviteModal(props: InviteModalProps) {
  return (
    <>
      <Button onPress={() => props.onChangeOpen(true)}>
        <PersonAddRoundedIcon className="text-primary-foreground" fontSize="small" />
        <Text>Invite people</Text>
      </Button>
      <InviteDialog copyText={(text) => navigator.clipboard.writeText(text)} {...props} />
    </>
  );
}
