import type { ReactNode } from "react";

import { StatusMessage } from "./status-message";

interface NotFoundMessageProps {
  icon: ReactNode;
  homeLink: ReactNode;
}

/** For unknown addresses, and for games and groups that don't exist or that the user can't see. */
export function NotFoundMessage({ icon, homeLink }: NotFoundMessageProps) {
  return (
    <StatusMessage
      title="Page not found"
      // Doesn't say which, so nobody can find out whether someone else's group exists
      description="This page doesn't exist, or you don't have access to it."
      icon={icon}
      actions={homeLink}
    />
  );
}
