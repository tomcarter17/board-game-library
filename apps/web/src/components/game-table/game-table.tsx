import { createColumnHelper, tableFeatures, useTable } from "@tanstack/react-table";

import type { Game } from "../../types";
import Table from "../table";
import RowActions from "./row-actions";

interface GamesTableProps {
  games: Game[];
}

const features = tableFeatures({});
const columnHelper = createColumnHelper<typeof features, Game>();

const columns = columnHelper.columns([
  columnHelper.accessor("name", {
    header: () => "Name",
  }),
  columnHelper.accessor("playCount", {
    header: () => "Play count",
  }),
  columnHelper.display({
    id: "actions",
    cell: ({ row }) => <RowActions gameId={row.original.id} gameName={row.original.name} />,
  }),
]);

export default function GamesTable({ games }: GamesTableProps) {
  const instance = useTable({
    features,
    data: games,
    columns,
  });

  return <Table instance={instance} />;
}
