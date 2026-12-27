import { TransferOwnershipDialog } from "@board-game-library/ui";
import WorkspacePremiumRoundedIcon from "@mui/icons-material/WorkspacePremiumRounded";
import type { ComponentProps } from "react";

type TransferOwnershipModalProps = Omit<ComponentProps<typeof TransferOwnershipDialog>, "icon">;

// Opened from the members list, so unlike the other dialogs it has no button of its own
export default function TransferOwnershipModal(props: TransferOwnershipModalProps) {
  return (
    <TransferOwnershipDialog
      icon={<WorkspacePremiumRoundedIcon className="text-orange-fg" fontSize="small" />}
      {...props}
    />
  );
}
