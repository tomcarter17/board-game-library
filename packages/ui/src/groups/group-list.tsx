import { formatDate, type Group } from "@board-game-library/data";
import type { ReactNode } from "react";
import { Platform, View } from "react-native";

import { Card } from "../components/card";
import { EmptyState } from "../components/empty-state";
import { Initial } from "../components/initial";
import { Text } from "../components/text";
import { cn } from "../lib/utils";
import { OwnerBadge } from "./owner-badge";

interface GroupListProps {
  // Shown when there are no groups, e.g. a button to create one
  emptyAction?: ReactNode;
  emptyIcon: ReactNode;
  groups: Group[];
  // Wraps a group's name in the app's own router link. On the web, one with an absolutely positioned
  // ::after covers the group's whole card
  renderGroupLink: (group: Group, name: string) => ReactNode;
}

/** The groups screen's content: a card for each group the signed-in user belongs to. */
export function GroupList({ emptyAction, emptyIcon, groups, renderGroupLink }: GroupListProps) {
  if (groups.length === 0) {
    return (
      <Card className="py-0">
        <EmptyState
          title="No groups yet"
          description="Create a group for the people you play with."
          icon={emptyIcon}
          action={emptyAction}
        />
      </Card>
    );
  }

  return (
    <View
      role="list"
      className={cn("gap-4", Platform.select({ web: "sm:grid sm:grid-cols-2 lg:grid-cols-3" }))}
    >
      {groups.map((group) => (
        <Card
          key={group.id}
          role="listitem"
          className={cn(
            "flex-row items-start gap-3 p-5",
            Platform.select({ web: "transition-shadow hover:shadow-md" }),
          )}
        >
          <Initial name={group.name} />
          {/* react-native-web positions everything, which would keep the link's ::after in here */}
          <View className={cn("min-w-0 flex-1 gap-1", Platform.select({ web: "static" }))}>
            <Text
              role="heading"
              aria-level={2}
              className={cn("font-semibold", Platform.select({ web: "static" }))}
              numberOfLines={1}
            >
              {renderGroupLink(group, group.name)}
            </Text>
            <Text variant="muted">Created {formatDate(group.createdAt)}</Text>
          </View>
          {group.role === "owner" && <OwnerBadge />}
        </Card>
      ))}
    </View>
  );
}
