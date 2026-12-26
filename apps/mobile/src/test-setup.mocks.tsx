// Mocks shared by every test file. Loaded through vitest.config.mts
import { createContext, type PropsWithChildren, useContext } from "react";
import { View } from "react-native";
import { vi } from "vitest";
import { extendPresetMock } from "vitest-expo/helpers";

// Replaces fetch. Better Auth's client keeps the fetch it finds when it's created, so this has to run
// before a test loads the app
import "@/utils/fake-api";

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

// The device's secure storage, where Better Auth keeps the session cookie. The test environment's
// native stub stores nothing, so keep values in memory instead
vi.mock("expo-secure-store", () => {
  const values = new Map<string, string>();

  return {
    getItemAsync: async (key: string) => values.get(key) ?? null,
    getItem: (key: string) => values.get(key) ?? null,
    setItemAsync: async (key: string, value: string) => {
      values.set(key, value);
    },
    setItem: (key: string, value: string) => {
      values.set(key, value);
    },
    deleteItemAsync: async (key: string) => {
      values.delete(key);
    },
  };
});
