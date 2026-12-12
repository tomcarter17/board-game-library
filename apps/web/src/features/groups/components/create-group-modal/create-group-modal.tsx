import {
  type CreateGroupRequest,
  createGroupSchema,
  GROUP_NAME_MAX_LENGTH,
} from "@board-game-library/api/group-schemas";
import {
  Alert,
  Button,
  CloseButton,
  Dialog,
  type DialogOpenChangeDetails,
  Field,
  Input,
  Portal,
  Stack,
} from "@chakra-ui/react";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import { useForm } from "@tanstack/react-form";
import { useState } from "react";

interface CreateGroupModalProps {
  isOpen: boolean;
  onChangeOpen: (details: DialogOpenChangeDetails) => void;
  onConfirm: (group: CreateGroupRequest) => Promise<void>;
}

function firstError(errors: ({ message: string } | undefined)[]) {
  return errors[0]?.message;
}

export default function CreateGroupModal({
  isOpen,
  onChangeOpen,
  onConfirm,
}: CreateGroupModalProps) {
  const [submitError, setSubmitError] = useState<string>();

  const form = useForm({
    defaultValues: { name: "" },
    validators: { onChange: createGroupSchema },
    onSubmit: async ({ value }) => {
      setSubmitError(undefined);
      try {
        // Send the trimmed name the schema produces, not the raw input
        await onConfirm(createGroupSchema.parse(value));
        form.reset();
      } catch {
        setSubmitError("Something went wrong. Please try again.");
      }
    },
  });

  const onOpenChange = (details: DialogOpenChangeDetails) => {
    if (!details.open) {
      form.reset();
      setSubmitError(undefined);
    }
    onChangeOpen(details);
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={onOpenChange}>
      <Dialog.Trigger asChild>
        <Button colorPalette="brand" size="md">
          <AddRoundedIcon fontSize="small" />
          Create group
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
                <Dialog.Title>Create group</Dialog.Title>
                <Dialog.Description color="fg.muted" fontSize="sm">
                  Start a group for the people you play with. You'll be its owner.
                </Dialog.Description>
              </Dialog.Header>
              <Dialog.Body>
                <Stack gap={5}>
                  {submitError && (
                    <Alert.Root status="error" rounded="lg">
                      <Alert.Indicator />
                      <Alert.Title>{submitError}</Alert.Title>
                    </Alert.Root>
                  )}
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
                            placeholder="e.g. Friday game night"
                            autoComplete="off"
                            maxLength={GROUP_NAME_MAX_LENGTH}
                          />
                          <Field.ErrorText>{error}</Field.ErrorText>
                        </Field.Root>
                      );
                    }}
                  </form.Field>
                </Stack>
              </Dialog.Body>
              <Dialog.Footer>
                <Dialog.ActionTrigger asChild>
                  <Button variant="outline">Cancel</Button>
                </Dialog.ActionTrigger>
                <form.Subscribe
                  selector={(state) =>
                    [state.canSubmit, state.isPristine, state.isSubmitting] as const
                  }
                >
                  {([canSubmit, isPristine, isSubmitting]) => (
                    <Button
                      colorPalette="brand"
                      disabled={!canSubmit || isPristine}
                      loading={isSubmitting}
                      type="submit"
                    >
                      Create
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
