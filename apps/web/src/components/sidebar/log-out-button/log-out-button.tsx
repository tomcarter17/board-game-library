import { Button } from "@board-game-library/ui";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";

export default function LogOutButton({ onSignOut }: { onSignOut: () => void }) {
  return (
    <Button
      aria-label="Log out"
      variant="ghost"
      size="icon"
      className="size-9"
      onPress={() => onSignOut()}
    >
      <LogoutRoundedIcon className="text-muted-foreground" fontSize="small" />
    </Button>
  );
}
