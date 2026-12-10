import { describe, expect, it } from "vitest";

import { initialDemoState } from "@/lib/demo-data";
import { demoReducer } from "@/lib/demo-store";

describe("demo store safeguards", () => {
  it("rejects stock adjustments that would create negative inventory", () => {
    const state = demoReducer(initialDemoState, {
      type: "adjust-stock",
      productId: "P-1001",
      quantity: -19,
      reason: "Test adjustment",
      user: "Arun Kumar",
      time: "Just now",
      movementType: "Adjustment",
      movementId: "MOV-TEST",
    });

    expect(state).toBe(initialDemoState);
  });

  it("rejects a sale when its total quantity exceeds available stock", () => {
    const state = demoReducer(initialDemoState, {
      type: "record-sale",
      sale: {
        id: "CS-TEST",
        items: "Contura Pressure Cooker · 19",
        total: 81681,
        payment: "Cash",
        recordedBy: "Arun Kumar",
        time: "Just now",
      },
      items: [{ productId: "P-1001", quantity: 19 }],
      movementIds: ["MOV-TEST"],
    });

    expect(state).toBe(initialDemoState);
  });

  it("combines repeated sale lines before checking stock and updates the worker total", () => {
    const state = demoReducer(initialDemoState, {
      type: "record-sale",
      sale: {
        id: "CS-TEST",
        items: "Contura Pressure Cooker · 3",
        total: 12897,
        payment: "UPI",
        recordedBy: "Arun Kumar",
        time: "Just now",
      },
      items: [
        { productId: "P-1001", quantity: 2 },
        { productId: "P-1001", quantity: 1 },
      ],
      movementIds: ["MOV-TEST-1", "MOV-TEST-2"],
    });

    expect(state.products.find((product) => product.id === "P-1001")?.stock).toBe(15);
    expect(state.workers.find((worker) => worker.name === "Arun Kumar")?.todaySales).toBe(25347);
    expect(state.sales[0]?.id).toBe("CS-TEST");
  });
});
