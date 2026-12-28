import { Button, DeleteGroupDialog, Text } from "@board-game-library/ui";
import { Trash2Icon } from "lucide-react";
import type { ComponentProps } from "react";

type DeleteGroupModalProps = Omit<ComponentProps<typeof DeleteGroupDialog>, "icon">;

// A "Delete group" button, and the dialog it opens. Only the group's owner should be shown it
export default function DeleteGroupModal(props: DeleteGroupModalProps) {
  return (
    <>
      <Button variant="outline" onPress={() => props.onChangeOpen(true)}>
        <Trash2Icon className="size-5 text-destructive-fg" />
        <Text className="text-destructive-fg">Delete group</Text>
      </Button>
      <DeleteGroupDialog icon={<Trash2Icon className="size-5 text-destructive-fg" />} {...props} />
    </>
  );
}
