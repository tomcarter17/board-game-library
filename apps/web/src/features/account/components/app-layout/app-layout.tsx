import type { ComponentProps, PropsWithChildren } from "react";

import { useSignOut } from "@/auth/use-sign-out";
import Sidebar from "@/components/sidebar";
import { InAppLayoutContext } from "@/features/errors/components/status-page";
import LegalLinks from "@/features/legal/components/legal-links";

type AppLayoutProps = PropsWithChildren<Pick<ComponentProps<typeof Sidebar>, "user">>;

// The sidebar and footer around every page a signed-in user sees
export default function AppLayout({ user, children }: AppLayoutProps) {
  const signOut = useSignOut();

  return (
    <div className="bg-subtle text-foreground flex min-h-dvh flex-col font-sans md:flex-row">
      <Sidebar user={user} onSignOut={signOut} />
      <div className="flex min-w-0 flex-1 flex-col">
        <main className="flex-1">
          <InAppLayoutContext value={true}>{children}</InAppLayoutContext>
        </main>
        <LegalLinks className="pb-6" />
      </div>
    </div>
  );
}
