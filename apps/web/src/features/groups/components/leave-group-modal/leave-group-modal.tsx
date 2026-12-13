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
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import { useState } from "react";

interface LeaveGroupModalProps {
  groupName: string;
  isOwner: boolean;
  // Whether the signed-in user is the group's only member
  isLastMember: boolean;
  isOpen: boolean;
  onChangeOpen: (details: DialogOpenChangeDetails) => void;
  // Leaves the group. The dialog shows an error if this rejects, and otherwise leaves closing it,
  // or navigating away, to the caller
  onConfirm: () => Promise<void>;
}

// A "Leave group" button, and the dialog it opens. Members confirm before leaving. The owner can
// only leave as the last member, which deletes the group, so they're told that or told to hand the
// group over first
export default function LeaveGroupModal({
  groupName,
  isOwner,
  isLastMember,
  isOpen,
  onChangeOpen,
  onConfirm,
}: LeaveGroupModalProps) {
  const [isLeaving, setIsLeaving] = useState(false);
  const [error, setError] = useState<string>();
  const mustTransfer = isOwner && !isLastMember;
  const deletesGroup = isOwner && isLastMember;

  const confirm = async () => {
    setError(undefined);
    setIsLeaving(true);
    try {
      await onConfirm();
    } catch {
      setError(
        deletesGroup
          ? "Couldn't delete the group. Please try again."
          : "Couldn't leave the group. Please try again.",
      );
    } finally {
      setIsLeaving(false);
    }
  };

  const onOpenChange = (details: DialogOpenChangeDetails) => {
    if (!details.open) setError(undefined);
    onChangeOpen(details);
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={onOpenChange} role="alertdialog" size="sm">
      <Dialog.Trigger asChild>
        <Button variant="outline" size="md">
          <LogoutRoundedIcon fontSize="small" />
          Leave group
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
                  <LogoutRoundedIcon fontSize="small" />
                </Flex>
                <Dialog.Title>Leave group</Dialog.Title>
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
                {mustTransfer ? (
                  <Text color="fg.muted">
                    You're the owner of {groupName}. Before you can leave, make another member the
                    owner from the members list. Or, to close the group down, delete it.
                  </Text>
                ) : deletesGroup ? (
                  <>
                    <Text color="fg.muted">
                      You're the only member of {groupName}, so leaving will delete the group. This
                      can't be undone.
                    </Text>
                    <Text color="fg.muted">Your games will stay in your library.</Text>
                  </>
                ) : (
                  <>
                    <Text color="fg.muted">
                      Leave {groupName}? You'll need a new invite to join again.
                    </Text>
                    <Text color="fg.muted">
                      Games you've shared with the group will no longer be shared with it. They'll
                      stay in your library.
                    </Text>
                  </>
                )}
              </Stack>
            </Dialog.Body>
            <Dialog.Footer>
              {mustTransfer ? (
                <Dialog.ActionTrigger asChild>
                  <Button variant="outline">OK</Button>
                </Dialog.ActionTrigger>
              ) : (
                <>
                  <Dialog.ActionTrigger asChild>
                    <Button variant="outline" disabled={isLeaving}>
                      Cancel
                    </Button>
                  </Dialog.ActionTrigger>
                  <Button colorPalette="red" loading={isLeaving} onClick={confirm}>
                    {deletesGroup ? "Leave and delete group" : "Leave group"}
                  </Button>
                </>
              )}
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
