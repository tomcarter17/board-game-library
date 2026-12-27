import type { Group } from "@board-game-library/data";
import { type ReactNode, useId, useState } from "react";
import { View } from "react-native";

import { Alert } from "../components/alert";
import { Card } from "../components/card";
import { SwitchField } from "../components/switch-field";
import { Text } from "../components/text";
import { cn } from "../lib/utils";

interface ShareGameProps {
  // Every group the signed-in user belongs to
  groups: Group[];
  // The groups the game is currently shared with
  sharedGroupIds: string[];
  onShare: (groupId: string) => Promise<unknown>;
  onUnshare: (groupId: string) => Promise<unknown>;
  // Wraps text in the app's own router link to the groups screen
  renderGroupsLink: (text: ReactNode) => ReactNode;
}

/** The part of a game's page where its owner shares it, with a switch for each of their groups. */
export function ShareGame(props: ShareGameProps) {
  const headingId = useId();

  return (
    <View role="region" aria-labelledby={headingId} className="gap-4">
      <View className="gap-1">
        <Text role="heading" aria-level={2} id={headingId} className="text-lg font-semibold">
          Share with groups
        </Text>
        <Text variant="muted">
          Members of these groups can see this game in the group's library. It stays in your
          library.
        </Text>
      </View>
      {props.groups.length > 0 ? <GroupSwitches {...props} /> : <NoGroups {...props} />}
    </View>
  );
}

function NoGroups({ renderGroupsLink }: ShareGameProps) {
  return (
    <Text variant="muted">
      You're not in any groups yet.{" "}
      {renderGroupsLink(
        <Text className="text-brand-fg text-sm underline">Create or join a group</Text>,
      )}{" "}
      to share your games with the people you play with.
    </Text>
  );
}

function GroupSwitches({ groups, sharedGroupIds, onShare, onUnshare }: ShareGameProps) {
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

  return (
    <View className="gap-3">
      {error && <Alert>{error}</Alert>}
      <Card role="list" className="gap-0 overflow-hidden py-0">
        {groups.map((group, index) => (
          <View
            key={group.id}
            role="listitem"
            className={cn(index > 0 && "border-border border-t")}
          >
            <SwitchField
              className="px-5 py-3"
              label={group.name}
              value={
                pending?.groupId === group.id ? pending.shared : sharedGroupIds.includes(group.id)
              }
              // One change at a time, so a failure is clearly about one group
              disabled={!!pending}
              onChangeValue={(shared) => void setShared(group.id, shared)}
            />
          </View>
        ))}
      </Card>
    </View>
  );
}
