import type { ReactNode } from "react";
import { View } from "react-native";

import { Card, CardContent, CardHeader } from "../components/card";
import { Text } from "../components/text";

interface AuthCardProps {
  title: string;
  description: string;
  // The app's logo. The apps have different icon libraries, so each passes its own
  icon: ReactNode;
  children: ReactNode;
  footer: ReactNode;
}

/** The card on the sign-in, sign-up and username screens. Each app centres it on its own screen. */
export function AuthCard({ title, description, icon, children, footer }: AuthCardProps) {
  return (
    <Card className="w-full max-w-sm self-center pt-8">
      <CardHeader className="items-center gap-3">
        <View className="bg-primary size-10 items-center justify-center rounded-lg" aria-hidden>
          {icon}
        </View>
        <View className="items-center gap-1">
          <Text variant="h4" aria-level={1} className="text-center">
            {title}
          </Text>
          <Text variant="muted" className="text-center">
            {description}
          </Text>
        </View>
      </CardHeader>
      <CardContent>{children}</CardContent>
      <View className="flex-row flex-wrap items-center justify-center px-6">{footer}</View>
    </Card>
  );
}
