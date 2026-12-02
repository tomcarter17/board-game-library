import type { Game, CreateGameRequest } from "@board-game-library/contracts";
import { queryOptions } from "@tanstack/react-query";

import { apiClient } from "./client";
import { QUERY_KEYS } from "./query-keys";

export async function getGameList() {
  return await apiClient.get<Game[]>("games").json();
}

export const getGameListQuery = () =>
  queryOptions({
    queryKey: QUERY_KEYS.GAMES,
    queryFn: getGameList,
  });

export const getGameDetailQuery = (id: string) =>
  queryOptions({
    queryKey: [...QUERY_KEYS.GAME_DETAIL, id],
    queryFn: () => getGame(id),
  });

export async function getGame(id: string) {
  return await apiClient.get<Game>(`games/${id}`).json();
}

export async function createGame(input: CreateGameRequest) {
  return await apiClient.post<Game>("games", { json: input }).json();
}

export async function deleteGame(id: string) {
  await apiClient.delete<{ id: string }>(`games/${id}`);
}
