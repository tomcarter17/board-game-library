import { createFileRoute } from "@tanstack/react-router";

import TermsOfUse from "@/features/legal/components/terms-of-use";

// Public, so people can read it before they sign up
export const Route = createFileRoute("/terms")({
  head: () => ({ meta: [{ title: "Terms of use · Board Game Library" }] }),
  component: TermsOfUse,
});
