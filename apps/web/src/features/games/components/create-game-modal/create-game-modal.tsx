import { Button, CreateGameDialog, Text } from "@board-game-library/ui";
import { PlusIcon } from "lucide-react";
import type { ComponentProps } from "react";

type CreateGameModalProps = ComponentProps<typeof CreateGameDialog>;

// A "Create game" button, and the dialog it opens
export default function CreateGameModal(props: CreateGameModalProps) {
  return (
    <>
      <Button onPress={() => props.onChangeOpen(true)}>
        <PlusIcon className="size-5 text-primary-foreground" />
        <Text>Create game</Text>
      </Button>
      <CreateGameDialog {...props} />
    </>
  );
}
