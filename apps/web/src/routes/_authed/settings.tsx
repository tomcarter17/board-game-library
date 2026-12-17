import { useDeleteAccount } from "@board-game-library/data";
import { Card, Heading, Stack, Text } from "@chakra-ui/react";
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

  return (
    <DeleteAccountModal
      isOpen={isOpen}
      onChangeOpen={({ open }) => setIsOpen(open)}
      onConfirm={deleteAccount}
    />
  );
}

function SettingsPage() {
  return (
    <PageContainer
      breadcrumbs={[{ title: "Settings" }]}
      title="Settings"
      description="Manage your account."
    >
      <Card.Root
        as="section"
        variant="outline"
        rounded="xl"
        shadow="xs"
        aria-labelledby="delete-account-heading"
      >
        <Card.Body>
          <Stack gap={4}>
            <Stack gap={1}>
              <Heading as="h2" id="delete-account-heading" size="lg">
                Delete account
              </Heading>
              <Text color="fg.muted" fontSize="sm">
                Permanently delete your account, your games and your username. If you own a group
                that has other members, make one of them the owner first.
              </Text>
            </Stack>
            <DeleteAccount />
          </Stack>
        </Card.Body>
      </Card.Root>
    </PageContainer>
  );
}
