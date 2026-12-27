import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

export interface Breadcrumb {
  title: ReactNode;
  url?: string;
}

export default function Breadcrumbs({ items }: { items: Breadcrumb[] }) {
  return (
    <nav aria-label="breadcrumb">
      <ol className="text-muted-foreground flex flex-wrap items-center gap-1.5 text-xs">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;

          return (
            <li key={index} className="flex min-w-0 items-center gap-1.5">
              {isLast || !item.url ? (
                <span
                  className="text-foreground min-w-0 break-words"
                  aria-current={isLast ? "page" : undefined}
                >
                  {item.title}
                </span>
              ) : (
                <Link className="hover:text-brand-fg" to={item.url}>
                  {item.title}
                </Link>
              )}
              {!isLast && <ChevronRightRoundedIcon className="shrink-0" sx={{ fontSize: 16 }} />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
