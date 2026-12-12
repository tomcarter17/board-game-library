import type { Game } from "@/features/games/api";

export function pluralize(count: number, singular: string, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function formatPlayers({
  minimumPlayers,
  maximumPlayers,
}: Pick<Game, "minimumPlayers" | "maximumPlayers">) {
  if (minimumPlayers === maximumPlayers) {
    return pluralize(minimumPlayers, "player");
  }

  return `${minimumPlayers}–${maximumPlayers} players`;
}
