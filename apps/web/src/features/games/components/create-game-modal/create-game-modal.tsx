import { type CreateGameRequest, createGameSchema } from "@board-game-library/api/schemas";
import {
  Button,
  CloseButton,
  Dialog,
  type DialogOpenChangeDetails,
  Field,
  Input,
  Portal,
  SimpleGrid,
  Stack,
} from "@chakra-ui/react";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import { formOptions, useForm } from "@tanstack/react-form";

import PlayerCountField from "./player-count-field";

interface CreateGameModalProps {
  isOpen: boolean;
  onChangeOpen: (isOpen: DialogOpenChangeDetails) => void;
  onConfirm: (game: CreateGameRequest) => Promise<void>;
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

export default function CreateGameModal({ isOpen, onChangeOpen, onConfirm }: CreateGameModalProps) {
  const form = useForm({
    ...formOpts,
    validators: { onChange: createGameSchema },
    onSubmit: async ({ value }) => {
      await onConfirm(value);
      form.reset();
    },
  });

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
