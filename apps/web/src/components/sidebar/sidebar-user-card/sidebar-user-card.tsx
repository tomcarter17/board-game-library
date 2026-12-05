import { Avatar, Box, HStack, IconButton, Text } from "@chakra-ui/react";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";

interface SidebarUserCardProps {
  email: string;
  imageUrl?: string;
  name: string;
  onSignOut: () => void;
}

export default function SidebarUserCard({
  email,
  imageUrl,
  name,
  onSignOut,
}: SidebarUserCardProps) {
  return (
    <HStack gap={3}>
      <Avatar.Root size="sm">
        <Avatar.Fallback name={name} />
        <Avatar.Image src={imageUrl} />
      </Avatar.Root>
      <Box minWidth={0} flex={1} lineHeight="short">
        <Text fontSize="sm" fontWeight="medium" truncate>
          {name}
        </Text>
        <Text fontSize="xs" color="fg.muted" truncate>
          {email}
        </Text>
      </Box>
      <IconButton
        aria-label="Log out"
        size="sm"
        variant="ghost"
        color="fg.muted"
        onClick={onSignOut}
      >
        <LogoutRoundedIcon fontSize="small" />
      </IconButton>
    </HStack>
  );
}
