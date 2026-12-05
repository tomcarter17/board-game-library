import type { Game } from "@/api/games";

export function getLibraryStats(games: Game[]) {
  let totalPlays = 0;
  let mostPlayed: Game | undefined;

  for (const game of games) {
    totalPlays += game.playCount;

    // Games with no plays never count as the most played
    if (game.playCount > (mostPlayed?.playCount ?? 0)) {
      mostPlayed = game;
    }
  }

  return { gameCount: games.length, totalPlays, mostPlayed };
}
