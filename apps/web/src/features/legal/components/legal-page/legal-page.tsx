import { Box, Container, Flex, Heading, Link, List, Stack, Text } from "@chakra-ui/react";
import { Link as RouterLink } from "@tanstack/react-router";
import { type PropsWithChildren, type ReactNode, useId } from "react";

import LegalLinks from "../legal-links";

interface LegalPageProps {
  title: string;
  // Change it whenever the wording changes
  lastUpdated: string;
  introduction: ReactNode;
}

// The layout of the privacy policy and the terms. Public, so there's no sidebar
export default function LegalPage({
  title,
  lastUpdated,
  introduction,
  children,
}: PropsWithChildren<LegalPageProps>) {
  return (
    <Flex direction="column" minHeight="100dvh">
      <Box as="header" bg="bg" borderBottomWidth="1px" borderColor="border">
        <Container maxWidth="3xl" paddingY={4}>
          <Link asChild fontWeight="semibold" letterSpacing="tight">
            <RouterLink to="/">Board Game Library</RouterLink>
          </Link>
        </Container>
      </Box>
      <Container as="main" maxWidth="3xl" flex="1" paddingY={{ base: 8, md: 12 }}>
        <Stack gap={8} lineHeight="tall">
          <Stack gap={3}>
            <Heading as="h1" size={{ base: "2xl", md: "3xl" }} letterSpacing="tight">
              {title}
            </Heading>
            <Text color="fg.muted" fontSize="sm">
              Last updated {lastUpdated}
            </Text>
            <Text>{introduction}</Text>
          </Stack>
          {children}
        </Stack>
      </Container>
      <LegalLinks className="py-6" />
    </Flex>
  );
}

export function LegalSection({ title, children }: PropsWithChildren<{ title: string }>) {
  const headingId = useId();

  return (
    <Stack as="section" gap={3} aria-labelledby={headingId}>
      <Heading as="h2" id={headingId} size="lg">
        {title}
      </Heading>
      {children}
    </Stack>
  );
}

export function LegalList({ items }: { items: ReactNode[] }) {
  return (
    <List.Root gap={2} paddingStart={5}>
      {items.map((item, index) => (
        <List.Item key={index}>{item}</List.Item>
      ))}
    </List.Root>
  );
}
