import { Card, Center, Flex, Heading, Stack, Text } from "@chakra-ui/react";
import CasinoRoundedIcon from "@mui/icons-material/CasinoRounded";
import type { ReactNode } from "react";

import LegalLinks from "@/features/legal/components/legal-links";

interface AuthCardProps {
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
}

// Centred card shell shared by the sign-in and sign-up pages
export default function AuthCard({ title, description, children, footer }: AuthCardProps) {
  return (
    <Center minHeight="100dvh" flexDirection="column" gap={6} padding={4} bg="bg.subtle">
      <Card.Root variant="outline" rounded="xl" shadow="sm" width="full" maxWidth="sm">
        <Card.Header alignItems="center" textAlign="center" gap={3} paddingTop={8}>
          <Flex
            align="center"
            justify="center"
            boxSize={10}
            rounded="lg"
            bg="brand.solid"
            color="brand.contrast"
            fontSize="xl"
            shadow="sm"
          >
            <CasinoRoundedIcon fontSize="inherit" />
          </Flex>
          <Stack gap={1}>
            <Heading as="h1" size="lg">
              {title}
            </Heading>
            <Text color="fg.muted" fontSize="sm">
              {description}
            </Text>
          </Stack>
        </Card.Header>
        <Card.Body>{children}</Card.Body>
        <Card.Footer justifyContent="center" paddingBottom={8}>
          <Text fontSize="sm" color="fg.muted">
            {footer}
          </Text>
        </Card.Footer>
      </Card.Root>
      <LegalLinks />
    </Center>
  );
}
