import { useDeleteAccount } from "@board-game-library/data";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState } from "react";

import { getAuthClient } from "@/auth/client";
import PageContainer from "@/components/page-container";
import DeleteAccountModal from "@/features/account/components/delete-account-modal";

export const Route = createFileRoute("/_authed/settings")({
  component: SettingsPage,
});

function DeleteAccount() {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  const { mutateAsync: deleteAccount } = useDeleteAccount({
    signOut: () => getAuthClient().signOut(),
    onDeleted: () =>
      router.navigate({ to: "/auth/sign-in", search: { accountDeleted: true }, replace: true }),
  });

  return <DeleteAccountModal isOpen={isOpen} onChangeOpen={setIsOpen} onConfirm={deleteAccount} />;
}

function SettingsPage() {
  return (
    <PageContainer
      breadcrumbs={[{ title: "Settings" }]}
      title="Settings"
      description="Manage your account."
    >
      <section
        className="bg-card text-card-foreground border-border flex flex-col items-start gap-4 rounded-xl border p-6 shadow-xs"
        aria-labelledby="delete-account-heading"
      >
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-semibold" id="delete-account-heading">
            Delete account
          </h2>
          <p className="text-muted-foreground text-sm">
            Permanently delete your account, your games and your username. If you own a group that
            has other members, make one of them the owner first.
          </p>
        </div>
        <DeleteAccount />
      </section>
    </PageContainer>
  );
}
