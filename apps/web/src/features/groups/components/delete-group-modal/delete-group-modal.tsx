import { pluralize } from "@board-game-library/data";
import {
  Alert,
  Button,
  CloseButton,
  Dialog,
  type DialogOpenChangeDetails,
  Flex,
  Portal,
  Stack,
  Text,
} from "@chakra-ui/react";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import { useState } from "react";

interface DeleteGroupModalProps {
  groupName: string;
  memberCount: number;
  isOpen: boolean;
  onChangeOpen: (details: DialogOpenChangeDetails) => void;
  // Deletes the group. The dialog shows an error if this rejects, and otherwise leaves closing it,
  // or navigating away, to the caller
  onConfirm: () => Promise<void>;
}

// A "Delete group" button, and the dialog it opens. Only the group's owner should be shown it. They
// confirm first, and are told the group goes for every member
export default function DeleteGroupModal({
  groupName,
  memberCount,
  isOpen,
  onChangeOpen,
  onConfirm,
}: DeleteGroupModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string>();
  const otherMembers = memberCount - 1;

  const confirm = async () => {
    setError(undefined);
    setIsDeleting(true);
    try {
      await onConfirm();
    } catch {
      setError("Couldn't delete the group. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  const onOpenChange = (details: DialogOpenChangeDetails) => {
    if (!details.open) setError(undefined);
    onChangeOpen(details);
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={onOpenChange} role="alertdialog" size="sm">
      <Dialog.Trigger asChild>
        <Button variant="outline" colorPalette="red" size="md">
          <DeleteOutlineRoundedIcon fontSize="small" />
          Delete group
        </Button>
      </Dialog.Trigger>
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content rounded="xl" marginX={4}>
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
                <Dialog.Title>Delete group</Dialog.Title>
              </Flex>
            </Dialog.Header>
            <Dialog.Body>
              <Stack gap={3}>
                {error && (
                  <Alert.Root status="error" rounded="lg">
                    <Alert.Indicator />
                    <Alert.Title>{error}</Alert.Title>
                  </Alert.Root>
                )}
                <Text color="fg.muted">Delete {groupName} for everyone? This can't be undone.</Text>
                <Text color="fg.muted">
                  {otherMembers > 0
                    ? `The ${pluralize(otherMembers, "other member")} will lose access to the group, its library and its invite links.`
                    : "Its library and invite links will be deleted."}{" "}
                  Everyone's games will stay in their own libraries.
                </Text>
              </Stack>
            </Dialog.Body>
            <Dialog.Footer>
              <Dialog.ActionTrigger asChild>
                <Button variant="outline" disabled={isDeleting}>
                  Cancel
                </Button>
              </Dialog.ActionTrigger>
              <Button colorPalette="red" loading={isDeleting} onClick={confirm}>
                Delete group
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
