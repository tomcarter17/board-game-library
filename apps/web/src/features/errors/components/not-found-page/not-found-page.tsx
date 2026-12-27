import { NotFoundMessage } from "@board-game-library/ui";
import ExploreOffRoundedIcon from "@mui/icons-material/ExploreOffRounded";

import StatusPage, { HomeLink } from "../status-page";

export default function NotFoundPage() {
  return (
    <StatusPage>
      <NotFoundMessage
        icon={<ExploreOffRoundedIcon className="text-muted-foreground" />}
        homeLink={<HomeLink to="/" />}
      />
    </StatusPage>
  );
}
