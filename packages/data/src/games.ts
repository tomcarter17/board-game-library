import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { type InferRequestType, type InferResponseType, parseResponse } from "hono/client";

import { getApiClient } from "./client";
import { QUERY_KEYS } from "./query-keys";

type GamesEndpoint = ReturnType<typeof getApiClient>["games"];
type GameEndpoint = GamesEndpoint[":gameId"];

// The create game form's rules, the same in both apps
export { createGameSchema, MAX_PLAYERS } from "@board-game-library/api/schemas";

export type Game = InferResponseType<GameEndpoint["$get"], 200>;
export type SharedGroup = InferResponseType<GameEndpoint["groups"]["$get"], 200>[number];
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

// Both mutations refetch the game list once they settle, whether they succeeded or not. Deleting a
// game also unshares it, so group libraries are refetched too
function useInvalidateGameList() {
  const queryClient = useQueryClient();

  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.GAMES }),
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.GROUP_GAMES }),
    ]);
}

export function useCreateGame() {
  const invalidateGameList = useInvalidateGameList();

  return useMutation({ mutationFn: createGame, onSettled: invalidateGameList });
}

export function useDeleteGame() {
  const invalidateGameList = useInvalidateGameList();

  return useMutation({ mutationFn: deleteGame, onSettled: invalidateGameList });
}

// The groups a game is shared with, by name. Only the game's owner can see them
export async function getSharedGroups(gameId: string) {
  return await parseResponse(game().groups.$get({ param: { gameId } }));
}

export const getSharedGroupsQuery = (gameId: string) =>
  queryOptions({
    queryKey: [...QUERY_KEYS.GAME_SHARED_GROUPS, gameId],
    queryFn: () => getSharedGroups(gameId),
  });

export async function shareGame(gameId: string, groupId: string) {
  return await parseResponse(game().groups[":groupId"].$put({ param: { gameId, groupId } }));
}

export async function unshareGame(gameId: string, groupId: string) {
  await parseResponse(game().groups[":groupId"].$delete({ param: { gameId, groupId } }));
}

// Sharing and unsharing refetch the game's groups and the libraries of the groups involved
function useInvalidateSharing(gameId: string) {
  const queryClient = useQueryClient();

  return (groupId: string) =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: [...QUERY_KEYS.GAME_SHARED_GROUPS, gameId] }),
      queryClient.invalidateQueries({ queryKey: [...QUERY_KEYS.GROUP_GAMES, groupId] }),
    ]);
}

export function useShareGame(gameId: string) {
  const invalidateSharing = useInvalidateSharing(gameId);

  return useMutation({
    mutationFn: (groupId: string) => shareGame(gameId, groupId),
    onSettled: (_data, _error, groupId) => invalidateSharing(groupId),
  });
}

export function useUnshareGame(gameId: string) {
  const invalidateSharing = useInvalidateSharing(gameId);

  return useMutation({
    mutationFn: (groupId: string) => unshareGame(gameId, groupId),
    onSettled: (_data, _error, groupId) => invalidateSharing(groupId),
  });
}
