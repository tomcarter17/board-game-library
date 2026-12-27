import type { ReactNode } from "react";
import { Linking, Platform } from "react-native";

import { cn } from "../lib/utils";
import { Text } from "./text";

interface ExternalLinkProps {
  className?: string;
  children: ReactNode;
  href: string;
}

/** A link to another site, within text. Opens in a new tab or, on a phone, the browser. */
export function ExternalLink({ className, children, href }: ExternalLinkProps) {
  // react-native-web's props for a real link, which React Native's types don't have
  const linkProps = Platform.select<object>({
    web: { href, hrefAttrs: { target: "_blank", rel: "noreferrer" } },
    default: { onPress: () => void Linking.openURL(href) },
  });

  return (
    <Text role="link" className={cn("text-brand-fg underline", className)} {...linkProps}>
      {children}
    </Text>
  );
}
