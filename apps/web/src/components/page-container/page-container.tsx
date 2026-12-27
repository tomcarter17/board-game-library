import type { PropsWithChildren, ReactNode } from "react";

import Breadcrumbs, { type Breadcrumb } from "../breadcrumbs";

interface PageContainerProps {
  actions?: ReactNode;
  breadcrumbs: Breadcrumb[];
  description?: ReactNode;
  title: string;
}

export default function PageContainer({
  actions,
  breadcrumbs,
  children,
  description,
  title,
}: PropsWithChildren<PageContainerProps>) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 md:gap-8 md:px-8 md:py-10">
      <div className="flex flex-col gap-3">
        {breadcrumbs.length > 0 && <Breadcrumbs items={breadcrumbs} />}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:flex-wrap sm:items-end">
          <div className="flex min-w-0 flex-col gap-1">
            <h1 className="text-2xl font-semibold tracking-tight break-words md:text-3xl">
              {title}
            </h1>
            {description && <p className="text-muted-foreground">{description}</p>}
          </div>
          {actions}
        </div>
      </div>
      {children}
    </div>
  );
}
