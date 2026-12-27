import { cn } from "@board-game-library/ui";
import CasinoRoundedIcon from "@mui/icons-material/CasinoRounded";
import ExtensionRoundedIcon from "@mui/icons-material/ExtensionRounded";
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";
import SettingsRoundedIcon from "@mui/icons-material/SettingsRounded";
import { useLocation } from "@tanstack/react-router";

import LogOutButton from "./log-out-button";
import SidebarLink from "./sidebar-link";
import SidebarUserCard from "./sidebar-user-card";
import UserAvatar from "./user-avatar";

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
    <div className="flex items-center gap-3">
      <span
        className={cn(
          "bg-primary text-primary-foreground flex shrink-0 items-center justify-center rounded-lg shadow-sm",
          compact ? "size-8 text-lg" : "size-10 text-xl",
        )}
      >
        <CasinoRoundedIcon fontSize="inherit" />
      </span>
      <div className="leading-snug">
        <p className={cn("font-semibold tracking-tight", compact && "text-sm")}>
          Board Game Library
        </p>
        {!compact && <p className="text-muted-foreground text-xs">Your tabletop collection</p>}
      </div>
    </div>
  );
}

function MobileTopBar({ pathname, user, onSignOut }: SidebarSectionProps) {
  return (
    // Over the page as it scrolls, and under dialogs, at 50
    <header className="bg-background border-border sticky top-0 z-10 flex items-center justify-between gap-2 border-b px-4 py-3 md:hidden">
      <BrandMark compact />
      <nav className="flex items-center gap-1" aria-label="Main">
        {links.map(({ isActive, ...link }) => (
          <SidebarLink key={link.url} {...link} active={isActive(pathname)} iconOnly />
        ))}
        <UserAvatar className="ml-1 size-8 text-xs" name={user.name} imageUrl={user.image} />
        <LogOutButton onSignOut={onSignOut} />
      </nav>
    </header>
  );
}

function DesktopSidebar({ pathname, user, onSignOut }: SidebarSectionProps) {
  return (
    <aside className="bg-background border-border sticky top-0 hidden h-dvh w-65 shrink-0 flex-col gap-6 border-r p-5 md:flex">
      <BrandMark />
      <nav className="flex flex-1 flex-col gap-1" aria-label="Main">
        <p className="text-muted-foreground mb-1 px-3 text-xs font-medium tracking-wider uppercase">
          Menu
        </p>
        {links.map(({ isActive, ...link }) => (
          <SidebarLink key={link.url} {...link} active={isActive(pathname)} />
        ))}
      </nav>
      <hr className="border-border" />
      <SidebarUserCard
        name={user.name}
        email={user.email}
        imageUrl={user.image}
        onSignOut={onSignOut}
      />
    </aside>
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
