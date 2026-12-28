import { NotFoundMessage } from "@board-game-library/ui";
import { MapPinOffIcon } from "lucide-react";

import ButtonLink from "@/components/button-link";

import StatusPage from "../status-page";

export default function NotFoundPage() {
  return (
    <StatusPage>
      <NotFoundMessage
        icon={<MapPinOffIcon className="size-6 text-muted-foreground" />}
        homeLink={<ButtonLink to="/">Go home</ButtonLink>}
      />
    </StatusPage>
  );
}
