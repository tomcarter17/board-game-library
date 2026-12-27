import type { Game } from "./games";

export function pluralize(count: number, singular: string, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function formatPlayers({
  minimumPlayers,
  maximumPlayers,
}: Pick<Game, "minimumPlayers" | "maximumPlayers">) {
  if (minimumPlayers === maximumPlayers) {
    return pluralize(minimumPlayers, "player");
  }

  return `${minimumPlayers}–${maximumPlayers} players`;
}

// Fixed locale and time zone, so the web app's server and the browser write the same date
const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function formatDate(date: string) {
  return dateFormatter.format(new Date(date));
}
