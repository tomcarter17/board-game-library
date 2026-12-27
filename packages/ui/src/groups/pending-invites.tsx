import { formatDate, type GroupInvite } from "@board-game-library/data";
import { type ReactNode, useState } from "react";
import { View } from "react-native";

import { Alert } from "../components/alert";
import { Button } from "../components/button";
import { ListCard, ListRow } from "../components/list-card";
import { Section } from "../components/section";
import { Text } from "../components/text";

interface PendingInvitesProps {
  icon: ReactNode;
  invites: GroupInvite[];
  onRevoke: (inviteId: string) => Promise<unknown>;
}

/** The part of a group's page with its unused invite links, which only its owner sees. */
export function PendingInvites({ icon, invites, onRevoke }: PendingInvitesProps) {
  const [revokingId, setRevokingId] = useState<string>();
  const [hasFailed, setHasFailed] = useState(false);

  const revoke = async (inviteId: string) => {
    setHasFailed(false);
    setRevokingId(inviteId);
    try {
      await onRevoke(inviteId);
    } catch {
      setHasFailed(true);
    } finally {
      setRevokingId(undefined);
    }
  };

  return (
    <Section
      title="Invite links"
      description="Links you've created that haven't been used yet. Only you can see these."
    >
      {hasFailed && <Alert>Couldn't revoke the link. Please try again.</Alert>}
      {invites.length === 0 ? (
        <Text variant="muted">No unused invite links.</Text>
      ) : (
        <ListCard>
          {invites.map((invite, index) => {
            const created = formatDate(invite.createdAt);

            return (
              <ListRow key={invite.id} isFirst={index === 0}>
                <View aria-hidden>{icon}</View>
                <View className="min-w-0 flex-1">
                  <Text className="font-medium">Invite link</Text>
                  <Text variant="muted">Created {created}</Text>
                </View>
                <Button
                  aria-label={`Revoke invite link created ${created}`}
                  size="sm"
                  variant="outline"
                  loading={revokingId === invite.id}
                  disabled={!!revokingId}
                  onPress={() => void revoke(invite.id)}
                >
                  <Text className="text-destructive-fg">Revoke</Text>
                </Button>
              </ListRow>
            );
          })}
        </ListCard>
      )}
    </Section>
  );
}
