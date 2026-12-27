import { cn } from "@board-game-library/ui";
import { Link } from "@tanstack/react-router";

const linkClass = "text-muted-foreground underline-offset-4 hover:underline";

// The footer of every page
export default function LegalLinks({ className }: { className?: string }) {
  return (
    <footer className={cn("flex items-center justify-center gap-5 font-sans text-sm", className)}>
      <Link className={linkClass} to="/privacy">
        Privacy
      </Link>
      <Link className={linkClass} to="/terms">
        Terms
      </Link>
    </footer>
  );
}
