import {
  Button,
  CloseButton,
  Dialog,
  Flex,
  IconButton,
  Portal,
  Text,
  type DialogOpenChangeDetails,
} from "@chakra-ui/react";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";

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
    <Dialog.Root open={isOpen} onOpenChange={onChangeOpen} role="alertdialog" size="sm">
      <Dialog.Trigger asChild>
        <IconButton
          aria-label={`Delete ${gameName}`}
          size="sm"
          variant="ghost"
          color="fg.subtle"
          _hover={{ color: "red.fg", bg: "red.subtle" }}
        >
          <DeleteOutlineRoundedIcon fontSize="small" />
        </IconButton>
      </Dialog.Trigger>
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content rounded="xl">
            <Dialog.Header>
              <Flex align="center" gap={3}>
                <Flex
                  align="center"
                  justify="center"
                  boxSize={9}
                  rounded="full"
                  bg="red.subtle"
                  color="red.fg"
                >
                  <DeleteOutlineRoundedIcon fontSize="small" />
                </Flex>
                <Dialog.Title>Delete game</Dialog.Title>
              </Flex>
            </Dialog.Header>
            <Dialog.Body>
              <Text color="fg.muted">
                Delete {gameName}? It will be permanently removed from your library, along with its
                play count.
              </Text>
            </Dialog.Body>
            <Dialog.Footer>
              <Dialog.ActionTrigger asChild>
                <Button variant="outline">Cancel</Button>
              </Dialog.ActionTrigger>
              <Button colorPalette="red" onClick={onConfirm}>
                Delete
              </Button>
            </Dialog.Footer>
            <Dialog.CloseTrigger asChild>
              <CloseButton size="sm" />
            </Dialog.CloseTrigger>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
