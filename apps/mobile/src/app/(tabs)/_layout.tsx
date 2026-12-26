import { NativeTabs } from "expo-router/native-tabs";
import { useCSSVariable } from "uniwind";

// Matches the web app's sidebar. Each tab holds its own stack, so detail screens (such as
// games/[gameId]) open inside the tab
export default function TabsLayout() {
  // The shared theme's colours. Android fills in its own for any that aren't set
  const [background, selected, selectedBackground] = useCSSVariable([
    "--color-card",
    "--color-brand-fg",
    "--color-brand-subtle",
  ]).map(String);

  return (
    <NativeTabs
      backgroundColor={background}
      tintColor={selected}
      indicatorColor={selectedBackground}
      rippleColor={selectedBackground}
    >
      <NativeTabs.Trigger name="(games)">
        <NativeTabs.Trigger.Label>Games</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="puzzlepiece.extension" md="extension" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="groups">
        <NativeTabs.Trigger.Label>Groups</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="person.3" md="groups" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="settings">
        <NativeTabs.Trigger.Label>Settings</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="gearshape" md="settings" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
