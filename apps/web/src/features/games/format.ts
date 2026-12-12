import { pluralize } from "@/utils/format";

import type { Game } from "./api";

export function formatPlayers({
  minimumPlayers,
  maximumPlayers,
}: Pick<Game, "minimumPlayers" | "maximumPlayers">) {
  if (minimumPlayers === maximumPlayers) {
    return pluralize(minimumPlayers, "player");
  }

  return `${minimumPlayers}–${maximumPlayers} players`;
}
