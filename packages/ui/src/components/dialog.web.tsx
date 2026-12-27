import * as RadixDialog from "@radix-ui/react-dialog";
import { type ReactNode, useRef } from "react";
import { View } from "react-native";

import { cn } from "../lib/utils";
import {
  DialogCloseButton,
  DialogHeader,
  dialogPanelClass,
  type DialogProps,
} from "./dialog-layout";
import { Text } from "./text";

// The part of the browser's document used here. This package has no DOM types
interface BrowserDocument {
  activeElement: { focus: () => void } | null;
}

const getFocused = () =>
  (globalThis as unknown as { document: BrowserDocument }).document.activeElement;

/**
 * A dialog over the rest of the page. This is the web version, on Radix, which keeps the keyboard and
 * screen readers inside. dialog.tsx is the one for iOS and Android.
 */
export function Dialog({
  isOpen,
  onChangeOpen,
  title,
  description,
  icon,
  tone,
  isAlert = false,
  children,
}: DialogProps) {
  // What had the focus before, usually the button that opened the dialog
  const openedFrom = useRef<BrowserDocument["activeElement"]>(null);

  return (
    <RadixDialog.Root open={isOpen} onOpenChange={onChangeOpen}>
      <RadixDialog.Portal>
        {/* Scrolls when the dialog is taller than the window */}
        <RadixDialog.Overlay className="fixed inset-0 z-50 overflow-y-auto bg-black/50 transition-opacity duration-150 motion-reduce:transition-none starting:opacity-0">
          <div className="flex min-h-full items-center justify-center p-4">
            <RadixDialog.Content
              role={isAlert ? "alertdialog" : "dialog"}
              aria-modal
              className={cn(
                "relative flex flex-col outline-none",
                dialogPanelClass,
                isAlert ? "max-w-md" : "max-w-lg",
              )}
              onOpenAutoFocus={() => {
                openedFrom.current = getFocused();
              }}
              onCloseAutoFocus={(event) => {
                // Radix would look for its own trigger button, which we don't use
                event.preventDefault();
                openedFrom.current?.focus();
              }}
              onInteractOutside={(event) => {
                if (isAlert) event.preventDefault();
              }}
            >
              <DialogHeader
                title={
                  <RadixDialog.Title asChild>
                    <Text role="heading" aria-level={2} className="text-lg font-semibold">
                      {title}
                    </Text>
                  </RadixDialog.Title>
                }
                description={
                  description && (
                    <RadixDialog.Description asChild>
                      <Text variant="muted">{description}</Text>
                    </RadixDialog.Description>
                  )
                }
                icon={icon}
                tone={tone}
              />
              {children}
              <DialogCloseButton onPress={() => onChangeOpen(false)} />
            </RadixDialog.Content>
          </div>
        </RadixDialog.Overlay>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}

/** What an alert dialog says. Screen readers read it out when the dialog opens. */
export function DialogMessage({ children }: { children: ReactNode }) {
  return (
    <RadixDialog.Description asChild>
      <View className="gap-3">{children}</View>
    </RadixDialog.Description>
  );
}
