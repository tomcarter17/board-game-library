import type { ReactNode } from "react";
import { Pressable, View } from "react-native";

import { cn } from "../lib/utils";
import { Card } from "./card";

/** A card of ListRows. */
export function ListCard({ children }: { children: ReactNode }) {
  return (
    <Card role="list" className="gap-0 overflow-hidden py-0">
      {children}
    </Card>
  );
}

interface ListRowProps {
  className?: string;
  children: ReactNode;
  // Every other row has a line above it
  isFirst: boolean;
  // Makes the whole row a link, for the mobile app. Needs a label, and nothing in the row can be
  // pressed on its own
  link?: { label: string; onPress: () => void };
}

export function ListRow({ className, children, isFirst, link }: ListRowProps) {
  const rowClassName = cn(
    "flex-row items-center gap-3 px-5 py-3",
    !isFirst && "border-border border-t",
    className,
  );

  if (link) {
    return (
      <Pressable
        role="link"
        aria-label={link.label}
        className={cn(rowClassName, "active:bg-accent")}
        onPress={link.onPress}
      >
        {children}
      </Pressable>
    );
  }

  return (
    <View role="listitem" className={rowClassName}>
      {children}
    </View>
  );
}
