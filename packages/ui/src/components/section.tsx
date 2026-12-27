import { type ReactNode, useId } from "react";
import { View } from "react-native";

import { Text } from "./text";

interface SectionProps {
  title: string;
  description?: string;
  children: ReactNode;
}

/** A part of a screen with its own heading. Screen readers on the web list it as a region. */
export function Section({ title, description, children }: SectionProps) {
  const headingId = useId();

  return (
    <View role="region" aria-labelledby={headingId} className="gap-4">
      <View className="gap-1">
        <Text role="heading" aria-level={2} id={headingId} className="text-lg font-semibold">
          {title}
        </Text>
        {description && <Text variant="muted">{description}</Text>}
      </View>
      {children}
    </View>
  );
}
