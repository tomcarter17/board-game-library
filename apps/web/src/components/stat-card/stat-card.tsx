import { Card, Flex, HStack, Stat } from "@chakra-ui/react";
import type { ComponentType, ReactNode } from "react";

interface StatCardProps {
  colorPalette?: string;
  helpText?: ReactNode;
  icon: ComponentType<{ fontSize?: "inherit" }>;
  label: ReactNode;
  value: ReactNode;
}

export default function StatCard({
  colorPalette = "brand",
  helpText,
  icon: Icon,
  label,
  value,
}: StatCardProps) {
  return (
    <Card.Root variant="outline" rounded="xl" shadow="xs" colorPalette={colorPalette}>
      <Card.Body padding={5}>
        <HStack gap={4} align="flex-start">
          <Flex
            align="center"
            justify="center"
            boxSize={10}
            flexShrink={0}
            rounded="lg"
            bg="colorPalette.subtle"
            color="colorPalette.fg"
            fontSize="xl"
          >
            <Icon fontSize="inherit" />
          </Flex>
          <Stat.Root minWidth={0}>
            <Stat.Label color="fg.muted">{label}</Stat.Label>
            <Stat.ValueText fontSize="2xl" fontWeight="semibold" letterSpacing="tight" truncate>
              {value}
            </Stat.ValueText>
            {helpText && <Stat.HelpText color="fg.subtle">{helpText}</Stat.HelpText>}
          </Stat.Root>
        </HStack>
      </Card.Body>
    </Card.Root>
  );
}
