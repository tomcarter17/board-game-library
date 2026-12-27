import { formatDate, type GroupMember } from "@board-game-library/data";
import { View } from "react-native";

import { Button } from "../components/button";
import { Initial } from "../components/initial";
import { ListCard, ListRow } from "../components/list-card";
import { Section } from "../components/section";
import { Text } from "../components/text";
import { OwnerBadge } from "./owner-badge";

interface MemberListProps {
  // Marks the signed-in user's own row. Usernames are unique, ignoring case
  currentUsername: string;
  members: GroupMember[];
  // Shows a "Make owner" button on every other member's row. Only pass this to the group's owner
  onMakeOwner?: (member: GroupMember) => void;
}

/** The part of a group's page with everyone in it. */
export function MemberList({ currentUsername, members, onMakeOwner }: MemberListProps) {
  return (
    <Section title="Members">
      <ListCard>
        {members.map((member, index) => (
          <ListRow key={member.id} isFirst={index === 0}>
            <Initial name={member.username} shape="circle" />
            <View className="min-w-0 flex-1">
              <Text className="font-medium" numberOfLines={1}>
                {member.username}
                {member.username.toLowerCase() === currentUsername.toLowerCase() && (
                  <Text className="text-muted-foreground font-normal"> (you)</Text>
                )}
              </Text>
              <Text variant="muted">Joined {formatDate(member.joinedAt)}</Text>
            </View>
            {member.role === "owner" && <OwnerBadge />}
            {onMakeOwner && member.role !== "owner" && (
              <Button
                aria-label={`Make ${member.username} the owner`}
                size="sm"
                variant="outline"
                onPress={() => onMakeOwner(member)}
              >
                <Text>Make owner</Text>
              </Button>
            )}
          </ListRow>
        ))}
      </ListCard>
    </Section>
  );
}
