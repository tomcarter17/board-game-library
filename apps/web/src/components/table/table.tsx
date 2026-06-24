import { Table as ChakraTable } from "@chakra-ui/react";
import type { Table as TSTTable } from "@tanstack/react-table";
import { flexRender } from "@tanstack/react-table";

interface TableProps<T> {
  instance: TSTTable<T>;
}

export default function Table<T>({ instance }: TableProps<T>) {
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
            {row.getVisibleCells().map((cell) => (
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
