import { createFileRoute } from "@tanstack/react-router";

import PrivacyPolicy from "@/features/legal/components/privacy-policy";

// Public, so people can read it before they sign up
export const Route = createFileRoute("/privacy")({
  head: () => ({ meta: [{ title: "Privacy policy · Board Game Library" }] }),
  component: PrivacyPolicy,
});
