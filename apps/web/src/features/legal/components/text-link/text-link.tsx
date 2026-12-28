import type { ComponentProps } from "react";

// A link inside a sentence
export default function TextLink({ children, ...props }: ComponentProps<"a">) {
  return (
    <a
      className="text-brand-fg decoration-brand-fg/30 hover:decoration-brand-fg underline underline-offset-3"
      {...props}
    >
      {children}
    </a>
  );
}
