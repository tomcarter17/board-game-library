import { createColumnHelper, getCoreRowModel, useReactTable } from "@tanstack/react-table";

import type { Game } from "../../types";
import Table from "../table";
import RowActions from "./row-actions";

interface GamesTableProps {
  games: Game[];
}

export default function GamesTable({ games }: GamesTableProps) {
  const columnHelper = createColumnHelper<Game>();

  const columns = [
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
  ];

  const instance = useReactTable({
    data: games,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return <Table instance={instance} />;
}
