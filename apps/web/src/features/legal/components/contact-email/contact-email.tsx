import { CONTACT_EMAIL } from "@/features/legal/contact";

import TextLink from "../text-link";

export default function ContactEmail({ email = CONTACT_EMAIL }: { email?: string | null }) {
  if (!email) {
    return (
      <mark className="bg-muted text-foreground">[contact email to be added before launch]</mark>
    );
  }

  return <TextLink href={`mailto:${email}`}>{email}</TextLink>;
}
