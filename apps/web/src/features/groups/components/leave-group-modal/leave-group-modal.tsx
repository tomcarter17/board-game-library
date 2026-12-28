import { Button, LeaveGroupDialog, Text } from "@board-game-library/ui";
import { LogOutIcon } from "lucide-react";
import type { ComponentProps } from "react";

type LeaveGroupModalProps = Omit<ComponentProps<typeof LeaveGroupDialog>, "icon">;

// A "Leave group" button, and the dialog it opens
export default function LeaveGroupModal(props: LeaveGroupModalProps) {
  return (
    <>
      <Button variant="outline" onPress={() => props.onChangeOpen(true)}>
        <LogOutIcon className="size-5 text-foreground" />
        <Text>Leave group</Text>
      </Button>
      <LeaveGroupDialog icon={<LogOutIcon className="size-5 text-destructive-fg" />} {...props} />
    </>
  );
}
