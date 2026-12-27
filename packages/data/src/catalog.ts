import { useQuery } from "@tanstack/react-query";
import { type InferResponseType, parseResponse } from "hono/client";

import { getApiClient } from "./client";
import { QUERY_KEYS } from "./query-keys";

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

// The API rejects shorter searches
const MIN_SEARCH_LENGTH = 2;

// Searches as the user types. Pass a debounced search, or every keystroke sends a request
export function useCatalogSearch(
  search: string,
  searchGames: (search: string) => Promise<CatalogSearchResult[]>,
) {
  return useQuery({
    queryKey: [...QUERY_KEYS.CATALOG_SEARCH, search.toLowerCase()],
    queryFn: () => searchGames(search),
    enabled: search.length >= MIN_SEARCH_LENGTH,
    retry: false,
    staleTime: Infinity,
  });
}
