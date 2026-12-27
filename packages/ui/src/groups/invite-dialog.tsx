import { useEffect, useState } from "react";

import { Alert } from "../components/alert";
import { Button } from "../components/button";
import { Dialog } from "../components/dialog";
import { DialogFooter } from "../components/dialog-layout";
import { Text } from "../components/text";
import { TextField } from "../components/text-field";

const COPIED_MS = 3000;

interface InviteDialogProps {
  groupName: string;
  isOpen: boolean;
  onChangeOpen: (isOpen: boolean) => void;
  // The apps reach the clipboard differently, so each passes its own way
  copyText: (text: string) => Promise<void>;
  // Creates an invite and resolves to its link
  onCreateLink: () => Promise<string>;
}

/** Where a group's owner creates links that let people join. */
export function InviteDialog({
  groupName,
  isOpen,
  onChangeOpen,
  copyText,
  onCreateLink,
}: InviteDialogProps) {
  return (
    <Dialog
      title="Invite people"
      description={`Share a link to ${groupName}. Each link lets one person join, and you can revoke it until it's used.`}
      isOpen={isOpen}
      onChangeOpen={onChangeOpen}
    >
      {/* The link can't be shown again, so it goes when the dialog closes */}
      <InviteContent
        copyText={copyText}
        onClose={() => onChangeOpen(false)}
        onCreateLink={onCreateLink}
      />
    </Dialog>
  );
}

function InviteContent({
  copyText,
  onClose,
  onCreateLink,
}: Pick<InviteDialogProps, "copyText" | "onCreateLink"> & { onClose: () => void }) {
  const [link, setLink] = useState<string>();
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string>();

  const createLink = async () => {
    setError(undefined);
    setIsCreating(true);
    try {
      setLink(await onCreateLink());
    } catch {
      setError("Couldn't create a link. Please try again.");
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <>
      {error && <Alert>{error}</Alert>}
      {link && (
        <TextField
          label="Invite link"
          helpText="Copy it now: for security, it won't be shown again."
          value={link}
          readOnly
          selectTextOnFocus
          className="text-sm"
          actions={
            // The key goes back to "Copy" for a new link
            <CopyButton
              key={link}
              onCopy={async () => {
                setError(undefined);
                try {
                  await copyText(link);
                  return true;
                } catch {
                  setError("Couldn't copy the link. Select it and copy it yourself.");
                  return false;
                }
              }}
            />
          }
        />
      )}
      <DialogFooter>
        <Button variant="outline" onPress={onClose}>
          <Text>{link ? "Done" : "Cancel"}</Text>
        </Button>
        <Button
          variant={link ? "outline" : "default"}
          loading={isCreating}
          onPress={() => void createLink()}
        >
          <Text>{link ? "Create another link" : "Create link"}</Text>
        </Button>
      </DialogFooter>
    </>
  );
}

// Resolves to whether it was copied
function CopyButton({ onCopy }: { onCopy: () => Promise<boolean> }) {
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (!isCopied) return undefined;
    const timeout = setTimeout(() => setIsCopied(false), COPIED_MS);
    return () => clearTimeout(timeout);
  }, [isCopied]);

  return (
    <Button
      variant="outline"
      className="h-11 sm:h-11"
      aria-label={isCopied ? "Copied" : "Copy to clipboard"}
      onPress={() => void onCopy().then(setIsCopied)}
    >
      <Text aria-live="polite">{isCopied ? "Copied" : "Copy"}</Text>
    </Button>
  );
}
