import type { ReactNode } from "react";
import { View } from "react-native";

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
}

export function ListRow({ className, children, isFirst }: ListRowProps) {
  return (
    <View
      role="listitem"
      className={cn(
        "flex-row items-center gap-3 px-5 py-3",
        !isFirst && "border-border border-t",
        className,
      )}
    >
      {children}
    </View>
  );
}
