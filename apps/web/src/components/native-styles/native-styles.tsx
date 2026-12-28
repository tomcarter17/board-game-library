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
