import type { ReactNode } from "react";
import { View } from "react-native";

import { cn } from "../lib/utils";
import { Card } from "./card";
import { Text } from "./text";

export type StatCardTone = "brand" | "blue" | "orange";

const iconBackground: Record<StatCardTone, string> = {
  brand: "bg-brand-subtle",
  blue: "bg-blue-subtle",
  orange: "bg-orange-subtle",
};

interface StatCardProps {
  className?: string;
  helpText?: ReactNode;
  // Rendered by the app: the web and mobile apps have different icon libraries
  icon: ReactNode;
  label: string;
  tone?: StatCardTone;
  value: ReactNode;
}

export function StatCard({
  className,
  helpText,
  icon,
  label,
  tone = "brand",
  value,
}: StatCardProps) {
  return (
    <Card className={cn("flex-row gap-4 p-5", className)}>
      <View
        className={cn("size-10 items-center justify-center rounded-lg", iconBackground[tone])}
        aria-hidden
      >
        {icon}
      </View>
      <View className="min-w-0 flex-1 gap-1">
        <Text variant="muted">{label}</Text>
        <Text className="text-2xl font-semibold tracking-tight" numberOfLines={1}>
          {value}
        </Text>
        {helpText !== undefined && <Text variant="muted">{helpText}</Text>}
      </View>
    </Card>
  );
}
