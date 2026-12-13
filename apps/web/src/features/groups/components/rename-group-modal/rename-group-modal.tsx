import {
  GROUP_NAME_MAX_LENGTH,
  type RenameGroupRequest,
  renameGroupSchema,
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
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import { useForm } from "@tanstack/react-form";
import { useState } from "react";

interface RenameGroupModalProps {
  groupName: string;
  isOpen: boolean;
  onChangeOpen: (details: DialogOpenChangeDetails) => void;
  // Renames the group. The dialog shows an error if this rejects, and otherwise leaves closing it
  // to the caller
  onConfirm: (group: RenameGroupRequest) => Promise<void>;
}

function firstError(errors: ({ message: string } | undefined)[]) {
  return errors[0]?.message;
}

// A "Rename" button, and the dialog it opens. Only the group's owner should be shown it
export default function RenameGroupModal({
  groupName,
  isOpen,
  onChangeOpen,
  onConfirm,
}: RenameGroupModalProps) {
  const [submitError, setSubmitError] = useState<string>();

  const form = useForm({
    defaultValues: { name: groupName },
    validators: { onChange: renameGroupSchema },
    onSubmit: async ({ value }) => {
      setSubmitError(undefined);
      try {
        // Send the trimmed name the schema produces, not the raw input
        await onConfirm(renameGroupSchema.parse(value));
      } catch {
        setSubmitError("Something went wrong. Please try again.");
      }
    },
  });

  const onOpenChange = (details: DialogOpenChangeDetails) => {
    // Start from the group's current name each time the dialog opens
    if (details.open) {
      form.reset({ name: groupName });
    } else {
      setSubmitError(undefined);
    }
    onChangeOpen(details);
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={onOpenChange}>
      <Dialog.Trigger asChild>
        <Button variant="outline" size="md">
          <EditRoundedIcon fontSize="small" />
          Rename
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
                <Dialog.Title>Rename group</Dialog.Title>
                <Dialog.Description color="fg.muted" fontSize="sm">
                  Every member will see the new name.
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
                    [state.canSubmit, state.isSubmitting, state.values.name.trim()] as const
                  }
                >
                  {([canSubmit, isSubmitting, name]) => (
                    <Button
                      colorPalette="brand"
                      // Nothing to save until the name actually changes
                      disabled={!canSubmit || name === groupName}
                      loading={isSubmitting}
                      type="submit"
                    >
                      Save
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
