import { cn } from "@board-game-library/ui";
import { Link } from "@tanstack/react-router";
import type { ComponentType } from "react";

interface SidebarLinkProps {
  active?: boolean;
  icon: ComponentType<{ fontSize?: "inherit" }>;
  iconOnly?: boolean;
  label: string;
  url: string;
}

export default function SidebarLink({
  active = false,
  icon: Icon,
  iconOnly = false,
  label,
  url,
}: SidebarLinkProps) {
  return (
    <Link
      to={url}
      aria-label={iconOnly ? label : undefined}
      aria-current={active ? "page" : undefined}
      className={cn(
        "focus-visible:ring-ring/50 flex shrink-0 items-center rounded-md text-sm font-medium transition-colors outline-none focus-visible:ring-[3px]",
        iconOnly ? "size-9 justify-center" : "h-10 gap-3 px-3",
        active
          ? "bg-brand-subtle text-brand-fg"
          : "text-muted-foreground hover:bg-accent hover:text-foreground",
      )}
    >
      <span className={cn("inline-flex", iconOnly ? "text-2xl" : "text-lg")}>
        <Icon fontSize="inherit" />
      </span>
      {!iconOnly && label}
    </Link>
  );
}
