import CasinoRoundedIcon from "@mui/icons-material/CasinoRounded";
import ExtensionRoundedIcon from "@mui/icons-material/ExtensionRounded";
import type { Meta, StoryObj } from "@storybook/react-vite";

import StatCard from "./stat-card";

const meta = {
  title: "Components/StatCard",
  component: StatCard,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
} satisfies Meta<typeof StatCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    icon: ExtensionRoundedIcon,
    label: "Games",
    value: 24,
  },
};

export const WithHelpText: Story = {
  args: {
    icon: CasinoRoundedIcon,
    label: "Plays",
    value: 132,
    helpText: "12 this month",
  },
};

export const CustomColorPalette: Story = {
  args: {
    ...WithHelpText.args,
    colorPalette: "purple",
  },
};
