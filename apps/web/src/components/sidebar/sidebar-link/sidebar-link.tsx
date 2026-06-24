import { Button, Text } from "@chakra-ui/react";
import { Link } from "@tanstack/react-router";
import type { FC } from "react";

interface SidebarLinkProps {
  icon: FC;
  label: string;
  url: string;
}

export default function SidebarLink({ icon: Icon, label, url }: SidebarLinkProps) {
  return (
    <Button asChild colorPalette="teal" variant="ghost">
      <Link to={url} style={{ textDecoration: "none" }}>
        <Icon />
        <Text fontSize="xs">{label}</Text>
      </Link>
    </Button>
  );
}
