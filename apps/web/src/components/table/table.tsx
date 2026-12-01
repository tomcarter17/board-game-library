import { Table as ChakraTable } from "@chakra-ui/react";
import type { RowData, Table as TSTTable, TableFeatures } from "@tanstack/react-table";
import { flexRender } from "@tanstack/react-table";
import type { ReactNode } from "react";

interface TableProps<TFeatures extends TableFeatures, TData extends RowData> {
  emptyState?: ReactNode;
  instance: TSTTable<TFeatures, TData>;
}

export default function Table<TFeatures extends TableFeatures, TData extends RowData>({
  emptyState,
  instance,
}: TableProps<TFeatures, TData>) {
  const rows = instance.getRowModel().rows;

  if (rows.length === 0 && emptyState) {
    return emptyState;
  }

  return (
    <ChakraTable.ScrollArea>
      <ChakraTable.Root interactive size="md">
        <ChakraTable.Header>
          {instance.getHeaderGroups().map((headerGroup) => (
            <ChakraTable.Row key={headerGroup.id} bg="bg.subtle">
              {headerGroup.headers.map((header) => (
                <ChakraTable.ColumnHeader
                  key={header.id}
                  paddingX={5}
                  paddingY={3}
                  fontSize="xs"
                  fontWeight="medium"
                  textTransform="uppercase"
                  letterSpacing="wider"
                  color="fg.muted"
                  whiteSpace="nowrap"
                >
                  {header.isPlaceholder
                    ? null
                    : flexRender(header.column.columnDef.header, header.getContext())}
                </ChakraTable.ColumnHeader>
              ))}
            </ChakraTable.Row>
          ))}
        </ChakraTable.Header>
        <ChakraTable.Body>
          {rows.map((row) => (
            <ChakraTable.Row key={row.id} _last={{ "& > td": { borderBottomWidth: 0 } }}>
              {row.getAllCells().map((cell) => (
                <ChakraTable.Cell key={cell.id} paddingX={5} paddingY={3} whiteSpace="nowrap">
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </ChakraTable.Cell>
              ))}
            </ChakraTable.Row>
          ))}
        </ChakraTable.Body>
      </ChakraTable.Root>
    </ChakraTable.ScrollArea>
  );
}
