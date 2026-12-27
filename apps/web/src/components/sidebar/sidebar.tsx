import { Avatar, Box, Flex, HStack, IconButton, Separator, Stack, Text } from "@chakra-ui/react";
import CasinoRoundedIcon from "@mui/icons-material/CasinoRounded";
import ExtensionRoundedIcon from "@mui/icons-material/ExtensionRounded";
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import SettingsRoundedIcon from "@mui/icons-material/SettingsRounded";
import { useLocation } from "@tanstack/react-router";

import SidebarLink from "./sidebar-link";
import SidebarUserCard from "./sidebar-user-card";

export interface SidebarUser {
  name: string;
  email: string;
  image: string | null;
}

interface SidebarSectionProps {
  pathname: string;
  user: SidebarUser;
  onSignOut: () => void;
}

const links = [
  {
    icon: ExtensionRoundedIcon,
    label: "Games",
    url: "/",
    isActive: (path: string) => path === "/" || path.startsWith("/games"),
  },
  {
    icon: GroupsRoundedIcon,
    label: "Groups",
    url: "/groups",
    isActive: (path: string) => path.startsWith("/groups"),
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

function MobileTopBar({ pathname, user, onSignOut }: SidebarSectionProps) {
  return (
    <Flex
      as="header"
      display={{ base: "flex", md: "none" }}
      position="sticky"
      top={0}
      // Over the page as it scrolls, and under dialogs, at 50
      zIndex={10}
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
          {user.image && <Avatar.Image src={user.image} />}
        </Avatar.Root>
        <IconButton
          aria-label="Log out"
          size="sm"
          variant="ghost"
          color="fg.muted"
          onClick={onSignOut}
        >
          <LogoutRoundedIcon fontSize="small" />
        </IconButton>
      </HStack>
    </Flex>
  );
}

function DesktopSidebar({ pathname, user, onSignOut }: SidebarSectionProps) {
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
      <SidebarUserCard
        name={user.name}
        email={user.email}
        imageUrl={user.image ?? undefined}
        onSignOut={onSignOut}
      />
    </Flex>
  );
}

// Both are always rendered; CSS breakpoints decide which one is visible
export default function Sidebar({ user, onSignOut }: Omit<SidebarSectionProps, "pathname">) {
  const pathname = useLocation({ select: (location) => location.pathname });

  return (
    <>
      <MobileTopBar pathname={pathname} user={user} onSignOut={onSignOut} />
      <DesktopSidebar pathname={pathname} user={user} onSignOut={onSignOut} />
    </>
  );
}
