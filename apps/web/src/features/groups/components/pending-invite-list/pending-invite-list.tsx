import type { GroupInvite } from "@board-game-library/data";
import { Alert, Button, Card, HStack, Stack, StackSeparator, Text } from "@chakra-ui/react";
import LinkRoundedIcon from "@mui/icons-material/LinkRounded";
import { useState } from "react";

interface PendingInviteListProps {
  invites: GroupInvite[];
  onRevoke: (inviteId: string) => Promise<void>;
}

const createdDate = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });

// The group's unused invite links, which its owner can revoke
export default function PendingInviteList({ invites, onRevoke }: PendingInviteListProps) {
  const [revokingId, setRevokingId] = useState<string>();
  const [error, setError] = useState<string>();

  const revoke = async (inviteId: string) => {
    setError(undefined);
    setRevokingId(inviteId);
    try {
      await onRevoke(inviteId);
    } catch {
      setError("Couldn't revoke the link. Please try again.");
    } finally {
      setRevokingId(undefined);
    }
  };

  if (invites.length === 0) {
    return (
      <Text color="fg.muted" fontSize="sm">
        No unused invite links.
      </Text>
    );
  }

  return (
    <Stack gap={3}>
      {error && (
        <Alert.Root status="error" rounded="lg">
          <Alert.Indicator />
          <Alert.Title>{error}</Alert.Title>
        </Alert.Root>
      )}
      <Card.Root variant="outline" rounded="xl" shadow="xs" overflow="hidden">
        <Stack as="ul" gap={0} listStyleType="none" separator={<StackSeparator />}>
          {invites.map((invite) => {
            const created = createdDate.format(new Date(invite.createdAt));

            return (
              <HStack as="li" key={invite.id} gap={3} paddingX={5} paddingY={3}>
                <LinkRoundedIcon aria-hidden fontSize="small" />
                <Stack gap={0} minWidth={0}>
                  <Text fontWeight="medium">Invite link</Text>
                  <Text fontSize="sm" color="fg.muted">
                    Created {created}
                  </Text>
                </Stack>
                <Button
                  aria-label={`Revoke invite link created ${created}`}
                  size="sm"
                  variant="outline"
                  colorPalette="red"
                  marginStart="auto"
                  loading={revokingId === invite.id}
                  disabled={!!revokingId && revokingId !== invite.id}
                  onClick={() => revoke(invite.id)}
                >
                  Revoke
                </Button>
              </HStack>
            );
          })}
        </Stack>
      </Card.Root>
    </Stack>
  );
}
