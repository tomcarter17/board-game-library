import {
  type CatalogGame,
  type CatalogSearchResult,
  useCatalogSearch,
} from "@board-game-library/data";
import { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, View } from "react-native";

import { Button } from "../components/button";
import { ExternalLink } from "../components/external-link";
import { Text } from "../components/text";
import { TextField } from "../components/text-field";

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

export function formatCatalogGame({
  name,
  yearPublished,
}: Pick<CatalogSearchResult, "name" | "yearPublished">) {
  return yearPublished ? `${name} (${yearPublished})` : name;
}

/**
 * Searches the game catalog by name. Picking a result loads the game's details and passes them to
 * onSelect. If the catalog is unavailable, the user can still fill in the form by hand.
 */
export function CatalogSearch({ searchGames, getGame, onSelect }: CatalogSearchProps) {
  const [search, setSearch] = useState("");
  const results = useCatalogSearch(useDebouncedValue(search.trim(), SEARCH_DELAY_MS), searchGames);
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
  } else if (results.data?.length === 0) {
    status = "No games found. Check the spelling, or fill in the game's details yourself.";
  }

  return (
    <View className="gap-2">
      <TextField
        label="Find a game"
        helpText="Pick a game to fill in its details, or fill them in yourself below."
        inputMode="search"
        enterKeyHint="search"
        value={search}
        onChangeText={setSearch}
        placeholder="Search by name"
        autoComplete="off"
        autoCorrect={false}
      />
      {results.isFetching && (
        <View className="flex-row items-center gap-2">
          <ActivityIndicator aria-hidden size="small" colorClassName="accent-muted-foreground" />
          <Text variant="muted">Searching…</Text>
        </View>
      )}
      {status && (
        <Text role="status" aria-live="polite" variant="muted">
          {status}
        </Text>
      )}
      {!!results.data?.length && (
        <ScrollView
          role="list"
          aria-label="Search results"
          className="border-border max-h-48 rounded-lg border"
          nestedScrollEnabled
          keyboardShouldPersistTaps="handled"
        >
          {results.data.map((result) => (
            <View key={result.catalogId} role="listitem">
              <Button
                variant="ghost"
                className="h-11 justify-start rounded-none sm:h-10"
                loading={loadingId === result.catalogId}
                disabled={loadingId !== undefined}
                onPress={() => void select(result)}
              >
                <Text className="shrink font-normal" numberOfLines={1}>
                  {formatCatalogGame(result)}
                </Text>
              </Button>
            </View>
          ))}
        </ScrollView>
      )}
      {/* BGG's terms require crediting it wherever its data is shown */}
      <Text variant="muted" className="text-xs">
        Game details from{" "}
        <ExternalLink href="https://boardgamegeek.com" className="text-xs">
          BoardGameGeek
        </ExternalLink>
      </Text>
    </View>
  );
}
