import { Button, CreateGroupDialog, Text } from "@board-game-library/ui";
import { PlusIcon } from "lucide-react";
import type { ComponentProps } from "react";

type CreateGroupModalProps = ComponentProps<typeof CreateGroupDialog>;

// A "Create group" button, and the dialog it opens
export default function CreateGroupModal(props: CreateGroupModalProps) {
  return (
    <>
      <Button onPress={() => props.onChangeOpen(true)}>
        <PlusIcon className="size-5 text-primary-foreground" />
        <Text>Create group</Text>
      </Button>
      <CreateGroupDialog {...props} />
    </>
  );
}
