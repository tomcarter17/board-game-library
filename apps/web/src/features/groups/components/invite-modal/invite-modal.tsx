import {
  Alert,
  Button,
  Clipboard,
  CloseButton,
  Dialog,
  type DialogOpenChangeDetails,
  Input,
  InputGroup,
  Portal,
  Stack,
  Text,
} from "@chakra-ui/react";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import ContentCopyRoundedIcon from "@mui/icons-material/ContentCopyRounded";
import PersonAddRoundedIcon from "@mui/icons-material/PersonAddRounded";
import { useState } from "react";

interface InviteModalProps {
  groupName: string;
  isOpen: boolean;
  onChangeOpen: (details: DialogOpenChangeDetails) => void;
  // Creates an invite and resolves to its link
  onCreateLink: () => Promise<string>;
}

export default function InviteModal({
  groupName,
  isOpen,
  onChangeOpen,
  onCreateLink,
}: InviteModalProps) {
  const [link, setLink] = useState<string>();
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string>();

  const createLink = async () => {
    setError(undefined);
    setIsCreating(true);
    try {
      setLink(await onCreateLink());
    } catch {
      setError("Couldn't create a link. Please try again.");
    } finally {
      setIsCreating(false);
    }
  };

  const onOpenChange = (details: DialogOpenChangeDetails) => {
    // The link can't be shown again, so a closed modal starts afresh
    if (!details.open) {
      setLink(undefined);
      setError(undefined);
    }
    onChangeOpen(details);
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={onOpenChange}>
      <Dialog.Trigger asChild>
        <Button colorPalette="brand" size="md">
          <PersonAddRoundedIcon fontSize="small" />
          Invite people
        </Button>
      </Dialog.Trigger>
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content rounded="xl" marginX={4}>
            <Dialog.Header flexDirection="column" alignItems="flex-start" gap={1}>
              <Dialog.Title>Invite people</Dialog.Title>
              <Dialog.Description color="fg.muted" fontSize="sm">
                Share a link to {groupName}. Each link lets one person join, and you can revoke it
                until it's used.
              </Dialog.Description>
            </Dialog.Header>
            <Dialog.Body>
              <Stack gap={4}>
                {error && (
                  <Alert.Root status="error" rounded="lg">
                    <Alert.Indicator />
                    <Alert.Title>{error}</Alert.Title>
                  </Alert.Root>
                )}
                {link && (
                  <Clipboard.Root value={link}>
                    <Stack gap={2}>
                      <Clipboard.Label fontWeight="medium" fontSize="sm">
                        Invite link
                      </Clipboard.Label>
                      <InputGroup
                        endElement={
                          <Clipboard.Trigger asChild>
                            <Button size="xs" variant="surface" marginEnd="-2">
                              <Clipboard.Indicator copied={<CheckRoundedIcon fontSize="inherit" />}>
                                <ContentCopyRoundedIcon fontSize="inherit" />
                              </Clipboard.Indicator>
                              <Clipboard.Indicator copied="Copied">Copy</Clipboard.Indicator>
                            </Button>
                          </Clipboard.Trigger>
                        }
                      >
                        <Clipboard.Input asChild>
                          <Input readOnly fontFamily="mono" fontSize="sm" />
                        </Clipboard.Input>
                      </InputGroup>
                      <Text color="fg.muted" fontSize="sm">
                        Copy it now: for security, it won't be shown again.
                      </Text>
                    </Stack>
                  </Clipboard.Root>
                )}
              </Stack>
            </Dialog.Body>
            <Dialog.Footer>
              <Dialog.ActionTrigger asChild>
                <Button variant="outline">{link ? "Done" : "Cancel"}</Button>
              </Dialog.ActionTrigger>
              <Button
                colorPalette="brand"
                variant={link ? "outline" : "solid"}
                loading={isCreating}
                onClick={createLink}
              >
                {link ? "Create another link" : "Create link"}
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
