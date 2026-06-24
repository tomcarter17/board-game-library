import {
  Button,
  CloseButton,
  Dialog,
  type DialogOpenChangeDetails,
  Field,
  Input,
  Portal,
  Stack,
} from "@chakra-ui/react";
import { formOptions, useForm } from "@tanstack/react-form";

import type { CreateGameRequest } from "../../types";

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

export default function CreateGameModal({ isOpen, onChangeOpen, onConfirm }: CreateGameModalProps) {
  const form = useForm({
    ...formOpts,
    onSubmit: async ({ value }) => {
      await onConfirm(value);
    },
  });

  return (
    <Dialog.Root open={isOpen} onOpenChange={onChangeOpen}>
      <Dialog.Trigger asChild>
        <Button size="sm">Create game</Button>
      </Dialog.Trigger>
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                e.stopPropagation();
                await form.handleSubmit();
              }}
            >
              <Dialog.Header>
                <Dialog.Title>Create game</Dialog.Title>
              </Dialog.Header>
              <Dialog.Body>
                <Stack gap={2}>
                  <form.Field
                    name="name"
                    validators={{
                      onChange: ({ value }) => (value === "" ? "You must enter a name" : undefined),
                    }}
                  >
                    {(field) => (
                      <Field.Root>
                        <Field.Label>Name</Field.Label>
                        <Input
                          name={field.name}
                          onChange={(e) => field.handleChange(e.target.value)}
                          required
                        />
                      </Field.Root>
                    )}
                  </form.Field>
                  <form.Field
                    name="minimumPlayers"
                    validators={{
                      onChange: ({ value }) =>
                        value === undefined
                          ? "You must enter a minimum number of players"
                          : undefined,
                    }}
                  >
                    {(field) => (
                      <Field.Root>
                        <Field.Label>Minimum players</Field.Label>
                        <Input
                          name={field.name}
                          onChange={(e) => field.handleChange(Number(e.target.value))}
                          required
                          type="number"
                        />
                      </Field.Root>
                    )}
                  </form.Field>
                  <form.Field
                    name="maximumPlayers"
                    validators={{
                      onChange: ({ value }) =>
                        value === undefined
                          ? "You must enter a maximum number of players"
                          : undefined,
                    }}
                  >
                    {(field) => (
                      <Field.Root>
                        <Field.Label>Maximum players</Field.Label>
                        <Input
                          name={field.name}
                          onChange={(e) => field.handleChange(Number(e.target.value))}
                          required
                          type="number"
                        />
                      </Field.Root>
                    )}
                  </form.Field>
                </Stack>
              </Dialog.Body>
              <Dialog.Footer>
                <Dialog.ActionTrigger asChild>
                  <form.Subscribe
                    selector={(formState) => [
                      formState.canSubmit,
                      formState.isPristine,
                      formState.isSubmitting,
                    ]}
                  >
                    {([canSubmit, isPristine, isSubmitting]) => (
                      <Button
                        disabled={!canSubmit || isPristine}
                        loading={isSubmitting}
                        type="submit"
                      >
                        Submit
                      </Button>
                    )}
                  </form.Subscribe>
                </Dialog.ActionTrigger>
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
