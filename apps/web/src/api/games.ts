import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { type InferRequestType, type InferResponseType, parseResponse } from "hono/client";

import { getApiClient } from "./client";
import { QUERY_KEYS } from "./query-keys";

type GamesEndpoint = ReturnType<typeof getApiClient>["games"];
type GameEndpoint = GamesEndpoint[":gameId"];

export type Game = InferResponseType<GameEndpoint["$get"], 200>;
export type CreateGameRequest = InferRequestType<GamesEndpoint["$post"]>["json"];

const games = () => getApiClient().games;
const game = () => getApiClient().games[":gameId"];

// parseResponse throws a DetailedError on non-2xx responses and returns the typed JSON body
export async function getGameList() {
  return await parseResponse(games().$get());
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
  return await parseResponse(game().$get({ param: { gameId: id } }));
}

export async function createGame(input: CreateGameRequest) {
  return await parseResponse(games().$post({ json: input }));
}

export async function deleteGame(id: string) {
  await parseResponse(game().$delete({ param: { gameId: id } }));
}

// Both mutations refetch the game list once they settle, whether they succeeded or not
function useInvalidateGameList() {
  const queryClient = useQueryClient();

  return () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.GAMES });
}

export function useCreateGame() {
  const invalidateGameList = useInvalidateGameList();

  return useMutation({ mutationFn: createGame, onSettled: invalidateGameList });
}

export function useDeleteGame() {
  const invalidateGameList = useInvalidateGameList();

  return useMutation({ mutationFn: deleteGame, onSettled: invalidateGameList });
}
