import {
  type CatalogGame,
  type CreateGameRequest,
  createGameSchema,
  MAX_PLAYERS,
} from "@board-game-library/data";
import { useForm } from "@tanstack/react-form";
import { useState } from "react";
import { Platform, View } from "react-native";

import { Alert } from "../components/alert";
import { Button } from "../components/button";
import { Dialog } from "../components/dialog";
import { DialogFooter } from "../components/dialog-layout";
import { Form } from "../components/form";
import { NumberField } from "../components/number-field";
import { Text } from "../components/text";
import { TextField } from "../components/text-field";
import { CatalogSearch, type CatalogSearchProps, formatCatalogGame } from "./catalog-search";

export interface CreateGameDialogProps {
  isOpen: boolean;
  onChangeOpen: (isOpen: boolean) => void;
  // Creates the game. The dialog shows an error if this rejects, and otherwise leaves closing it to
  // the caller
  onConfirm: (game: CreateGameRequest) => Promise<void>;
  // Look games up in the game catalog, to fill in the form
  searchCatalog: CatalogSearchProps["searchGames"];
  getCatalogGame: CatalogSearchProps["getGame"];
}

/** Where a user adds a game, by hand or from the game catalog. */
export function CreateGameDialog({
  isOpen,
  onChangeOpen,
  onConfirm,
  searchCatalog,
  getCatalogGame,
}: CreateGameDialogProps) {
  // The catalog game the form was filled in from. The user can still change the details after
  const [catalogGame, setCatalogGame] = useState<CatalogGame>();
  const [hasFailed, setHasFailed] = useState(false);

  // Out here rather than in the dialog's content, so closing it by accident keeps what they typed
  const form = useForm({
    defaultValues: { name: "", minimumPlayers: 1, maximumPlayers: 4 },
    validators: { onChange: createGameSchema },
    onSubmit: async ({ value }) => {
      setHasFailed(false);
      try {
        await onConfirm(catalogGame ? { ...value, catalogId: catalogGame.catalogId } : value);
        form.reset();
        setCatalogGame(undefined);
      } catch {
        setHasFailed(true);
      }
    },
  });

  const fillFromCatalog = (game: CatalogGame) => {
    setCatalogGame(game);
    form.setFieldValue("name", game.name);
    // Keep the form's counts where the catalog doesn't know them
    if (game.minimumPlayers) form.setFieldValue("minimumPlayers", game.minimumPlayers);
    if (game.maximumPlayers) form.setFieldValue("maximumPlayers", game.maximumPlayers);
  };

  const submit = () => {
    // The Enter key works only when the button does
    if (form.state.canSubmit && !form.state.isPristine) void form.handleSubmit();
  };

  return (
    <Dialog
      title="Create game"
      description="Add a game to your library."
      isOpen={isOpen}
      onChangeOpen={(open) => {
        if (!open) setHasFailed(false);
        onChangeOpen(open);
      }}
    >
      {hasFailed && <Alert>Something went wrong. Please try again.</Alert>}
      {catalogGame ? (
        <View className="border-border flex-row items-center justify-between gap-3 rounded-lg border p-3">
          <View className="min-w-0 flex-1">
            <Text variant="muted" className="text-xs">
              Filled in from
            </Text>
            <Text className="font-medium">{formatCatalogGame(catalogGame)}</Text>
          </View>
          <Button variant="outline" size="sm" onPress={() => setCatalogGame(undefined)}>
            <Text>Search again</Text>
          </Button>
        </View>
      ) : (
        <CatalogSearch
          searchGames={searchCatalog}
          getGame={getCatalogGame}
          onSelect={fillFromCatalog}
        />
      )}
      <View className="bg-border h-px" />
      <Form onSubmit={submit}>
        <form.Field name="name">
          {(field) => (
            <TextField
              label="Name"
              value={field.state.value}
              error={field.state.meta.isTouched ? field.state.meta.errors[0]?.message : undefined}
              onBlur={field.handleBlur}
              onChangeText={field.handleChange}
              placeholder="e.g. Wingspan"
              autoComplete="off"
              enterKeyHint="done"
              blurOnSubmit={Platform.OS !== "web"}
              onSubmitEditing={submit}
            />
          )}
        </form.Field>
        {/* Unlike the name, player range errors show before the field is touched */}
        <View className="gap-5 sm:flex-row sm:gap-4">
          {(["minimumPlayers", "maximumPlayers"] as const).map((name) => (
            <View key={name} className="sm:flex-1">
              <form.Field name={name}>
                {(field) => (
                  <NumberField
                    label={name === "minimumPlayers" ? "Minimum players" : "Maximum players"}
                    min={1}
                    max={MAX_PLAYERS}
                    value={field.state.value}
                    error={field.state.meta.errors[0]?.message}
                    onBlur={field.handleBlur}
                    onChange={field.handleChange}
                    onSubmitEditing={submit}
                  />
                )}
              </form.Field>
            </View>
          ))}
        </View>
      </Form>
      <DialogFooter>
        <Button variant="outline" onPress={() => onChangeOpen(false)}>
          <Text>Cancel</Text>
        </Button>
        <form.Subscribe
          selector={(state) => [state.canSubmit, state.isPristine, state.isSubmitting] as const}
        >
          {([canSubmit, isPristine, isSubmitting]) => (
            <Button disabled={!canSubmit || isPristine} loading={isSubmitting} onPress={submit}>
              <Text>Submit</Text>
            </Button>
          )}
        </form.Subscribe>
      </DialogFooter>
    </Dialog>
  );
}
