import { type InferResponseType, parseResponse } from "hono/client";

import { getApiClient } from "@/api/client";

type CatalogGamesEndpoint = ReturnType<typeof getApiClient>["catalog"]["games"];

// The catalog of published games, used to fill in a game's details when adding it
export type CatalogSearchResult = InferResponseType<CatalogGamesEndpoint["$get"], 200>[number];
export type CatalogGame = InferResponseType<CatalogGamesEndpoint[":catalogId"]["$get"], 200>;

const catalogGames = () => getApiClient().catalog.games;

// Throws when the catalog is unavailable (503), so the user can add the game by hand instead
export async function searchCatalogGames(search: string) {
  return await parseResponse(catalogGames().$get({ query: { search } }));
}

export async function getCatalogGame(catalogId: string) {
  return await parseResponse(catalogGames()[":catalogId"].$get({ param: { catalogId } }));
}
