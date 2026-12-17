import { type CreateGameRequest, createGameSchema } from "@board-game-library/api/schemas";
import type { CatalogGame } from "@board-game-library/data";
import {
  Button,
  CloseButton,
  Dialog,
  type DialogOpenChangeDetails,
  Field,
  HStack,
  Input,
  Portal,
  Separator,
  SimpleGrid,
  Stack,
  Text,
} from "@chakra-ui/react";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import { formOptions, useForm } from "@tanstack/react-form";
import { useState } from "react";

import CatalogSearch, { type CatalogSearchProps } from "./catalog-search";
import PlayerCountField from "./player-count-field";

interface CreateGameModalProps {
  isOpen: boolean;
  onChangeOpen: (isOpen: DialogOpenChangeDetails) => void;
  onConfirm: (game: CreateGameRequest) => Promise<void>;
  // Look games up in the game catalog, to fill in the form
  searchCatalog: CatalogSearchProps["searchGames"];
  getCatalogGame: CatalogSearchProps["getGame"];
}

const formOpts = formOptions({
  defaultValues: {
    maximumPlayers: 4,
    minimumPlayers: 1,
    name: "",
  },
});

function firstError(errors: ({ message: string } | undefined)[]) {
  return errors[0]?.message;
}

export default function CreateGameModal({
  isOpen,
  onChangeOpen,
  onConfirm,
  searchCatalog,
  getCatalogGame,
}: CreateGameModalProps) {
  // The catalog game the form was filled in from. The user can still change the details after
  const [catalogGame, setCatalogGame] = useState<CatalogGame>();

  const form = useForm({
    ...formOpts,
    validators: { onChange: createGameSchema },
    onSubmit: async ({ value }) => {
      await onConfirm(catalogGame ? { ...value, catalogId: catalogGame.catalogId } : value);
      form.reset();
      setCatalogGame(undefined);
    },
  });

  const fillFromCatalog = (game: CatalogGame) => {
    setCatalogGame(game);
    form.setFieldValue("name", game.name);
    // Keep the form's counts where the catalog doesn't know them
    if (game.minimumPlayers) form.setFieldValue("minimumPlayers", game.minimumPlayers);
    if (game.maximumPlayers) form.setFieldValue("maximumPlayers", game.maximumPlayers);
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={onChangeOpen}>
      <Dialog.Trigger asChild>
        <Button colorPalette="brand" size="md">
          <AddRoundedIcon fontSize="small" />
          Create game
        </Button>
      </Dialog.Trigger>
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content rounded="xl" marginX={4}>
            <form
              noValidate
              onSubmit={async (e) => {
                e.preventDefault();
                e.stopPropagation();
                await form.handleSubmit();
              }}
            >
              <Dialog.Header flexDirection="column" alignItems="flex-start" gap={1}>
                <Dialog.Title>Create game</Dialog.Title>
                <Dialog.Description color="fg.muted" fontSize="sm">
                  Add a game to your library.
                </Dialog.Description>
              </Dialog.Header>
              <Dialog.Body>
                <Stack gap={5}>
                  {catalogGame ? (
                    <HStack justify="space-between" borderWidth="1px" rounded="lg" padding={3}>
                      <Stack gap={0}>
                        <Text fontSize="xs" color="fg.muted">
                          Filled in from
                        </Text>
                        <Text fontWeight="medium">
                          {catalogGame.yearPublished
                            ? `${catalogGame.name} (${catalogGame.yearPublished})`
                            : catalogGame.name}
                        </Text>
                      </Stack>
                      <Button variant="outline" size="sm" onClick={() => setCatalogGame(undefined)}>
                        Search again
                      </Button>
                    </HStack>
                  ) : (
                    <CatalogSearch
                      searchGames={searchCatalog}
                      getGame={getCatalogGame}
                      onSelect={fillFromCatalog}
                    />
                  )}
                  <Separator />
                  <form.Field name="name">
                    {(field) => {
                      const error = field.state.meta.isTouched
                        ? firstError(field.state.meta.errors)
                        : undefined;

                      return (
                        <Field.Root invalid={!!error} required>
                          <Field.Label>Name</Field.Label>
                          <Input
                            name={field.name}
                            value={field.state.value}
                            onBlur={field.handleBlur}
                            onChange={(e) => field.handleChange(e.target.value)}
                            placeholder="e.g. Wingspan"
                            autoComplete="off"
                          />
                          <Field.ErrorText>{error}</Field.ErrorText>
                        </Field.Root>
                      );
                    }}
                  </form.Field>
                  {/* Unlike the name, player range errors show before the field is touched */}
                  <SimpleGrid columns={2} gap={4}>
                    <form.Field name="minimumPlayers">
                      {(field) => (
                        <PlayerCountField
                          label="Minimum players"
                          name={field.name}
                          value={field.state.value}
                          error={firstError(field.state.meta.errors)}
                          onBlur={field.handleBlur}
                          onChange={field.handleChange}
                        />
                      )}
                    </form.Field>
                    <form.Field name="maximumPlayers">
                      {(field) => (
                        <PlayerCountField
                          label="Maximum players"
                          name={field.name}
                          value={field.state.value}
                          error={firstError(field.state.meta.errors)}
                          onBlur={field.handleBlur}
                          onChange={field.handleChange}
                        />
                      )}
                    </form.Field>
                  </SimpleGrid>
                </Stack>
              </Dialog.Body>
              <Dialog.Footer>
                <Dialog.ActionTrigger asChild>
                  <Button variant="outline">Cancel</Button>
                </Dialog.ActionTrigger>
                <form.Subscribe
                  selector={(formState) => [
                    formState.canSubmit,
                    formState.isPristine,
                    formState.isSubmitting,
                  ]}
                >
                  {([canSubmit, isPristine, isSubmitting]) => (
                    <Button
                      colorPalette="brand"
                      disabled={!canSubmit || isPristine}
                      loading={isSubmitting}
                      type="submit"
                    >
                      Submit
                    </Button>
                  )}
                </form.Subscribe>
              </Dialog.Footer>
              <Dialog.CloseTrigger asChild>
                <CloseButton size="sm" />
              </Dialog.CloseTrigger>
            </form>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
