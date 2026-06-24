import { Avatar, Box, Flex, IconButton, Text } from "@chakra-ui/react";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";

interface SidebarUserCardProps {
  email: string;
  imageUrl: string;
  name: string;
}

export default function SidebarUserCard({ email, imageUrl, name }: SidebarUserCardProps) {
  return (
    <Flex gap={1} alignItems="center">
      <Avatar.Root size="sm">
        <Avatar.Fallback name={name} />
        <Avatar.Image src={imageUrl} />
      </Avatar.Root>
      <Box minWidth={0} flex={1}>
        <Text fontSize="sm">{name}</Text>
        <Text fontSize="xs">{email}</Text>
      </Box>
      <IconButton size="sm" variant="plain" color="neutral">
        <LogoutRoundedIcon />
      </IconButton>
    </Flex>
  );
}
