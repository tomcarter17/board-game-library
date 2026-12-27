import { buttonTextVariants, buttonVariants, cn } from "@board-game-library/ui";
import { createLink } from "@tanstack/react-router";
import type { ComponentProps } from "react";

interface ButtonLinkProps extends ComponentProps<"a"> {
  variant?: "default" | "outline";
}

// Looks like the shared Button, but is a real link
const ButtonLink = createLink(({ className, variant, children, ...props }: ButtonLinkProps) => (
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
    {children}
  </a>
));

export default ButtonLink;
