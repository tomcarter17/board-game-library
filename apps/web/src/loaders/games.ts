import { apiClient } from "api/client";
import type { Game, CreateGameRequest } from "types";

export async function getGameList() {
  return await apiClient.get<Game[]>("games").json();
}

export async function getGame(id: string) {
  return await apiClient.get<Game>(`games/${id}`).json();
}

export async function createGame(name: CreateGameRequest) {
  return await apiClient.post<Game>("games", { json: { name } }).json();
}

export async function deleteGame(id: string) {
  await apiClient.delete<{ id: string }>(`games/${id}`);
}
