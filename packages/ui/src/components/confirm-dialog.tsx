import { type ReactNode, useState } from "react";

import { Alert } from "./alert";
import { Button } from "./button";
import { Dialog, DialogMessage } from "./dialog";
import { DialogFooter, type DialogProps } from "./dialog-layout";
import { Text } from "./text";

interface ConfirmDialogProps extends Pick<
  DialogProps,
  "isOpen" | "onChangeOpen" | "title" | "icon" | "tone"
> {
  // What will happen
  children: ReactNode;
  confirmLabel: string;
  // Shown if onConfirm rejects
  errorMessage: string;
  // Closing the dialog afterwards, or navigating away, is left to the caller. Leave this out when
  // there's something the user must do first: they only get an OK button
  onConfirm?: () => Promise<void> | void;
}

/** Asks the user to confirm something, such as deleting a game. */
export function ConfirmDialog({
  children,
  confirmLabel,
  errorMessage,
  onConfirm,
  tone = "destructive",
  ...props
}: ConfirmDialogProps) {
  return (
    <Dialog isAlert tone={tone} {...props}>
      <ConfirmDialogContent
        confirmLabel={confirmLabel}
        confirmVariant={tone === "destructive" ? "destructive" : "default"}
        errorMessage={errorMessage}
        onClose={() => props.onChangeOpen(false)}
        onConfirm={onConfirm}
      >
        {children}
      </ConfirmDialogContent>
    </Dialog>
  );
}

interface ConfirmDialogContentProps extends Pick<
  ConfirmDialogProps,
  "children" | "confirmLabel" | "errorMessage" | "onConfirm"
> {
  confirmVariant: "default" | "destructive";
  onClose: () => void;
}

function ConfirmDialogContent({
  children,
  confirmLabel,
  confirmVariant,
  errorMessage,
  onClose,
  onConfirm,
}: ConfirmDialogContentProps) {
  const [isConfirming, setIsConfirming] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);

  const confirm = async () => {
    setHasFailed(false);
    setIsConfirming(true);
    try {
      await onConfirm?.();
    } catch {
      setHasFailed(true);
    } finally {
      setIsConfirming(false);
    }
  };

  return (
    <>
      {hasFailed && <Alert>{errorMessage}</Alert>}
      <DialogMessage>{children}</DialogMessage>
      <DialogFooter>
        <Button variant="outline" disabled={isConfirming} onPress={onClose}>
          <Text>{onConfirm ? "Cancel" : "OK"}</Text>
        </Button>
        {onConfirm && (
          <Button variant={confirmVariant} loading={isConfirming} onPress={() => void confirm()}>
            <Text>{confirmLabel}</Text>
          </Button>
        )}
      </DialogFooter>
    </>
  );
}
