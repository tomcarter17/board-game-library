import { Box, List, Separator, Text } from "@chakra-ui/react";
import RestaurantRoundedIcon from "@mui/icons-material/RestaurantRounded";
import SettingsRoundedIcon from "@mui/icons-material/SettingsRounded";

import SidebarLink from "./sidebar-link";
import SidebarUserCard from "./sidebar-user-card";

export default function Sidebar() {
  return (
    <Box
      height="100dvh"
      width={250}
      padding={2}
      display="flex"
      flexDirection="column"
      gap={2}
      borderRight="1px solid"
      borderColor="divider"
    >
      <Text fontSize="lg">Board Game Library</Text>
      <List.Root display="flex" flexDirection="column" flexGrow={1} gap={2}>
        <List.Item>
          <SidebarLink icon={RestaurantRoundedIcon} label="Games" url="/" />
        </List.Item>
        <List.Item>
          <SidebarLink icon={SettingsRoundedIcon} label="Settings" url="/settings" />
        </List.Item>
      </List.Root>
      <Separator />
      <SidebarUserCard
        email="johndoe@example.com"
        imageUrl="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=286"
        name="John Doe"
      />
    </Box>
  );
}
