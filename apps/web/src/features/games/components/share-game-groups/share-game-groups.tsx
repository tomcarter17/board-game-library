import type { Group } from "@board-game-library/data";
import { Alert, Card, Link, Stack, StackSeparator, Switch, Text } from "@chakra-ui/react";
import { Link as RouterLink } from "@tanstack/react-router";
import { useState } from "react";

interface ShareGameGroupsProps {
  // Every group the signed-in user belongs to
  groups: Group[];
  // The groups the game is currently shared with
  sharedGroupIds: string[];
  onShare: (groupId: string) => Promise<void>;
  onUnshare: (groupId: string) => Promise<void>;
}

// One switch per group the game's owner belongs to, to share the game with it or unshare it
export default function ShareGameGroups({
  groups,
  sharedGroupIds,
  onShare,
  onUnshare,
}: ShareGameGroupsProps) {
  // The group being changed, and what it's changing to, so the switch moves straight away
  const [pending, setPending] = useState<{ groupId: string; shared: boolean }>();
  const [error, setError] = useState<string>();

  const setShared = async (groupId: string, shared: boolean) => {
    setError(undefined);
    setPending({ groupId, shared });
    try {
      await (shared ? onShare(groupId) : onUnshare(groupId));
    } catch {
      setError(
        shared
          ? "Couldn't share the game. Please try again."
          : "Couldn't stop sharing the game. Please try again.",
      );
    } finally {
      setPending(undefined);
    }
  };

  if (groups.length === 0) {
    return (
      <Text color="fg.muted" fontSize="sm">
        You're not in any groups yet.{" "}
        <Link asChild color="brand.fg">
          <RouterLink to="/groups">Create or join a group</RouterLink>
        </Link>{" "}
        to share your games with the people you play with.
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
          {groups.map((group) => {
            const isPending = pending?.groupId === group.id;
            const checked = isPending ? pending.shared : sharedGroupIds.includes(group.id);

            return (
              <Stack as="li" key={group.id} paddingX={5} paddingY={3}>
                <Switch.Root
                  colorPalette="brand"
                  checked={checked}
                  // One change at a time, so a failure is clearly about one group
                  disabled={!!pending}
                  onCheckedChange={({ checked: shared }) => setShared(group.id, shared)}
                  justifyContent="space-between"
                  width="full"
                >
                  <Switch.Label fontWeight="medium" truncate>
                    {group.name}
                  </Switch.Label>
                  <Switch.HiddenInput />
                  <Switch.Control>
                    <Switch.Thumb />
                  </Switch.Control>
                </Switch.Root>
              </Stack>
            );
          })}
        </Stack>
      </Card.Root>
    </Stack>
  );
}
