import { Button, RenameGroupDialog, Text } from "@board-game-library/ui";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import type { ComponentProps } from "react";

type RenameGroupModalProps = ComponentProps<typeof RenameGroupDialog>;

// A "Rename" button, and the dialog it opens. Only the group's owner should be shown it
export default function RenameGroupModal(props: RenameGroupModalProps) {
  return (
    <>
      <Button variant="outline" onPress={() => props.onChangeOpen(true)}>
        <EditRoundedIcon className="text-foreground" fontSize="small" />
        <Text>Rename</Text>
      </Button>
      <RenameGroupDialog {...props} />
    </>
  );
}
