import { Box, Flex } from "@chakra-ui/react";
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
    <Flex minHeight="100dvh" direction={{ base: "column", md: "row" }}>
      <Sidebar user={user} onSignOut={signOut} />
      <Flex direction="column" flex="1" minWidth={0}>
        <Box as="main" flex="1">
          <InAppLayoutContext value={true}>{children}</InAppLayoutContext>
        </Box>
        <LegalLinks paddingBottom={6} />
      </Flex>
    </Flex>
  );
}
