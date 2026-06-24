import { Text } from "@chakra-ui/react";
import { createFileRoute } from "@tanstack/react-router";
import PageContainer from "components/page-container";

export const Route = createFileRoute("/settings")({
  component: SettingsPage,
});

function SettingsPage() {
  return (
    <PageContainer breadcrumbs={[{ title: "Settings" }]} title="Settings">
      <Text>Settings page</Text>
    </PageContainer>
  );
}
