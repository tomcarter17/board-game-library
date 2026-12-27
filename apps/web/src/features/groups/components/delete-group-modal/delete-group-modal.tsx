import { Button, DeleteGroupDialog, Text } from "@board-game-library/ui";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import type { ComponentProps } from "react";

type DeleteGroupModalProps = Omit<ComponentProps<typeof DeleteGroupDialog>, "icon">;

// A "Delete group" button, and the dialog it opens. Only the group's owner should be shown it
export default function DeleteGroupModal(props: DeleteGroupModalProps) {
  return (
    <>
      <Button variant="outline" onPress={() => props.onChangeOpen(true)}>
        <DeleteOutlineRoundedIcon className="text-destructive-fg" fontSize="small" />
        <Text className="text-destructive-fg">Delete group</Text>
      </Button>
      <DeleteGroupDialog
        icon={<DeleteOutlineRoundedIcon className="text-destructive-fg" fontSize="small" />}
        {...props}
      />
    </>
  );
}
