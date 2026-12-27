import { ErrorMessage } from "@board-game-library/ui";
import ErrorOutlineRoundedIcon from "@mui/icons-material/ErrorOutlineRounded";
import { type ErrorComponentProps, useRouter } from "@tanstack/react-router";

import ButtonLink from "@/components/button-link";

import StatusPage from "../status-page";

export default function ErrorPage({ error }: ErrorComponentProps) {
  const router = useRouter();

  // Nothing else reports it: the router handles the error by showing this page
  if (import.meta.env.SSR) console.error("A page failed to load", error);

  return (
    <StatusPage>
      <ErrorMessage
        icon={<ErrorOutlineRoundedIcon className="text-muted-foreground" />}
        homeLink={
          <ButtonLink to="/" variant="outline">
            Go home
          </ButtonLink>
        }
        // Runs the page's loaders again
        onRetry={() => router.invalidate()}
      />
    </StatusPage>
  );
}
