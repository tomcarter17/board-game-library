import { Button, Link, Text } from "@chakra-ui/react";
import type { Meta, StoryObj } from "@storybook/react-vite";

import { withRouter } from "@/utils/decorators";

import AuthCard from "./auth-card";

const meta = {
  title: "Components/AuthCard",
  component: AuthCard,
  decorators: [withRouter],
  parameters: {
    layout: "fullscreen",
  },
  tags: ["autodocs"],
} satisfies Meta<typeof AuthCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    title: "Welcome back",
    description: "Sign in to your board game library.",
    children: (
      <Text color="fg.muted" textAlign="center">
        Form goes here
      </Text>
    ),
    footer: (
      <>
        New here?{" "}
        <Link href="#" colorPalette="brand" fontWeight="medium">
          Create an account
        </Link>
      </>
    ),
  },
};

export const WithAction: Story = {
  args: {
    title: "Welcome to Board Game Library",
    description: "Keep track of your collection and share it with friends.",
    children: (
      <Button colorPalette="brand" width="full">
        Get started
      </Button>
    ),
    footer: "Already have an account? Sign in.",
  },
};
