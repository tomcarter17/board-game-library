import { Link, Mark } from "@chakra-ui/react";

import { CONTACT_EMAIL } from "@/features/legal/contact";

export default function ContactEmail({ email = CONTACT_EMAIL }: { email?: string | null }) {
  if (!email) return <Mark variant="subtle">[contact email to be added before launch]</Mark>;

  return (
    <Link href={`mailto:${email}`} colorPalette="brand" variant="underline">
      {email}
    </Link>
  );
}
