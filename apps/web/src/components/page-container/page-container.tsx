import { Container, Flex, Heading, Stack, Text } from "@chakra-ui/react";
import type { PropsWithChildren, ReactNode } from "react";

import Breadcrumbs, { type Breadcrumb } from "../breadcrumbs";

interface PageContainerProps {
  actions?: ReactNode;
  breadcrumbs: Breadcrumb[];
  description?: ReactNode;
  title: string;
}

export default function PageContainer({
  actions,
  breadcrumbs,
  children,
  description,
  title,
}: PropsWithChildren<PageContainerProps>) {
  return (
    <Container maxWidth="6xl" paddingX={{ base: 4, md: 8 }} paddingY={{ base: 6, md: 10 }}>
      <Stack gap={{ base: 6, md: 8 }}>
        <Stack gap={3}>
          {breadcrumbs.length > 0 && <Breadcrumbs items={breadcrumbs} />}
          <Flex
            direction={{ base: "column", sm: "row" }}
            align={{ base: "stretch", sm: "flex-end" }}
            justify="space-between"
            gap={4}
          >
            <Stack gap={1} minWidth={0}>
              <Heading as="h1" size={{ base: "2xl", md: "3xl" }} letterSpacing="tight">
                {title}
              </Heading>
              {description && <Text color="fg.muted">{description}</Text>}
            </Stack>
            {actions}
          </Flex>
        </Stack>
        {children}
      </Stack>
    </Container>
  );
}
