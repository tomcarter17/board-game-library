import { Button, DeleteGameDialog } from "@board-game-library/ui";
import { Trash2Icon } from "lucide-react";
import type { ComponentProps } from "react";

type DeleteGameModalProps = Omit<ComponentProps<typeof DeleteGameDialog>, "icon">;

// A bin button for a game's row, and the dialog it opens
export default function DeleteGameModal(props: DeleteGameModalProps) {
  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className="hover:bg-destructive-subtle"
        aria-label={`Delete ${props.gameName}`}
        onPress={() => props.onChangeOpen(true)}
      >
        <Trash2Icon className="size-5 text-muted-foreground group-hover:text-destructive-fg" />
      </Button>
      <DeleteGameDialog icon={<Trash2Icon className="size-5 text-destructive-fg" />} {...props} />
    </>
  );
}
