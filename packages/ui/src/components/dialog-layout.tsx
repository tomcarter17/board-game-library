import type { ReactNode } from "react";
import { View, type ViewProps } from "react-native";

import { cn } from "../lib/utils";
import { Button } from "./button";
import { Text } from "./text";

export interface DialogProps {
  isOpen: boolean;
  onChangeOpen: (isOpen: boolean) => void;
  title: string;
  // One of these must describe the dialog: this, or a DialogMessage in its content
  description?: string;
  icon?: ReactNode;
  // The colour behind the icon. Give the icon the matching text colour
  tone?: "destructive" | "orange";
  // Asks the user to confirm something, so pressing outside doesn't close it
  isAlert?: boolean;
  // Mounted each time the dialog opens, so state kept in here starts afresh
  children: ReactNode;
}

export const dialogPanelClass =
  "bg-popover border-border w-full gap-5 rounded-xl border p-6 shadow-lg shadow-black/5";

interface DialogHeaderProps extends Pick<DialogProps, "icon" | "tone"> {
  title: ReactNode;
  description?: ReactNode;
}

/** The top of a dialog. Used by Dialog, not by what's in it. */
export function DialogHeader({ title, description, icon, tone }: DialogHeaderProps) {
  return (
    // Leaves room for the close button
    <View className="flex-row items-center gap-3 pr-8">
      {icon && (
        <View
          aria-hidden
          className={cn(
            "bg-muted size-9 items-center justify-center rounded-full",
            tone === "destructive" && "bg-destructive-subtle",
            tone === "orange" && "bg-orange-subtle",
          )}
        >
          {icon}
        </View>
      )}
      <View className="min-w-0 flex-1 gap-1">
        {title}
        {description}
      </View>
    </View>
  );
}

/** The close button in a dialog's corner. Used by Dialog, not by what's in it. */
export function DialogCloseButton({ onPress }: { onPress: () => void }) {
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label="Close"
      hitSlop={6}
      className="absolute top-3 right-3"
      onPress={onPress}
    >
      <Text aria-hidden className="text-muted-foreground text-2xl leading-7 font-normal">
        ×
      </Text>
    </Button>
  );
}

/** A dialog's buttons. The main one goes last. */
export function DialogFooter({ className, ...props }: ViewProps) {
  return <View className={cn("flex-row flex-wrap justify-end gap-3", className)} {...props} />;
}
