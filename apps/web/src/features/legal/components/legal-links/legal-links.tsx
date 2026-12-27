import { HStack, Link, type StackProps } from "@chakra-ui/react";
import { Link as RouterLink } from "@tanstack/react-router";

// The footer of every page
export default function LegalLinks(props: StackProps) {
  return (
    <HStack as="footer" gap={5} justify="center" fontSize="sm" {...props}>
      <Link asChild color="fg.muted">
        <RouterLink to="/privacy">Privacy</RouterLink>
      </Link>
      <Link asChild color="fg.muted">
        <RouterLink to="/terms">Terms</RouterLink>
      </Link>
    </HStack>
  );
}
