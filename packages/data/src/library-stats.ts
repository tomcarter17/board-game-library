import type { Game } from "./games";

export interface LibraryStats<T> {
  totalPlays: number;
  // The game with the most plays, or undefined if no game has been played. The first one wins a tie
  mostPlayed: T | undefined;
}

export function getLibraryStats<T extends Pick<Game, "playCount">>(games: T[]): LibraryStats<T> {
  const totalPlays = games.reduce((sum, game) => sum + game.playCount, 0);

  // Games with no plays never count as the most played
  const mostPlayed = games.reduce<T | undefined>(
    (best, game) => (game.playCount > (best?.playCount ?? 0) ? game : best),
    undefined,
  );

  return { totalPlays, mostPlayed };
}
