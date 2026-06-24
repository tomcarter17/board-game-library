export interface Game {
  createdAt: string;
  id: string;
  maximumPlayers: number;
  minimumPlayers: number;
  name: string;
  playCount: number;
  updatedAt: string;
}

export type CreateGameRequest = Omit<Game, "createdAt" | "id" | "playCount" | "updatedAt">;
