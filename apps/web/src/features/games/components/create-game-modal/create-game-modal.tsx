import { Button, CreateGameDialog, Text } from "@board-game-library/ui";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import type { ComponentProps } from "react";

type CreateGameModalProps = ComponentProps<typeof CreateGameDialog>;

// A "Create game" button, and the dialog it opens
export default function CreateGameModal(props: CreateGameModalProps) {
  return (
    <>
      <Button onPress={() => props.onChangeOpen(true)}>
        <AddRoundedIcon className="text-primary-foreground" fontSize="small" />
        <Text>Create game</Text>
      </Button>
      <CreateGameDialog {...props} />
    </>
  );
}
