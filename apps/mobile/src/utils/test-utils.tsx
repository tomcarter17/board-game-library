import { render as baseRender, type RenderOptions } from "@testing-library/react-native";
import type { PropsWithChildren, ReactElement } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

// Fixed insets, because there's no device to measure in tests
const safeAreaMetrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};

function Providers({ children }: PropsWithChildren) {
  return <SafeAreaProvider initialMetrics={safeAreaMetrics}>{children}</SafeAreaProvider>;
}

/** Renders a component wrapped in the providers the app relies on (currently safe area insets). */
export function render(ui: ReactElement, options?: RenderOptions) {
  return baseRender(ui, { wrapper: Providers, ...options });
}

export { screen, userEvent } from "@testing-library/react-native";
