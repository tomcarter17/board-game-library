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
import WorkspacePremiumRoundedIcon from "@mui/icons-material/WorkspacePremiumRounded";
import { useState } from "react";

interface TransferOwnershipModalProps {
  groupName: string;
  // The member who would become the owner. Keep it set while the dialog closes, so its text doesn't
  // change during the closing animation
  newOwnerUsername: string;
  isOpen: boolean;
  onChangeOpen: (details: DialogOpenChangeDetails) => void;
  // Transfers ownership. The dialog shows an error if this rejects, and otherwise leaves closing
  // it to the caller
  onConfirm: () => Promise<void>;
}

// Asks the owner to confirm before handing their group to another member
export default function TransferOwnershipModal({
  groupName,
  newOwnerUsername,
  isOpen,
  onChangeOpen,
  onConfirm,
}: TransferOwnershipModalProps) {
  const [isTransferring, setIsTransferring] = useState(false);
  const [error, setError] = useState<string>();

  const confirm = async () => {
    setError(undefined);
    setIsTransferring(true);
    try {
      await onConfirm();
    } catch {
      setError("Couldn't transfer ownership. Please try again.");
    } finally {
      setIsTransferring(false);
    }
  };

  const onOpenChange = (details: DialogOpenChangeDetails) => {
    if (!details.open) setError(undefined);
    onChangeOpen(details);
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={onOpenChange} role="alertdialog" size="sm">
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
                  bg="orange.subtle"
                  color="orange.fg"
                >
                  <WorkspacePremiumRoundedIcon fontSize="small" />
                </Flex>
                <Dialog.Title>Transfer ownership</Dialog.Title>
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
                <Text color="fg.muted">
                  Make {newOwnerUsername} the owner of {groupName}? This happens straight away.
                </Text>
                <Text color="fg.muted">
                  You'll become an ordinary member, and your unused invite links will stop working.
                  Only {newOwnerUsername} will be able to make you the owner again.
                </Text>
              </Stack>
            </Dialog.Body>
            <Dialog.Footer>
              <Dialog.ActionTrigger asChild>
                <Button variant="outline" disabled={isTransferring}>
                  Cancel
                </Button>
              </Dialog.ActionTrigger>
              <Button colorPalette="orange" loading={isTransferring} onClick={confirm}>
                Transfer ownership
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
