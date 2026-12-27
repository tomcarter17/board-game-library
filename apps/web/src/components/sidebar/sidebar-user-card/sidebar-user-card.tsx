import LogOutButton from "../log-out-button";
import UserAvatar from "../user-avatar";

interface SidebarUserCardProps {
  email: string;
  imageUrl: string | null;
  name: string;
  onSignOut: () => void;
}

export default function SidebarUserCard({
  email,
  imageUrl,
  name,
  onSignOut,
}: SidebarUserCardProps) {
  return (
    <div className="flex items-center gap-3">
      <UserAvatar name={name} imageUrl={imageUrl} />
      <div className="min-w-0 flex-1 leading-snug">
        <p className="truncate text-sm font-medium">{name}</p>
        <p className="text-muted-foreground truncate text-xs">{email}</p>
      </div>
      <LogOutButton onSignOut={onSignOut} />
    </div>
  );
}
