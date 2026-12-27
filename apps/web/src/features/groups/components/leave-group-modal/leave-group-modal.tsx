import { Button, LeaveGroupDialog, Text } from "@board-game-library/ui";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import type { ComponentProps } from "react";

type LeaveGroupModalProps = Omit<ComponentProps<typeof LeaveGroupDialog>, "icon">;

// A "Leave group" button, and the dialog it opens
export default function LeaveGroupModal(props: LeaveGroupModalProps) {
  return (
    <>
      <Button variant="outline" onPress={() => props.onChangeOpen(true)}>
        <LogoutRoundedIcon className="text-foreground" fontSize="small" />
        <Text>Leave group</Text>
      </Button>
      <LeaveGroupDialog
        icon={<LogoutRoundedIcon className="text-destructive-fg" fontSize="small" />}
        {...props}
      />
    </>
  );
}
