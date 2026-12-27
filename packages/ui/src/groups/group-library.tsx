import type { GroupGame } from "@board-game-library/data";
import type { ReactNode } from "react";

import { Card } from "../components/card";
import { EmptyState } from "../components/empty-state";
import { ListCard } from "../components/list-card";
import { Section } from "../components/section";
import { Text } from "../components/text";
import { GameRow } from "../games/game-row";

interface GroupLibraryProps {
  // Marks the signed-in user's own games. Usernames are unique, ignoring case
  currentUsername: string;
  emptyIcon: ReactNode;
  games: GroupGame[];
  // Wraps the name of one of the user's own games in the app's own router link. Only a game's owner
  // can open its page
  renderGameLink: (game: GroupGame, name: ReactNode) => ReactNode;
}

/** The part of a group's page with every game its members have shared, and who owns each. */
export function GroupLibrary({
  currentUsername,
  emptyIcon,
  games,
  renderGameLink,
}: GroupLibraryProps) {
  return (
    <Section
      title="Library"
      description="Games members have shared with the group. To share one of yours, open it from your games."
    >
      {games.length === 0 ? (
        <Card className="py-0">
          <EmptyState
            title="No games shared yet"
            description="Members can share games from their library on each game's page."
            icon={emptyIcon}
          />
        </Card>
      ) : (
        <ListCard>
          {games.map((game, index) => {
            const isOwn = game.owner.username.toLowerCase() === currentUsername.toLowerCase();

            return (
              <GameRow
                key={game.id}
                game={game}
                isFirst={index === 0}
                renderLink={isOwn ? (name) => renderGameLink(game, name) : undefined}
              >
                <Text variant="muted">{isOwn ? "Yours" : game.owner.username}</Text>
              </GameRow>
            );
          })}
        </ListCard>
      )}
    </Section>
  );
}
