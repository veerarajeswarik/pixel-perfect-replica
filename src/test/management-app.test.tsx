import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ManagementApp } from "@/components/management-app";
import { DemoStoreProvider } from "@/lib/demo-store";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function renderWorkspace() {
  render(
    <DemoStoreProvider>
      <ManagementApp />
    </DemoStoreProvider>,
  );
}

describe("management workspace", () => {
  it("shows only the signed-in worker's assigned orders", () => {
    renderWorkspace();
    fireEvent.click(screen.getByRole("button", { name: /Continue/ }));
    fireEvent.click(screen.getByRole("button", { name: "Orders" }));

    expect(screen.getByRole("heading", { name: "Assigned orders" })).toBeInTheDocument();
    expect(screen.getByText("ORD-2841")).toBeInTheDocument();
    expect(screen.queryByText("ORD-2840")).not.toBeInTheDocument();
  });

  it("shows the worker's own submissions rather than the admin review queue", () => {
    renderWorkspace();
    fireEvent.click(screen.getByRole("button", { name: /Continue/ }));
    fireEvent.click(screen.getByRole("button", { name: /Product submissions/ }));

    expect(screen.getByRole("heading", { name: "My product submissions" })).toBeInTheDocument();
    expect(screen.getByText("Copper Bottom Milk Pot")).toBeInTheDocument();
    expect(screen.queryByText("Lunch Carrier 3 Tier")).not.toBeInTheDocument();
  });

  it("lets a worker submit a new product for review", () => {
    renderWorkspace();
    fireEvent.click(screen.getByRole("button", { name: /Continue/ }));
    fireEvent.click(screen.getByRole("button", { name: /Product submissions/ }));
    fireEvent.click(screen.getByRole("button", { name: /Submit product/ }));
    fireEvent.change(screen.getByLabelText("Product name *"), {
      target: { value: "Demo Test Kadai" },
    });
    fireEvent.change(screen.getByLabelText("SKU *"), {
      target: { value: "TEST-KADAI-01" },
    });
    fireEvent.change(screen.getByLabelText("Selling price (₹) *"), {
      target: { value: "999" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send for review" }));

    expect(screen.getByText("Demo Test Kadai")).toBeInTheDocument();
    expect(screen.getAllByText("Pending review")).toHaveLength(2);
  });

  it("records a demo counter sale from available stock", () => {
    renderWorkspace();
    fireEvent.click(screen.getByRole("button", { name: /Continue/ }));
    fireEvent.click(screen.getByRole("button", { name: "Counter sales" }));
    fireEvent.change(screen.getByRole("combobox", { name: "Choose product" }), {
      target: { value: "P-1006" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Add to sale/ }));
    fireEvent.click(screen.getByRole("button", { name: /Record demo sale/ }));

    expect(screen.getByRole("status")).toHaveTextContent("Sale CS-");
    expect(screen.getByRole("status")).toHaveTextContent("Inventory was updated in this demo.");
  });

  it("downloads the sales report as a CSV from the admin reports screen", () => {
    renderWorkspace();
    fireEvent.click(screen.getByRole("button", { name: /Admin workspace/ }));
    fireEvent.click(screen.getByRole("button", { name: "Reports" }));
    expect(screen.getByRole("heading", { name: "Reports" })).toBeInTheDocument();

    const createObjectURL = vi.fn(() => "blob:demo-report");
    const revokeObjectURL = vi.fn();
    const downloadedFiles: string[] = [];
    vi.stubGlobal("URL", { createObjectURL, revokeObjectURL });
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      downloadedFiles.push(this.download);
    });
    vi.useFakeTimers();

    fireEvent.click(screen.getByRole("button", { name: /Export sales/ }));

    expect(createObjectURL).toHaveBeenCalledOnce();
    expect(downloadedFiles).toContain("eversilver-sales-report-demo.csv");
    vi.runOnlyPendingTimers();
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:demo-report");
  });
});
