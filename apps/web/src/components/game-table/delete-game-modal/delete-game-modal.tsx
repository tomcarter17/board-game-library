import {
  Button,
  CloseButton,
  Dialog,
  IconButton,
  Portal,
  type DialogOpenChangeDetails,
} from "@chakra-ui/react";
import DeleteIcon from "@mui/icons-material/Delete";

interface DeleteGameModalProps {
  isOpen: boolean;
  onChangeOpen: (isOpen: DialogOpenChangeDetails) => void;
  onConfirm: () => void;
  gameName: string;
}

export default function DeleteGameModal({
  isOpen,
  onChangeOpen,
  onConfirm,
  gameName,
}: DeleteGameModalProps) {
  return (
    <Dialog.Root open={isOpen} onOpenChange={onChangeOpen}>
      <Dialog.Trigger>
        <IconButton color="danger">
          <DeleteIcon />
        </IconButton>
      </Dialog.Trigger>
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content>
            <Dialog.Header>
              <Dialog.Title>Delete game</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>Delete {gameName}?</Dialog.Body>
            <Dialog.ActionTrigger>
              <Button>
                <Button variant="solid" color="danger" onClick={onConfirm}>
                  Delete
                </Button>
              </Button>
            </Dialog.ActionTrigger>
            <Dialog.CloseTrigger asChild>
              <CloseButton size="sm" />
            </Dialog.CloseTrigger>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
