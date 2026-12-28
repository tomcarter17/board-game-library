import { AuthCard, cn } from "@board-game-library/ui";
import { createLink } from "@tanstack/react-router";
import { Dice5Icon } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

import LegalLinks from "@/features/legal/components/legal-links";

interface AuthPageProps {
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
}

// The sign-in, sign-up and username pages' layout: the card both apps share, centred on the page
export default function AuthPage({ children, ...props }: AuthPageProps) {
  return (
    <div className="bg-subtle flex min-h-dvh flex-col items-center justify-center gap-6 p-4">
      <AuthCard {...props} icon={<Dice5Icon className="size-6 text-primary-foreground" />}>
        {children}
      </AuthCard>
      <LegalLinks />
    </div>
  );
}

// A link inside the card's text
export const AuthLink = createLink(({ children, className, ...props }: ComponentProps<"a">) => (
  <a className={cn("text-brand-fg underline-offset-4 hover:underline", className)} {...props}>
    {children}
  </a>
));
