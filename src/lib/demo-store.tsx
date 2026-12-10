import {
  createContext,
  useContext,
  useMemo,
  useReducer,
  type Dispatch,
  type ReactNode,
} from "react";

import {
  initialDemoState,
  type DemoActivity,
  type DemoOrder,
  type DemoReservation,
  type DemoRole,
  type DemoSale,
  type DemoState,
  type DemoWorker,
  type Product,
  type ProductDraft,
  type ProductSubmission,
  type ReservationStatus,
  type StockMovement,
  type SubmissionStatus,
} from "./demo-data";
import { createDemoService, type DemoService } from "./demo-service";

export type DemoAction =
  | { type: "set-role"; role: DemoRole | null }
  | { type: "add-product"; product: Product }
  | { type: "update-product"; product: Product }
  | { type: "toggle-product"; productId: string }
  | { type: "submit-product"; submission: ProductSubmission }
  | { type: "update-submission"; submission: ProductSubmission }
  | {
      type: "decide-submission";
      submissionId: string;
      status: SubmissionStatus;
      productId: string;
      feedback?: string;
      actor: string;
      time: string;
    }
  | {
      type: "adjust-stock";
      productId: string;
      quantity: number;
      reason: string;
      user: string;
      time: string;
      movementType: StockMovement["type"];
      movementId: string;
    }
  | { type: "update-order"; orderId: string; status: DemoOrder["status"]; assignedTo?: string }
  | { type: "update-reservation"; reservationId: string; status: ReservationStatus }
  | {
      type: "record-sale";
      sale: DemoSale;
      items: Array<{ productId: string; quantity: number }>;
      movementIds: string[];
    }
  | { type: "add-worker"; worker: DemoWorker }
  | { type: "update-worker"; worker: DemoWorker }
  | { type: "toggle-worker"; workerId: string };

function addActivity(activities: DemoActivity[], activity: DemoActivity) {
  return [activity, ...activities].slice(0, 12);
}

