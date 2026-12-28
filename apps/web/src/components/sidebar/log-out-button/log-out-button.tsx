import { Button } from "@board-game-library/ui";
import { LogOutIcon } from "lucide-react";

export default function LogOutButton({ onSignOut }: { onSignOut: () => void }) {
  return (
    <Button
      aria-label="Log out"
      variant="ghost"
      size="icon"
      className="size-9"
      onPress={() => onSignOut()}
    >
      <LogOutIcon className="size-5 text-muted-foreground" />
    </Button>
  );
}
