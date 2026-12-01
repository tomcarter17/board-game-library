import { Box, Button, IconButton } from "@chakra-ui/react";
import { Link } from "@tanstack/react-router";
import type { ComponentType } from "react";

interface SidebarLinkProps {
  active?: boolean;
  icon: ComponentType<{ fontSize?: "inherit" }>;
  iconOnly?: boolean;
  label: string;
  url: string;
}

const activeStyles = {
  bg: "brand.subtle",
  color: "brand.fg",
  _hover: { bg: "brand.muted" },
};

export default function SidebarLink({
  active = false,
  icon: Icon,
  iconOnly = false,
  label,
  url,
}: SidebarLinkProps) {
  if (iconOnly) {
    return (
      <IconButton
        asChild
        aria-label={label}
        size="sm"
        variant="ghost"
        color={active ? "brand.fg" : "fg.muted"}
        fontSize="xl"
        {...(active && activeStyles)}
      >
        <Link to={url} aria-current={active ? "page" : undefined}>
          <Icon fontSize="inherit" />
        </Link>
      </IconButton>
    );
  }

  return (
    <Button
      asChild
      variant="ghost"
      justifyContent="flex-start"
      width="full"
      gap={3}
      paddingX={3}
      fontWeight="medium"
      color={active ? "brand.fg" : "fg.muted"}
      _hover={{ color: "fg" }}
      {...(active && activeStyles)}
    >
      <Link to={url} aria-current={active ? "page" : undefined}>
        <Box as="span" display="inline-flex" fontSize="lg">
          <Icon fontSize="inherit" />
        </Box>
        {label}
      </Link>
    </Button>
  );
}
