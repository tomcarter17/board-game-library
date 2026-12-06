import { Card, EmptyState, VStack } from "@chakra-ui/react";
import TuneRoundedIcon from "@mui/icons-material/TuneRounded";
import { createFileRoute } from "@tanstack/react-router";

import PageContainer from "@/components/page-container";

export const Route = createFileRoute("/_authed/settings")({
  component: SettingsPage,
});

function SettingsPage() {
  return (
    <PageContainer
      breadcrumbs={[{ title: "Settings" }]}
      title="Settings"
      description="Manage your library preferences."
    >
      <Card.Root variant="outline" rounded="xl" shadow="xs">
        <EmptyState.Root paddingY={16}>
          <EmptyState.Content>
            <EmptyState.Indicator color="brand.fg" fontSize="4xl">
              <TuneRoundedIcon fontSize="inherit" />
            </EmptyState.Indicator>
            <VStack textAlign="center">
              <EmptyState.Title>Nothing to configure yet</EmptyState.Title>
              <EmptyState.Description>
                Preferences for your library will appear here.
              </EmptyState.Description>
            </VStack>
          </EmptyState.Content>
        </EmptyState.Root>
      </Card.Root>
    </PageContainer>
  );
}
