import { createContext, type PropsWithChildren, use } from "react";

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
