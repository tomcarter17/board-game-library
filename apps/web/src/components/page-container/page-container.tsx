import { Container, Stack, Text } from "@chakra-ui/react";
import type { PropsWithChildren } from "react";

import Breadcrumbs, { type Breadcrumb } from "../breadcrumbs";

interface PageContainerProps {
  breadcrumbs: Breadcrumb[];
  title: string;
}

export default function PageContainer({
  breadcrumbs,
  children,
  title,
}: PropsWithChildren<PageContainerProps>) {
  return (
    <Container maxWidth="xxl">
      <Stack gap={4}>
        <Breadcrumbs items={breadcrumbs} />
        <Text fontSize="lg">{title}</Text>
        {children}
      </Stack>
    </Container>
  );
}
