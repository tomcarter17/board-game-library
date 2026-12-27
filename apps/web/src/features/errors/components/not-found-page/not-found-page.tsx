import { NotFoundMessage } from "@board-game-library/ui";
import ExploreOffRoundedIcon from "@mui/icons-material/ExploreOffRounded";

import ButtonLink from "@/components/button-link";

import StatusPage from "../status-page";

export default function NotFoundPage() {
  return (
    <StatusPage>
      <NotFoundMessage
        icon={<ExploreOffRoundedIcon className="text-muted-foreground" />}
        homeLink={<ButtonLink to="/">Go home</ButtonLink>}
      />
    </StatusPage>
  );
}
