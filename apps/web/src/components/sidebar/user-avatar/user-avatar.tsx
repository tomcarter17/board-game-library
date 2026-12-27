import { cn } from "@board-game-library/ui";

interface UserAvatarProps {
  className?: string;
  imageUrl: string | null;
  name: string;
}

// The first letters of the first and last names
const getInitials = (name: string) => {
  const names = name.trim().split(/\s+/);
  const last = names.length > 1 ? names.at(-1) : undefined;

  return [names[0], last].map((part) => part?.charAt(0).toUpperCase()).join("");
};

// The signed-in user's picture, or their initials without one. Always next to their name or the
// button to log out, so screen readers skip it
export default function UserAvatar({ className, imageUrl, name }: UserAvatarProps) {
  return (
    <span
      aria-hidden
      className={cn(
        "bg-foreground/10 relative inline-flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full text-sm font-medium",
        className,
      )}
    >
      {getInitials(name)}
      {/* Over the initials, which show until it loads */}
      {imageUrl && (
        <img className="absolute inset-0 size-full object-cover" src={imageUrl} alt="" />
      )}
    </span>
  );
}
