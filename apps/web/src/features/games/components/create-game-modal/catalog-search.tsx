import { Button, Field, HStack, Input, Link, Spinner, Stack, Text } from "@chakra-ui/react";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { QUERY_KEYS } from "@/api/query-keys";
import type { CatalogGame, CatalogSearchResult } from "@/features/catalog/api";

// The API rejects shorter searches
const MIN_SEARCH_LENGTH = 2;
const SEARCH_DELAY_MS = 300;

export interface CatalogSearchProps {
  searchGames: (search: string) => Promise<CatalogSearchResult[]>;
  getGame: (catalogId: string) => Promise<CatalogGame>;
  onSelect: (game: CatalogGame) => void;
}

// Waits until the user stops typing, so each keystroke doesn't send a search
function useDebouncedValue(value: string, delayMs: number) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timeout = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timeout);
  }, [value, delayMs]);

  return debounced;
}

function formatResult({ name, yearPublished }: CatalogSearchResult) {
  return yearPublished ? `${name} (${yearPublished})` : name;
}

// Searches the game catalog by name. Picking a result loads the game's details and passes them to
// onSelect. If the catalog is unavailable, the user can still fill in the form by hand
export default function CatalogSearch({ searchGames, getGame, onSelect }: CatalogSearchProps) {
  const [search, setSearch] = useState("");
  const query = useDebouncedValue(search.trim(), SEARCH_DELAY_MS);
  const enabled = query.length >= MIN_SEARCH_LENGTH;
  const results = useQuery({
    queryKey: [...QUERY_KEYS.CATALOG_SEARCH, query.toLowerCase()],
    queryFn: () => searchGames(query),
    enabled,
    retry: false,
    staleTime: Infinity,
  });
  // The result being loaded, and whether loading it failed
  const [loadingId, setLoadingId] = useState<string>();
  const [selectError, setSelectError] = useState(false);

  const select = async (result: CatalogSearchResult) => {
    setLoadingId(result.catalogId);
    setSelectError(false);
    try {
      onSelect(await getGame(result.catalogId));
    } catch {
      setSelectError(true);
    } finally {
      setLoadingId(undefined);
    }
  };

  let status: string | undefined;
  if (results.isError) {
    status = "Search isn't available right now. You can still fill in the game's details yourself.";
  } else if (selectError) {
    status = "Couldn't load that game's details. Try again, or fill them in yourself.";
  } else if (enabled && results.data?.length === 0) {
    status = "No games found. Check the spelling, or fill in the game's details yourself.";
  }

  return (
    <Stack gap={2}>
      <Field.Root>
        <Field.Label>Find a game</Field.Label>
        <Input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name"
          autoComplete="off"
        />
        <Field.HelperText>
          Pick a game to fill in its details, or fill them in yourself below.
        </Field.HelperText>
      </Field.Root>
      {enabled && results.isFetching && (
        <HStack color="fg.muted" fontSize="sm">
          <Spinner size="xs" />
          <Text>Searching…</Text>
        </HStack>
      )}
      {status && (
        // <output> announces changes to screen readers, like role="status"
        <Text as="output" color="fg.muted" fontSize="sm">
          {status}
        </Text>
      )}
      {enabled && !!results.data?.length && (
        <Stack
          as="ul"
          aria-label="Search results"
          gap={0}
          maxHeight="12rem"
          overflowY="auto"
          borderWidth="1px"
          rounded="lg"
          listStyleType="none"
        >
          {results.data.map((result) => (
            <li key={result.catalogId}>
              <Button
                variant="ghost"
                width="full"
                justifyContent="flex-start"
                rounded="none"
                fontWeight="normal"
                loading={loadingId === result.catalogId}
                disabled={loadingId !== undefined}
                onClick={() => select(result)}
              >
                {formatResult(result)}
              </Button>
            </li>
          ))}
        </Stack>
      )}
      {/* BGG's terms require crediting it wherever its data is shown */}
      <Text color="fg.muted" fontSize="xs">
        Game details from{" "}
        <Link href="https://boardgamegeek.com" target="_blank" rel="noreferrer" color="brand.fg">
          BoardGameGeek
        </Link>
      </Text>
    </Stack>
  );
}
