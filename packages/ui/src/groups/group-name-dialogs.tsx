import {
  type CreateGroupRequest,
  GROUP_NAME_MAX_LENGTH,
  groupNameSchema,
  type RenameGroupRequest,
} from "@board-game-library/data";
import { useForm } from "@tanstack/react-form";
import { useState } from "react";
import { Platform } from "react-native";
import * as z from "zod";

import { Alert } from "../components/alert";
import { Button } from "../components/button";
import { Dialog } from "../components/dialog";
import { DialogFooter } from "../components/dialog-layout";
import { Form } from "../components/form";
import { Text } from "../components/text";
import { TextField } from "../components/text-field";

interface GroupNameDialogProps<T> {
  isOpen: boolean;
  onChangeOpen: (isOpen: boolean) => void;
  // Saves the group. The dialog shows an error if this rejects, and otherwise leaves closing it to
  // the caller
  onConfirm: (group: T) => Promise<void>;
}

/** Where a user names a new group. */
export function CreateGroupDialog({
  isOpen,
  onChangeOpen,
  onConfirm,
}: GroupNameDialogProps<CreateGroupRequest>) {
  return (
    <Dialog
      title="Create group"
      description="Start a group for the people you play with. You'll be its owner."
      isOpen={isOpen}
      onChangeOpen={onChangeOpen}
    >
      <GroupNameForm
        currentName=""
        submitLabel="Create"
        onCancel={() => onChangeOpen(false)}
        onSubmit={onConfirm}
      />
    </Dialog>
  );
}

/** Where a group's owner changes its name. */
export function RenameGroupDialog({
  groupName,
  isOpen,
  onChangeOpen,
  onConfirm,
}: GroupNameDialogProps<RenameGroupRequest> & { groupName: string }) {
  return (
    <Dialog
      title="Rename group"
      description="Every member will see the new name."
      isOpen={isOpen}
      onChangeOpen={onChangeOpen}
    >
      <GroupNameForm
        currentName={groupName}
        submitLabel="Save"
        onCancel={() => onChangeOpen(false)}
        onSubmit={onConfirm}
      />
    </Dialog>
  );
}

const formSchema = z.object({ name: groupNameSchema });

interface GroupNameFormProps {
  // Empty for a new group
  currentName: string;
  submitLabel: string;
  onCancel: () => void;
  onSubmit: (group: { name: string }) => Promise<void>;
}

function GroupNameForm({ currentName, submitLabel, onCancel, onSubmit }: GroupNameFormProps) {
  const [hasFailed, setHasFailed] = useState(false);

  const form = useForm({
    defaultValues: { name: currentName },
    validators: { onChange: formSchema },
    onSubmit: async ({ value }) => {
      setHasFailed(false);
      try {
        // Send the trimmed name the schema produces, not the raw input
        await onSubmit(formSchema.parse(value));
      } catch {
        setHasFailed(true);
      }
    },
  });

  // Nothing to save until the name actually changes
  const isUnchanged = (name: string) => name.trim() === currentName;

  const submit = () => {
    // The Enter key works only when the button does
    if (form.state.canSubmit && !isUnchanged(form.state.values.name)) void form.handleSubmit();
  };

  return (
    <>
      {hasFailed && <Alert>Something went wrong. Please try again.</Alert>}
      <Form onSubmit={submit}>
        <form.Field name="name">
          {(field) => (
            <TextField
              label="Name"
              value={field.state.value}
              error={field.state.meta.isTouched ? field.state.meta.errors[0]?.message : undefined}
              onBlur={field.handleBlur}
              onChangeText={field.handleChange}
              placeholder="e.g. Friday game night"
              autoComplete="off"
              maxLength={GROUP_NAME_MAX_LENGTH}
              enterKeyHint="done"
              blurOnSubmit={Platform.OS !== "web"}
              onSubmitEditing={submit}
            />
          )}
        </form.Field>
      </Form>
      <DialogFooter>
        <Button variant="outline" onPress={onCancel}>
          <Text>Cancel</Text>
        </Button>
        <form.Subscribe
          selector={(state) => [state.canSubmit, state.isSubmitting, state.values.name] as const}
        >
          {([canSubmit, isSubmitting, name]) => (
            <Button
              disabled={!canSubmit || isUnchanged(name)}
              loading={isSubmitting}
              onPress={submit}
            >
              <Text>{submitLabel}</Text>
            </Button>
          )}
        </form.Subscribe>
      </DialogFooter>
    </>
  );
}
