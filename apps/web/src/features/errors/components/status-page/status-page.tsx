import { buttonTextVariants, buttonVariants, cn } from "@board-game-library/ui";
import { createLink } from "@tanstack/react-router";
import { type ComponentProps, createContext, type PropsWithChildren, use } from "react";

import LegalLinks from "@/features/legal/components/legal-links";

// True inside AppLayout, which already has the sidebar, <main> and footer
export const InAppLayoutContext = createContext(false);

// Lays out the shared not-found and error messages: in AppLayout's content area, or filling the
// window when there's no layout around them
export default function StatusPage({ children }: PropsWithChildren) {
  const isInAppLayout = use(InAppLayoutContext);

  if (isInAppLayout) return <div className="flex flex-col px-4 py-16 md:py-32">{children}</div>;

  return (
    <div className="bg-subtle flex min-h-dvh flex-col p-4">
      <main className="flex flex-1 flex-col justify-center">{children}</main>
      <LegalLinks />
    </div>
  );
}

interface HomeLinkProps extends ComponentProps<"a"> {
  variant?: "default" | "outline";
}

// Looks like the shared Button, but is a real link
export const HomeLink = createLink(({ className, variant, ...props }: HomeLinkProps) => (
  <a
    className={cn(
      "inline-flex",
      buttonVariants({ variant }),
      buttonTextVariants({ variant }),
      // The text's class turns them off, for text inside a button
      "pointer-events-auto",
      className,
    )}
    {...props}
  >
    Go home
  </a>
));
