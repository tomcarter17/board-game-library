import { EmptyState } from "@chakra-ui/react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { createColumnHelper, tableFeatures, useTable } from "@tanstack/react-table";

import Table from "./table";

interface Player {
  id: string;
  name: string;
  wins: number;
}

const features = tableFeatures({});
const columnHelper = createColumnHelper<typeof features, Player>();

const columns = columnHelper.columns([
  columnHelper.accessor("name", { header: () => "Player" }),
  columnHelper.accessor("wins", { header: () => "Wins" }),
]);

interface TableStoryProps {
  players: Player[];
  showEmptyState: boolean;
}

// Table takes a TanStack Table instance, so build one from plain story args
function TableStory({ players, showEmptyState }: TableStoryProps) {
  const instance = useTable({ features, data: players, columns });

  return (
    <Table
      instance={instance}
      emptyState={
        showEmptyState ? (
          <EmptyState.Root>
            <EmptyState.Content>
              <EmptyState.Title>No players yet</EmptyState.Title>
            </EmptyState.Content>
          </EmptyState.Root>
        ) : undefined
      }
    />
  );
}

const meta = {
  title: "Components/Table",
  component: TableStory,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
} satisfies Meta<typeof TableStory>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    players: [
      { id: "1", name: "Alice", wins: 12 },
      { id: "2", name: "Bob", wins: 8 },
      { id: "3", name: "Charlie", wins: 5 },
    ],
    showEmptyState: true,
  },
};

export const Empty: Story = {
  args: {
    players: [],
    showEmptyState: true,
  },
};

// Without an empty state, an empty table still renders its header row
export const EmptyWithoutEmptyState: Story = {
  args: {
    players: [],
    showEmptyState: false,
  },
};
