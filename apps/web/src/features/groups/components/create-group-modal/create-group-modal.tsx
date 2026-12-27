import { Button, CreateGroupDialog, Text } from "@board-game-library/ui";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import type { ComponentProps } from "react";

type CreateGroupModalProps = ComponentProps<typeof CreateGroupDialog>;

// A "Create group" button, and the dialog it opens
export default function CreateGroupModal(props: CreateGroupModalProps) {
  return (
    <>
      <Button onPress={() => props.onChangeOpen(true)}>
        <AddRoundedIcon className="text-primary-foreground" fontSize="small" />
        <Text>Create group</Text>
      </Button>
      <CreateGroupDialog {...props} />
    </>
  );
}
