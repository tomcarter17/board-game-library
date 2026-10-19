import { Table as ChakraTable } from "@chakra-ui/react";
import type { RowData, Table as TSTTable, TableFeatures } from "@tanstack/react-table";
import { flexRender } from "@tanstack/react-table";

interface TableProps<TFeatures extends TableFeatures, TData extends RowData> {
  instance: TSTTable<TFeatures, TData>;
}

export default function Table<TFeatures extends TableFeatures, TData extends RowData>({
  instance,
}: TableProps<TFeatures, TData>) {
  return (
    <ChakraTable.Root>
      <ChakraTable.Header>
        {instance.getHeaderGroups().map((headerGroup) => (
          <ChakraTable.Row key={headerGroup.id}>
            {headerGroup.headers.map((header) => (
              <ChakraTable.Cell key={header.id}>
                {header.isPlaceholder
                  ? null
                  : flexRender(header.column.columnDef.header, header.getContext())}
              </ChakraTable.Cell>
            ))}
          </ChakraTable.Row>
        ))}
      </ChakraTable.Header>
      <ChakraTable.Body>
        {instance.getRowModel().rows.map((row) => (
          <ChakraTable.Row key={row.id}>
            {row.getAllCells().map((cell) => (
              <ChakraTable.Cell key={cell.id}>
                {flexRender(cell.column.columnDef.cell, cell.getContext())}
              </ChakraTable.Cell>
            ))}
          </ChakraTable.Row>
        ))}
      </ChakraTable.Body>
    </ChakraTable.Root>
  );
}