export function demoReducer(state: DemoState, action: DemoAction): DemoState {
  switch (action.type) {
    case "set-role":
      return { ...state, role: action.role };
    case "add-product":
      return { ...state, products: [action.product, ...state.products] };
    case "update-product":
      return {
        ...state,
        products: state.products.map((product) =>
          product.id === action.product.id ? action.product : product,
        ),
      };
    case "toggle-product":
      return {
        ...state,
        products: state.products.map((product) =>
          product.id === action.productId
            ? { ...product, status: product.status === "active" ? "inactive" : "active" }
            : product,
        ),
      };
    case "submit-product":
      return {
        ...state,
        submissions: [action.submission, ...state.submissions],
        activities: addActivity(state.activities, {
          id: `ACT-${action.submission.id}`,
          title: "Product submitted for review",
          detail: `${action.submission.product.name} · ${action.submission.submittedBy}`,
          time: action.submission.submittedAt,
          kind: "product",
        }),
      };
    case "update-submission":
      return {
        ...state,
        submissions: state.submissions.map((item) =>
          item.id === action.submission.id ? action.submission : item,
        ),
      };
    case "decide-submission": {
      const submission = state.submissions.find((item) => item.id === action.submissionId);
      if (!submission) return state;
      const updated: ProductSubmission = {
        ...submission,
        status: action.status,
        ...(action.feedback ? { feedback: action.feedback } : {}),
      };
      const products =
        action.status === "Approved"
          ? [
              { ...submission.product, id: action.productId, status: "active" as const },
              ...state.products,
            ]
          : state.products;
      return {
        ...state,
        products,
        submissions: state.submissions.map((item) =>
          item.id === action.submissionId ? updated : item,
        ),
        activities: addActivity(state.activities, {
          id: `ACT-${action.productId}`,
          title: `Submission ${action.status.toLowerCase()}`,
          detail: `${submission.product.name} · ${action.actor}`,
          time: action.time,
          kind: "product",
        }),
      };
    }
    case "adjust-stock": {
      const product = state.products.find((item) => item.id === action.productId);
      if (
        !product ||
        !Number.isInteger(action.quantity) ||
        action.quantity === 0 ||
        product.stock + action.quantity < 0
      )
        return state;
      const movement: StockMovement = {
        id: action.movementId,
        productId: product.id,
        productName: product.name,
        type: action.movementType,
        quantity: action.quantity,
        reason: action.reason,
        user: action.user,
        time: action.time,
      };
      return {
        ...state,
        products: state.products.map((item) =>
          item.id === product.id ? { ...item, stock: item.stock + action.quantity } : item,
        ),
        movements: [movement, ...state.movements],
        activities: addActivity(state.activities, {
          id: `ACT-${action.movementId}`,
          title: "Stock updated",
          detail: `${product.name} · ${action.quantity > 0 ? "+" : ""}${action.quantity} units`,
          time: action.time,
          kind: "stock",
        }),
      };
    }
    case "update-order":
      return {
        ...state,
        orders: state.orders.map((order) =>
          order.id === action.orderId
            ? {
                ...order,
                status: action.status,
                ...(action.assignedTo ? { assignedTo: action.assignedTo } : {}),
              }
            : order,
        ),
      };
    case "update-reservation":
      return {
        ...state,
        reservations: state.reservations.map((reservation) =>
          reservation.id === action.reservationId
            ? { ...reservation, status: action.status }
            : reservation,
        ),
      };
    case "record-sale": {
      if (
        action.items.length === 0 ||
        action.items.some((item) => !Number.isInteger(item.quantity) || item.quantity < 1)
      )
        return state;
      const requestedByProduct = new Map<string, number>();
      action.items.forEach((item) =>
        requestedByProduct.set(
          item.productId,
          (requestedByProduct.get(item.productId) ?? 0) + item.quantity,
        ),
      );
      const canSell = [...requestedByProduct].every(
        ([productId, quantity]) =>
          (state.products.find((product) => product.id === productId)?.stock ?? -1) >= quantity,
      );
      if (!canSell) return state;
      const movementRecords: Array<StockMovement | null> = action.items.map(
        (item, index): StockMovement | null => {
          const product = state.products.find((candidate) => candidate.id === item.productId);
          const movementId = action.movementIds[index];
          if (!product || !movementId) return null;
          return {
            id: movementId,
            productId: product.id,
            productName: product.name,
            type: "Physical shop sale" as const,
            quantity: -item.quantity,
            reason: `Counter sale ${action.sale.id}`,
            user: action.sale.recordedBy,
            time: action.sale.time,
          } satisfies StockMovement;
        },
      );
      if (movementRecords.some((movement) => movement === null)) return state;
      const movements = movementRecords.filter(
        (movement): movement is StockMovement => movement !== null,
      );
      return {
        ...state,
        products: state.products.map((product) => {
          const sold = action.items
            .filter((item) => item.productId === product.id)
            .reduce((total, item) => total + item.quantity, 0);
          return sold > 0 ? { ...product, stock: product.stock - sold } : product;
        }),
        movements: [...movements, ...state.movements],
        sales: [action.sale, ...state.sales],
        workers: state.workers.map((worker) =>
          worker.name === action.sale.recordedBy
            ? { ...worker, todaySales: worker.todaySales + action.sale.total }
            : worker,
        ),
        activities: addActivity(state.activities, {
          id: `ACT-${action.sale.id}`,
          title: "Physical sale recorded",
          detail: `${action.sale.items} · ${action.sale.recordedBy}`,
          time: action.sale.time,
          kind: "sale",
        }),
      };
    }
    case "add-worker":
      return { ...state, workers: [action.worker, ...state.workers] };
    case "update-worker":
      return {
        ...state,
        workers: state.workers.map((worker) =>
          worker.id === action.worker.id ? action.worker : worker,
        ),
      };
    case "toggle-worker":
      return {
        ...state,
        workers: state.workers.map((worker) =>
          worker.id === action.workerId ? { ...worker, active: !worker.active } : worker,
        ),
      };
    default:
      return state;
  }
}

interface DemoStoreValue {
  state: DemoState;
  service: DemoService;
}

const DemoStoreContext = createContext<DemoStoreValue | null>(null);

export function DemoStoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(demoReducer, initialDemoState);
  const service = useMemo(() => createDemoService(dispatch), [dispatch]);
  return (
    <DemoStoreContext.Provider value={{ state, service }}>{children}</DemoStoreContext.Provider>
  );
}

export function useDemoStore() {
  const value = useContext(DemoStoreContext);
  if (!value) throw new Error("useDemoStore must be used inside DemoStoreProvider");
  return value;
}

export type { ProductDraft };
