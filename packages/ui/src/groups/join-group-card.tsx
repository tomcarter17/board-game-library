import { type InvitePreview, pluralize } from "@board-game-library/data";
import { type ReactNode, useState } from "react";
import { View } from "react-native";

import { Alert } from "../components/alert";
import { Button } from "../components/button";
import { Card } from "../components/card";
import { Initial } from "../components/initial";
import { Text } from "../components/text";

export const INVITE_GONE_MESSAGE =
  "This invite link has just been used or revoked. Ask the group's owner for a new one.";

interface JoinGroupCardProps {
  // Null when the invite can't be used
  preview: InvitePreview | null;
  // Resolves to a message to show if joining failed in a way the caller recognises
  onJoin: () => Promise<string | undefined>;
  // Shown when the invite can't be used
  invalidIcon: ReactNode;
  // Each app's own links, styled as buttons, to the user's groups and to the group
  groupsLink: ReactNode;
  renderGroupLink: (groupId: string) => ReactNode;
}

/** What someone sees after following an invite link. Each app centres it on its own screen. */
export function JoinGroupCard({
  preview,
  onJoin,
  invalidIcon,
  groupsLink,
  renderGroupLink,
}: JoinGroupCardProps) {
  if (!preview) {
    return (
      <Shell
        icon={
          <View
            aria-hidden
            className="bg-brand-subtle size-12 items-center justify-center rounded-lg"
          >
            {invalidIcon}
          </View>
        }
        title="This invite link doesn't work"
        description="It may have been used already or revoked. Ask the group's owner for a new link."
      >
        {groupsLink}
      </Shell>
    );
  }

  const { group, isMember } = preview;
  if (isMember) {
    return (
      <Shell
        icon={<Initial name={group.name} size="lg" />}
        title={`You're already in ${group.name}`}
        description="The invite link is still unused, so you can pass it on to someone else."
      >
        {renderGroupLink(group.id)}
      </Shell>
    );
  }

  return <Invitation preview={preview} onJoin={onJoin} />;
}

interface InvitationProps {
  preview: InvitePreview;
  onJoin: JoinGroupCardProps["onJoin"];
}

function Invitation({ preview, onJoin }: InvitationProps) {
  const { group, invitedBy, memberCount } = preview;
  const [isJoining, setIsJoining] = useState(false);
  const [error, setError] = useState<string>();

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
    <Shell
      icon={<Initial name={group.name} size="lg" />}
      eyebrow={`${invitedBy.username} invited you to join`}
      title={group.name}
      description={pluralize(memberCount, "member")}
    >
      {error && <Alert className="self-stretch">{error}</Alert>}
      <Button className="self-stretch" loading={isJoining} onPress={() => void join()}>
        <Text>Join group</Text>
      </Button>
      <Text className="text-muted-foreground text-center text-xs">
        Members will see your username, but never your email.
      </Text>
    </Shell>
  );
}

interface ShellProps {
  icon: ReactNode;
  // A line above the title
  eyebrow?: string;
  title: string;
  description: string;
  children: ReactNode;
}

function Shell({ icon, eyebrow, title, description, children }: ShellProps) {
  return (
    <Card className="w-full max-w-sm items-center gap-5 self-center px-6 py-8">
      {icon}
      <View className="items-center gap-1">
        {eyebrow && (
          <Text variant="muted" className="text-center">
            {eyebrow}
          </Text>
        )}
        <Text role="heading" aria-level={1} className="text-center text-lg font-semibold">
          {title}
        </Text>
        <Text variant="muted" className="text-center">
          {description}
        </Text>
      </View>
      {children}
    </Card>
  );
}
