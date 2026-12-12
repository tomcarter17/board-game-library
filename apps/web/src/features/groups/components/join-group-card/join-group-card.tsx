import { Alert, Button, Card, Center, Flex, Heading, Stack, Text } from "@chakra-ui/react";
import LinkOffRoundedIcon from "@mui/icons-material/LinkOffRounded";
import { Link as RouterLink } from "@tanstack/react-router";
import { type ReactNode, useState } from "react";

import type { InvitePreview } from "@/features/groups/api";
import { pluralize } from "@/utils/format";

interface JoinGroupCardProps {
  // Null when the invite can't be used
  preview: InvitePreview | null;
  // Resolves to a message to show if joining failed in a way the caller recognises
  onJoin: () => Promise<string | undefined>;
}

export const INVITE_GONE_MESSAGE =
  "This invite link has just been used or revoked. Ask the group's owner for a new one.";

function Shell({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <Center paddingX={4} paddingY={{ base: 10, md: 20 }}>
      <Card.Root variant="outline" rounded="xl" shadow="sm" width="full" maxWidth="sm">
        <Card.Body alignItems="center" textAlign="center" gap={5} paddingY={8}>
          <Flex
            aria-hidden
            align="center"
            justify="center"
            boxSize={12}
            rounded="lg"
            bg="brand.subtle"
            color="brand.fg"
            fontSize="xl"
            fontWeight="semibold"
          >
            {icon}
          </Flex>
          {children}
        </Card.Body>
      </Card.Root>
    </Center>
  );
}

// What someone sees after following an invite link
export default function JoinGroupCard({ preview, onJoin }: JoinGroupCardProps) {
  const [isJoining, setIsJoining] = useState(false);
  const [error, setError] = useState<string>();

  if (!preview) {
    return (
      <Shell icon={<LinkOffRoundedIcon fontSize="inherit" />}>
        <Stack gap={1}>
          <Heading as="h1" size="lg">
            This invite link doesn't work
          </Heading>
          <Text color="fg.muted" fontSize="sm">
            It may have been used already or revoked. Ask the group's owner for a new link.
          </Text>
        </Stack>
        <Button asChild variant="outline">
          <RouterLink to="/groups">Go to your groups</RouterLink>
        </Button>
      </Shell>
    );
  }

  const { group, invitedBy, isMember, memberCount } = preview;
  const initial = group.name.charAt(0).toUpperCase();

  if (isMember) {
    return (
      <Shell icon={initial}>
        <Stack gap={1}>
          <Heading as="h1" size="lg">
            You're already in {group.name}
          </Heading>
          <Text color="fg.muted" fontSize="sm">
            The invite link is still unused, so you can pass it on to someone else.
          </Text>
        </Stack>
        <Button asChild colorPalette="brand">
          <RouterLink to="/groups/$groupId" params={{ groupId: group.id }}>
            Go to group
          </RouterLink>
        </Button>
      </Shell>
    );
  }

  const join = async () => {
    setError(undefined);
    setIsJoining(true);
    try {
      setError(await onJoin());
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsJoining(false);
    }
  };

  return (
    <Shell icon={initial}>
      <Stack gap={1}>
        <Text color="fg.muted" fontSize="sm">
          {invitedBy.username} invited you to join
        </Text>
        <Heading as="h1" size="lg">
          {group.name}
        </Heading>
        <Text color="fg.muted" fontSize="sm">
          {pluralize(memberCount, "member")}
        </Text>
      </Stack>
      {error && (
        <Alert.Root status="error" rounded="lg" textAlign="start">
          <Alert.Indicator />
          <Alert.Title>{error}</Alert.Title>
        </Alert.Root>
      )}
      <Button colorPalette="brand" width="full" loading={isJoining} onClick={join}>
        Join group
      </Button>
      <Text color="fg.muted" fontSize="xs">
        Members will see your username, but never your email.
      </Text>
    </Shell>
  );
}
