import {
  Alert,
  Button,
  CloseButton,
  Dialog,
  type DialogOpenChangeDetails,
  Flex,
  List,
  Portal,
  Stack,
  Text,
} from "@chakra-ui/react";
import PersonRemoveRoundedIcon from "@mui/icons-material/PersonRemoveRounded";
import { useState } from "react";

interface GroupToHandOver {
  id: string;
  name: string;
}

interface DeleteAccountModalProps {
  isOpen: boolean;
  onChangeOpen: (details: DialogOpenChangeDetails) => void;
  // Deletes the account. Resolves to the groups the user must hand over first, if any, in which case
  // nothing was deleted and the dialog lists them. Otherwise navigating away is left to the caller.
  // The dialog shows an error if this rejects
  onConfirm: () => Promise<GroupToHandOver[]>;
}

// A "Delete account" button, and the dialog it opens. The user confirms after being told what's
// deleted. If they own groups that have other members, they're told to hand those over first
export default function DeleteAccountModal({
  isOpen,
  onChangeOpen,
  onConfirm,
}: DeleteAccountModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string>();
  const [groupsToHandOver, setGroupsToHandOver] = useState<GroupToHandOver[]>([]);
  const mustHandOver = groupsToHandOver.length > 0;

  const confirm = async () => {
    setError(undefined);
    setIsDeleting(true);
    try {
      setGroupsToHandOver(await onConfirm());
    } catch {
      setError("Couldn't delete your account. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  const onOpenChange = (details: DialogOpenChangeDetails) => {
    if (!details.open) {
      setError(undefined);
      setGroupsToHandOver([]);
    }
    onChangeOpen(details);
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={onOpenChange} role="alertdialog" size="sm">
      <Dialog.Trigger asChild>
        <Button variant="outline" colorPalette="red" size="md" alignSelf="flex-start">
          <PersonRemoveRoundedIcon fontSize="small" />
          Delete account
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
                  <PersonRemoveRoundedIcon fontSize="small" />
                </Flex>
                <Dialog.Title>Delete account</Dialog.Title>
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
                {mustHandOver ? (
                  <>
                    <Text color="fg.muted">
                      You own groups that have other members. Before you can delete your account,
                      make another member the owner of each, from the group's members list:
                    </Text>
                    <List.Root paddingStart={5} color="fg">
                      {groupsToHandOver.map((group) => (
                        <List.Item key={group.id}>{group.name}</List.Item>
                      ))}
                    </List.Root>
                  </>
                ) : (
                  <>
                    <Text color="fg.muted">
                      Permanently delete your account? This happens straight away and can't be
                      undone.
                    </Text>
                    <Text color="fg.muted">
                      Your games, your username and your sign-in details will be deleted, and you'll
                      be removed from every group. Groups where you're the only member will be
                      deleted.
                    </Text>
                  </>
                )}
              </Stack>
            </Dialog.Body>
            <Dialog.Footer>
              {mustHandOver ? (
                <Dialog.ActionTrigger asChild>
                  <Button variant="outline">OK</Button>
                </Dialog.ActionTrigger>
              ) : (
                <>
                  <Dialog.ActionTrigger asChild>
                    <Button variant="outline" disabled={isDeleting}>
                      Cancel
                    </Button>
                  </Dialog.ActionTrigger>
                  <Button colorPalette="red" loading={isDeleting} onClick={confirm}>
                    Delete account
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
