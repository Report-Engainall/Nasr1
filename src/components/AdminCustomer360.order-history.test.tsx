// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";

const mocks = vi.hoisted(() => ({ fetchPage: vi.fn() }));
vi.mock("@/lib/api", () => ({ fetchStaffCustomerOrderHistoryPage: mocks.fetchPage }));
vi.mock("@/lib/supabase", () => ({
  supabase: { rpc: vi.fn() },
  getCurrentTenantScope: vi.fn(),
}));
vi.mock("@/components/AdminPages", () => ({
  Button: ({ children, disabled, onClick, type = "button", variant }: {
    children: ReactNode; disabled?: boolean; onClick?: () => void; type?: "button" | "submit" | "reset"; variant?: string;
  }) => <button type={type} disabled={disabled} onClick={onClick} data-variant={variant}>{children}</button>,
  Empty: ({ text }: { text: string }) => <p role="status">{text}</p>,
  ErrorBox: ({ message }: { message: string }) => <p role="alert">{message}</p>,
  Loading: () => <p role="status">جار التحميل</p>,
  Modal: () => null,
  TableWrap: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

import { Customer360OrderHistory } from "@/components/AdminCustomer360";

const CUSTOMER_ID = "10000000-0000-4000-8000-000000000001";
const FIRST_ID = "20000000-0000-4000-8000-000000000001";
const SECOND_ID = "20000000-0000-4000-8000-000000000002";
const FIRST_CURSOR = { created_at: "2026-12-12T10:00:00.000Z", id: FIRST_ID };

function order(id: string, orderNumber: string) {
  return {
    id,
    order_number: orderNumber,
    status: "confirmed",
    total_amount: 1200,
    total_items: 3,
    created_at: "2026-12-12T10:00:00.000Z",
  };
}

afterEach(() => cleanup());
beforeEach(() => vi.clearAllMocks());

describe("Customer360OrderHistory pagination", () => {
  it("appends the next order page and removes the latest-20 display cap", async () => {
    mocks.fetchPage
      .mockResolvedValueOnce({
        records: [order(FIRST_ID, "ORD-1001")],
        hasMore: true,
        nextCursor: FIRST_CURSOR,
      })
      .mockResolvedValueOnce({
        records: [order(SECOND_ID, "ORD-1002")],
        hasMore: false,
        nextCursor: null,
      });

    render(<Customer360OrderHistory customerId={CUSTOMER_ID} totalCount={2} />);

    expect(await screen.findByText("ORD-1001")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "تحميل 20 طلبًا إضافيًا" }));

    expect(await screen.findByText("ORD-1002")).toBeInTheDocument();
    expect(mocks.fetchPage).toHaveBeenNthCalledWith(1, CUSTOMER_ID, 20, null);
    expect(mocks.fetchPage).toHaveBeenNthCalledWith(2, CUSTOMER_ID, 20, FIRST_CURSOR);
    expect(screen.getAllByText("ORD-1001")).toHaveLength(1);
    expect(screen.getAllByText("ORD-1002")).toHaveLength(1);
    expect(screen.getByText(/تم تحميل .* من .* طلبًا محفوظًا/)).toBeInTheDocument();
    expect(screen.getByText(/وصلت إلى نهاية سجل الطلبات/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "تحميل 20 طلبًا إضافيًا" })).not.toBeInTheDocument();
  });

  it("keeps existing orders visible after a lost response and safely retries the same cursor", async () => {
    mocks.fetchPage
      .mockResolvedValueOnce({
        records: [order(FIRST_ID, "ORD-1001")],
        hasMore: true,
        nextCursor: FIRST_CURSOR,
      })
      .mockRejectedValueOnce(new Error("انقطع الاتصال"))
      .mockResolvedValueOnce({
        records: [order(SECOND_ID, "ORD-1002")],
        hasMore: false,
        nextCursor: null,
      });

    render(<Customer360OrderHistory customerId={CUSTOMER_ID} totalCount={2} />);

    expect(await screen.findByText("ORD-1001")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "تحميل 20 طلبًا إضافيًا" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("انقطع الاتصال");
    expect(screen.getByText("ORD-1001")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "تحميل 20 طلبًا إضافيًا" }));
    expect(await screen.findByText("ORD-1002")).toBeInTheDocument();
    expect(mocks.fetchPage).toHaveBeenNthCalledWith(3, CUSTOMER_ID, 20, FIRST_CURSOR);
    await waitFor(() => expect(screen.queryByRole("alert")).not.toBeInTheDocument());
  });

  it("discards a late page from the previous customer after the Customer 360 selection changes", async () => {
    const nextCustomerId = "10000000-0000-4000-8000-000000000002";
    type Page = {
      records: ReturnType<typeof order>[];
      hasMore: boolean;
      nextCursor: typeof FIRST_CURSOR | null;
    };
    let resolvePrevious: ((page: Page) => void) | null = null;

    mocks.fetchPage.mockImplementation((requestedCustomerId: string) => {
      if (requestedCustomerId === CUSTOMER_ID) {
        return new Promise<Page>((resolve) => { resolvePrevious = resolve; });
      }
      return Promise.resolve({
        records: [order(SECOND_ID, "ORD-B-2001")],
        hasMore: false,
        nextCursor: null,
      } satisfies Page);
    });

    const view = render(<Customer360OrderHistory customerId={CUSTOMER_ID} totalCount={1} />);
    await waitFor(() => expect(mocks.fetchPage).toHaveBeenCalledWith(CUSTOMER_ID, 20, null));

    view.rerender(<Customer360OrderHistory customerId={nextCustomerId} totalCount={1} />);
    expect(await screen.findByText("ORD-B-2001")).toBeInTheDocument();

    await act(async () => {
      resolvePrevious?.({
        records: [order(FIRST_ID, "ORD-A-1001")],
        hasMore: false,
        nextCursor: null,
      });
    });

    expect(screen.getByText("ORD-B-2001")).toBeInTheDocument();
    expect(screen.queryByText("ORD-A-1001")).not.toBeInTheDocument();
  });

});
