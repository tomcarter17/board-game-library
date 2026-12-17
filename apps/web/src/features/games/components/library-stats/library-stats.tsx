import { type Game, getLibraryStats, pluralize } from "@board-game-library/data";
import { SimpleGrid } from "@chakra-ui/react";
import EmojiEventsRoundedIcon from "@mui/icons-material/EmojiEventsRounded";
import ExtensionRoundedIcon from "@mui/icons-material/ExtensionRounded";
import ReplayRoundedIcon from "@mui/icons-material/ReplayRounded";

import StatCard from "@/components/stat-card";

export default function LibraryStats({ games }: { games: Game[] }) {
  const { totalPlays, mostPlayed } = getLibraryStats(games);

  return (
    <SimpleGrid columns={{ base: 1, sm: 3 }} gap={4}>
      <StatCard icon={ExtensionRoundedIcon} label="Games in library" value={games.length} />
      <StatCard
        icon={ReplayRoundedIcon}
        label="Total plays"
        value={totalPlays}
        colorPalette="blue"
      />
      <StatCard
        icon={EmojiEventsRoundedIcon}
        label="Most played"
        value={mostPlayed?.name ?? "—"}
        helpText={mostPlayed ? pluralize(mostPlayed.playCount, "play") : "No plays logged yet"}
        colorPalette="orange"
      />
    </SimpleGrid>
  );
}
