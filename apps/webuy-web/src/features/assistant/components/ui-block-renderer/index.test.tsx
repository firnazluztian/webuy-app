import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { UiBlockRenderer } from "./index";
import type { UiBlock } from "@/features/assistant/schema";

vi.mock("next/image", () => ({
  default: (props: { alt: string }) => (
    <span role="img" aria-label={props.alt} />
  ),
}));

vi.mock("@/features/shell/hooks/use-format-money", () => ({
  useFormatMoney: () => ({
    format: (amount: number) => `$${amount.toFixed(2)}`,
  }),
}));

vi.mock("@/lib/client-api", () => ({
  fetchProduct: vi.fn(async (id: number) => {
    if (id === 404) {
      throw new Error("not found");
    }
    return {
      id,
      title: `Product ${id}`,
      description: "desc",
      price: id * 10,
      thumbnail: "https://cdn.example/p.png",
      rating: 4.5,
      discountPercentage: 10,
    };
  }),
}));

function renderBlocks(blocks: UiBlock[], onNavigate = vi.fn()) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );

  render(
    <UiBlockRenderer
      blocks={blocks}
      locale="en"
      onNavigate={onNavigate}
      onSendMessage={vi.fn()}
    />,
    { wrapper },
  );

  return { onNavigate };
}

describe("UiBlockRenderer", () => {
  it("maps catalog blocks to visible UI", () => {
    const blocks: UiBlock[] = [
      { type: "text", content: "Top picks for you" },
      {
        type: "button",
        label: "Browse beauty",
        action: { kind: "navigate", href: "/en/search?q=beauty" },
      },
      {
        type: "chips",
        items: [{ label: "Laptops", message: "Show laptops" }],
      },
    ];

    renderBlocks(blocks);

    expect(screen.getByText("Top picks for you")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Browse beauty" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Laptops" })).toBeTruthy();
  });

  it("renders structural and editorial blocks", () => {
    const blocks: UiBlock[] = [
      { type: "heading", content: "Best for gaming", subtitle: "Top 3" },
      { type: "callout", tone: "warning", title: "Heads up", content: "Low stock" },
      { type: "list", style: "numbered", items: ["Add to cart", "Checkout"] },
      { type: "prosCons", prosTitle: "Pros", pros: ["Light"], cons: ["Pricey"] },
      { type: "keyValue", items: [{ label: "Brand", value: "Essence" }] },
    ];

    renderBlocks(blocks);

    expect(screen.getByText("Best for gaming")).toBeTruthy();
    expect(screen.getByText("Heads up")).toBeTruthy();
    expect(screen.getByText("Low stock")).toBeTruthy();
    expect(screen.getAllByRole("listitem").length).toBeGreaterThanOrEqual(4);
    expect(screen.getByText("Pros")).toBeTruthy();
    expect(screen.getByText("Pricey")).toBeTruthy();
    expect(screen.getByText("Essence")).toBeTruthy();
  });

  it("navigates from link cards", () => {
    const { onNavigate } = renderBlocks([
      {
        type: "linkCards",
        items: [{ title: "Beauty", href: "/en/search?q=beauty" }],
      },
    ]);

    fireEvent.click(screen.getByRole("button", { name: /Beauty/ }));

    expect(onNavigate).toHaveBeenCalledWith("/en/search?q=beauty");
  });

  it("hydrates a product comparison and aligns model rows to products", async () => {
    const { onNavigate } = renderBlocks([
      {
        type: "productCompare",
        products: [{ id: 1, badge: "Cheapest" }, { id: 2 }],
        rows: [{ label: "Brand", values: ["Essence"] }],
      },
    ]);

    await waitFor(() => expect(screen.getByText("Product 1")).toBeTruthy());
    expect(screen.getByText("Cheapest")).toBeTruthy();
    expect(screen.getByText("Essence")).toBeTruthy();
    // Missing value for the second product falls back to a dash.
    expect(screen.getByText("—")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /Product 2/ }));
    expect(onNavigate).toHaveBeenCalledWith("/en/products/2");
  });

  it("shows a fallback when a hydrated product is unavailable", async () => {
    renderBlocks([
      { type: "productSpotlight", id: 404 },
      {
        type: "productCarousel",
        products: [{ id: 1 }, { id: 404 }],
      },
    ]);

    await waitFor(() =>
      expect(screen.getAllByText("Product #404 is unavailable.")).toHaveLength(2),
    );
    expect(screen.getByText("Product 1")).toBeTruthy();
  });
});
