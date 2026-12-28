import { TransferOwnershipDialog } from "@board-game-library/ui";
import { CrownIcon } from "lucide-react";
import type { ComponentProps } from "react";

type TransferOwnershipModalProps = Omit<ComponentProps<typeof TransferOwnershipDialog>, "icon">;

// Opened from the members list, so unlike the other dialogs it has no button of its own
export default function TransferOwnershipModal(props: TransferOwnershipModalProps) {
  return (
    <TransferOwnershipDialog icon={<CrownIcon className="size-5 text-orange-fg" />} {...props} />
  );
}
