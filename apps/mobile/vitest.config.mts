import { vitestExpoProjects } from "vitest-expo";
import { defineConfig } from "vitest/config";

// Component tests (see AGENTS.md). vitest-expo runs the app's real React Native JavaScript and
// mocks only the native side. Each test file runs once per platform, so `.ios.tsx` and
// `.android.tsx` files and Platform.OS checks are covered on both
const projects = vitestExpoProjects({
  platforms: ["ios", "android"],
  // Metro compiles styles.css. Tests don't, so class names have no effect on styles here
  reactNative: { assetExts: [".css"] },
}).map((project) => ({
  ...project,
  test: {
    ...project.test,
    // vitest-expo loads `*.mocks.*` setup files before its own setup, so the mocks are in place
    // before expo-router is imported
    setupFiles: ["./src/test-setup.mocks.tsx"],
    // src/config.ts needs an API URL. Tests never call the API, so any valid one will do
    env: { EXPO_PUBLIC_API_URL: "http://localhost:8000/api" },
  },
}));

export default defineConfig({ test: { projects } });
