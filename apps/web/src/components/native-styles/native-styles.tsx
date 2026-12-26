import { useRouter } from "@tanstack/react-router";
import { StyleSheet } from "react-native";

// react-native-web adds its base styles (e.g. a View's display: flex) to the page from JavaScript. This
// puts them in the server's HTML too, so the page is laid out before any JavaScript runs. In the
// browser, react-native-web finds this element by its id and adds to it. Only in react-native-web's
// types, not React Native's
interface WebStyleSheet {
  getSheet: () => { id: string; textContent: string };
}

export function NativeStyles() {
  const { id, textContent } = (StyleSheet as unknown as WebStyleSheet).getSheet();

  // The browser may have added more rules by the time it hydrates
  return (
    <style id={id} dangerouslySetInnerHTML={{ __html: textContent }} suppressHydrationWarning />
  );
}

// Chakra UI's dark mode needs a class on <html>. Uniwind sets it from the system setting, but not until
// the app's JavaScript runs, so this sets the same class before the first paint
const themeScript = `document.documentElement.classList.add(matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")`;

export function ThemeScript() {
  // Without it, the Content Security Policy blocks the script
  const nonce = useRouter().options.ssr?.nonce;

  return <script nonce={nonce} dangerouslySetInnerHTML={{ __html: themeScript }} />;
}
