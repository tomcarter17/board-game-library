import { formatPlayers, type Game } from "@board-game-library/data";
import type { ComponentProps, ReactNode } from "react";
import { Platform, View } from "react-native";

import { Initial } from "../components/initial";
import { ListRow } from "../components/list-card";
import { Text } from "../components/text";
import { cn } from "../lib/utils";

interface GameRowProps {
  // What's at the end of the row
  children?: ReactNode;
  game: Pick<Game, "name" | "minimumPlayers" | "maximumPlayers">;
  isFirst: boolean;
  // Makes the whole row a link, instead of only the name
  link?: ComponentProps<typeof ListRow>["link"];
  // Wraps the game's name in the app's own router link
  renderLink?: (name: ReactNode) => ReactNode;
}

/** A game in a list, with how many people can play it. */
export function GameRow({
  children,
  game,
  isFirst,
  link,
  renderLink = (name) => name,
}: GameRowProps) {
  return (
    <ListRow isFirst={isFirst} link={link}>
      <Initial name={game.name} />
      <View className="min-w-0 flex-1">
        {renderLink(
          // Inside a link, it has to be a block for a long name to be cut short
          <Text className={cn("font-medium", Platform.select({ web: "block" }))} numberOfLines={1}>
            {game.name}
          </Text>,
        )}
        <Text variant="muted">{formatPlayers(game)}</Text>
      </View>
      {children}
    </ListRow>
  );
}
