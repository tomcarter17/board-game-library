import { DarkTheme, DefaultTheme } from "expo-router";
import { useCSSVariable, useUniwind } from "uniwind";

/** The shared theme's colours (packages/ui/src/theme.css), for the headers and the screens' backgrounds. */
export function useNavigationTheme() {
  const { theme } = useUniwind();
  const base = theme === "dark" ? DarkTheme : DefaultTheme;
  const [primary, background, card, text, border, notification] = useCSSVariable([
    "--color-primary",
    "--color-subtle",
    "--color-card",
    "--color-foreground",
    "--color-border",
    "--color-destructive",
  ]).map(String) as [string, string, string, string, string, string];

  return { ...base, colors: { primary, background, card, text, border, notification } };
}
