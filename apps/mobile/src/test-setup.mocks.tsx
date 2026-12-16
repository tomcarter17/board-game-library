// Mocks shared by every test file. Loaded through vitest.config.mts
import { createContext, type PropsWithChildren, useContext } from "react";
import { View } from "react-native";
import { extendPresetMock } from "vitest-expo/helpers";

// vitest-native's react-native-screens mock predates the Tabs.Host/Tabs.Screen API that
// expo-router's native tabs use. Stand in for it: render only the selected tab's screen, as the
// real tab bar shows only one at a time
const SelectedTabContext = createContext<string | undefined>(undefined);

interface TabsHostProps extends PropsWithChildren {
  navStateRequest?: { selectedScreenKey?: string };
}

function TabsHost({ navStateRequest, children }: TabsHostProps) {
  return (
    <SelectedTabContext value={navStateRequest?.selectedScreenKey}>
      <View testID="tabs-host">{children}</View>
    </SelectedTabContext>
  );
}

function TabsScreen({ screenKey, children }: PropsWithChildren<{ screenKey: string }>) {
  return useContext(SelectedTabContext) === screenKey ? <View>{children}</View> : null;
}

extendPresetMock("react-native-screens", { Tabs: { Host: TabsHost, Screen: TabsScreen } });
