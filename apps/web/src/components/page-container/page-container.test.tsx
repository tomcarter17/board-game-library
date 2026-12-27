import { expect, it } from "vitest";

import { renderWithRouter } from "@/utils/test-utils";

import PageContainer from "./page-container";

it("shows the page's title, and links to the pages above it", async () => {
  const { getByRole } = await renderWithRouter(
    <PageContainer
      title="Azul"
      breadcrumbs={[
        { title: "Games", url: "/" },
        { title: "Azul", url: "/games/1" },
      ]}
    />,
  );

  await expect.element(getByRole("heading", { name: "Azul", level: 1 })).toBeVisible();
  const breadcrumbs = getByRole("navigation", { name: "breadcrumb" });
  await expect
    .element(breadcrumbs.getByRole("link", { name: "Games" }))
    .toHaveAttribute("href", "/");
  // The current page isn't a link
  await expect.element(breadcrumbs.getByRole("link", { name: "Azul" })).not.toBeInTheDocument();
  await expect.element(breadcrumbs.getByText("Azul")).toHaveAttribute("aria-current", "page");
});
