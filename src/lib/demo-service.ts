import type { Dispatch } from "react";

import type {
  DemoActivity,
  DemoOrder,
  DemoReservation,
  DemoRole,
  DemoSale,
  DemoWorker,
  Product,
  ProductDraft,
  ProductSubmission,
  ReservationStatus,
  StockMovement,
  SubmissionStatus,
} from "./demo-data";
import type { DemoAction } from "./demo-store";

export interface DemoService {
  setRole(role: DemoRole | null): void;
  addProduct(product: Product): void;
  updateProduct(product: Product): void;
  toggleProduct(productId: string): void;
  submitProduct(submission: ProductSubmission): void;
  updateSubmission(submission: ProductSubmission): void;
  decideSubmission(input: {
    submissionId: string;
    status: SubmissionStatus;
    productId: string;
    feedback?: string;
    actor: string;
    time: string;
  }): void;
  adjustStock(input: {
    productId: string;
    quantity: number;
    reason: string;
    user: string;
    time: string;
    movementType: StockMovement["type"];
    movementId: string;
  }): void;
  updateOrder(input: { orderId: string; status: DemoOrder["status"]; assignedTo?: string }): void;
  updateReservation(reservationId: string, status: ReservationStatus): void;
  recordSale(input: {
    sale: DemoSale;
    items: Array<{ productId: string; quantity: number }>;
    movementIds: string[];
  }): void;
  addWorker(worker: DemoWorker): void;
  updateWorker(worker: DemoWorker): void;
  toggleWorker(workerId: string): void;
}

export function createDemoService(dispatch: Dispatch<DemoAction>): DemoService {
  return {
    setRole: (role) => dispatch({ type: "set-role", role }),
    addProduct: (product) => dispatch({ type: "add-product", product }),
    updateProduct: (product) => dispatch({ type: "update-product", product }),
    toggleProduct: (productId) => dispatch({ type: "toggle-product", productId }),
    submitProduct: (submission) => dispatch({ type: "submit-product", submission }),
    updateSubmission: (submission) => dispatch({ type: "update-submission", submission }),
    decideSubmission: (input) => dispatch({ type: "decide-submission", ...input }),
    adjustStock: (input) => dispatch({ type: "adjust-stock", ...input }),
    updateOrder: (input) => dispatch({ type: "update-order", ...input }),
    updateReservation: (reservationId, status) =>
      dispatch({ type: "update-reservation", reservationId, status }),
    recordSale: (input) => dispatch({ type: "record-sale", ...input }),
    addWorker: (worker) => dispatch({ type: "add-worker", worker }),
    updateWorker: (worker) => dispatch({ type: "update-worker", worker }),
    toggleWorker: (workerId) => dispatch({ type: "toggle-worker", workerId }),
  };
}

export type { ProductDraft, DemoActivity };
