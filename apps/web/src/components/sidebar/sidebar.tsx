import { Avatar, Box, Flex, HStack, Separator, Stack, Text } from "@chakra-ui/react";
import CasinoRoundedIcon from "@mui/icons-material/CasinoRounded";
import ExtensionRoundedIcon from "@mui/icons-material/ExtensionRounded";
import SettingsRoundedIcon from "@mui/icons-material/SettingsRounded";
import { useLocation } from "@tanstack/react-router";

import SidebarLink from "./sidebar-link";
import SidebarUserCard from "./sidebar-user-card";

const user = {
  email: "johndoe@example.com",
  imageUrl:
    "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=286",
  name: "John Doe",
};

const links = [
  {
    icon: ExtensionRoundedIcon,
    label: "Games",
    url: "/",
    isActive: (path: string) => path === "/" || path.startsWith("/games"),
  },
  {
    icon: SettingsRoundedIcon,
    label: "Settings",
    url: "/settings",
    isActive: (path: string) => path.startsWith("/settings"),
  },
];

function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <HStack gap={3}>
      <Flex
        align="center"
        justify="center"
        boxSize={compact ? 8 : 10}
        flexShrink={0}
        rounded="lg"
        bg="brand.solid"
        color="brand.contrast"
        fontSize={compact ? "lg" : "xl"}
        shadow="sm"
      >
        <CasinoRoundedIcon fontSize="inherit" />
      </Flex>
      <Box lineHeight="short">
        <Text fontWeight="semibold" fontSize={compact ? "sm" : "md"} letterSpacing="tight">
          Board Game Library
        </Text>
        {!compact && (
          <Text fontSize="xs" color="fg.muted">
            Your tabletop collection
          </Text>
        )}
      </Box>
    </HStack>
  );
}

function MobileTopBar({ pathname }: { pathname: string }) {
  return (
    <Flex
      as="header"
      display={{ base: "flex", md: "none" }}
      position="sticky"
      top={0}
      zIndex="sticky"
      align="center"
      justify="space-between"
      gap={2}
      paddingX={4}
      paddingY={3}
      bg="bg"
      borderBottomWidth="1px"
      borderColor="border"
    >
      <BrandMark compact />
      <HStack as="nav" gap={1}>
        {links.map(({ isActive, ...link }) => (
          <SidebarLink key={link.url} {...link} active={isActive(pathname)} iconOnly />
        ))}
        <Avatar.Root size="xs" marginStart={1}>
          <Avatar.Fallback name={user.name} />
          <Avatar.Image src={user.imageUrl} />
        </Avatar.Root>
      </HStack>
    </Flex>
  );
}

function DesktopSidebar({ pathname }: { pathname: string }) {
  return (
    <Flex
      as="aside"
      display={{ base: "none", md: "flex" }}
      direction="column"
      position="sticky"
      top={0}
      height="100dvh"
      width="260px"
      flexShrink={0}
      gap={6}
      padding={5}
      bg="bg"
      borderRightWidth="1px"
      borderColor="border"
    >
      <BrandMark />
      <Stack as="nav" gap={1} flex={1}>
        <Text
          fontSize="xs"
          fontWeight="medium"
          textTransform="uppercase"
          letterSpacing="wider"
          color="fg.subtle"
          paddingX={3}
          marginBottom={1}
        >
          Menu
        </Text>
        {links.map(({ isActive, ...link }) => (
          <SidebarLink key={link.url} {...link} active={isActive(pathname)} />
        ))}
      </Stack>
      <Separator />
      <SidebarUserCard {...user} />
    </Flex>
  );
}

// Both are always rendered; CSS breakpoints decide which one is visible
export default function Sidebar() {
  const pathname = useLocation({ select: (location) => location.pathname });

  return (
    <>
      <MobileTopBar pathname={pathname} />
      <DesktopSidebar pathname={pathname} />
    </>
  );
}
