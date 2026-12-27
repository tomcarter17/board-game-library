import { Button, DeleteGameDialog } from "@board-game-library/ui";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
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
        <DeleteOutlineRoundedIcon
          className="text-muted-foreground group-hover:text-destructive-fg"
          fontSize="small"
        />
      </Button>
      <DeleteGameDialog
        icon={<DeleteOutlineRoundedIcon className="text-destructive-fg" fontSize="small" />}
        {...props}
      />
    </>
  );
}
