import {
  getInvitePreviewQuery,
  InvalidInviteError,
  useAcceptInvite,
} from "@board-game-library/data";
import { INVITE_GONE_MESSAGE, JoinGroupCard } from "@board-game-library/ui";
import LinkOffRoundedIcon from "@mui/icons-material/LinkOffRounded";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import ButtonLink from "@/components/button-link";

// Where invite links lead. Under _authed, so signed-out visitors sign in (or sign up and choose a
// username) first and are then brought back here
export const Route = createFileRoute("/_authed/join/$token")({
  loader: ({ context, params: { token } }) =>
    context.queryClient.query({ ...getInvitePreviewQuery(token), staleTime: "static" }),
  head: () => ({
    meta: [
      { title: "Join a group · Board Game Library" },
      // The invite token is in this page's URL: never send it to another site as a referrer, and
      // keep invite pages out of search engines
      { name: "referrer", content: "no-referrer" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: JoinGroupPage,
});

function JoinGroupPage() {
  const { token } = Route.useParams();
  const navigate = Route.useNavigate();
  const { data: preview } = useSuspenseQuery(getInvitePreviewQuery(token));
  const { mutateAsync: acceptInvite } = useAcceptInvite();

  const onJoin = async () => {
    let groupId: string;
    try {
      ({
        group: { id: groupId },
      } = await acceptInvite(token));
    } catch (error) {
      // Used or revoked since the page loaded
      if (error instanceof InvalidInviteError) return INVITE_GONE_MESSAGE;
      throw error;
    }

    // Replace, so going back doesn't return to a used invite
    await navigate({ to: "/groups/$groupId", params: { groupId }, replace: true });
    return undefined;
  };

  return (
    <div className="flex flex-col px-4 py-10 md:py-20">
      <JoinGroupCard
        preview={preview}
        onJoin={onJoin}
        invalidIcon={<LinkOffRoundedIcon className="text-brand-fg" />}
        groupsLink={
          <ButtonLink to="/groups" variant="outline">
            Go to your groups
          </ButtonLink>
        }
        renderGroupLink={(groupId) => (
          <ButtonLink to="/groups/$groupId" params={{ groupId }}>
            Go to group
          </ButtonLink>
        )}
      />
    </div>
  );
}
