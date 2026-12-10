import { useState, type FormEvent, type ReactNode } from "react";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Bell,
  Boxes,
  CalendarDays,
  Check,
  ChevronDown,
  CircleAlert,
  ClipboardCheck,
  Clock3,
  CookingPot,
  Download,
  Filter,
  HandCoins,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Pencil,
  Plus,
  Search,
  ShoppingBag,
  ShoppingCart,
  TrendingUp,
  UserRound,
  Users,
  Warehouse,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { downloadCsv } from "@/lib/csv";
import {
  brands,
  categories,
  createDemoId,
  demoMonthlySales,
  demoSalesChart,
  type DemoOrder,
  type DemoReservation,
  type DemoRole,
  type DemoSale,
  type DemoWorker,
  type Product,
  type ProductDraft,
  type ProductSubmission,
  type ReservationStatus,
  type SubmissionStatus,
} from "@/lib/demo-data";
import { formatCurrency, formatNumber } from "@/lib/format";
import { useDemoStore } from "@/lib/demo-store";

type PageKey =
  | "dashboard"
  | "products"
  | "approvals"
  | "inventory"
  | "orders"
  | "reservations"
  | "workers"
  | "sales"
  | "reports"
  | "notifications";
type NavItem = {
  key: PageKey;
  label: string;
  icon: LucideIcon;
  adminOnly?: boolean;
  workerOnly?: boolean;
};

const navItems: NavItem[] = [
  { key: "dashboard", label: "Overview", icon: LayoutDashboard },
  { key: "products", label: "Products", icon: Package, adminOnly: true },
  { key: "approvals", label: "Product submissions", icon: ClipboardCheck },
  { key: "inventory", label: "Inventory", icon: Warehouse },
  { key: "orders", label: "Orders", icon: ShoppingCart },
  { key: "reservations", label: "Reservations", icon: CalendarDays, adminOnly: true },
  { key: "workers", label: "Workers", icon: Users, adminOnly: true },
  { key: "sales", label: "Counter sales", icon: HandCoins },
  { key: "reports", label: "Reports", icon: TrendingUp, adminOnly: true },
  { key: "notifications", label: "Notifications", icon: Bell },
];

const emptyDraft: ProductDraft = {
  name: "",
  sku: "",
  category: categories[0],
  brand: brands[0],
  model: "",
  description: "",
  specifications: "",
  price: 0,
  stock: 0,
  reorderAt: 4,
  emoji: "🍳",
};

const statusClass = (status: string) => {
  const value = status.toLowerCase();
  if (
    [
      "approved",
      "active",
      "delivered",
      "collected",
      "completed",
      "ready for pickup",
      "packed",
    ].includes(value)
  )
    return "status-success";
  if (
    [
      "pending review",
      "pending confirmation",
      "reserved",
      "processing",
      "confirmed",
      "out for delivery",
      "needs correction",
    ].includes(value)
  )
    return "status-warning";
  if (["rejected", "cancelled", "inactive", "out of stock"].includes(value)) return "status-danger";
  return "status-neutral";
};

function StatusPill({ children }: { children: string }) {
  return <span className={`status-pill ${statusClass(children)}`}>{children}</span>;
}

function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-border bg-card shadow-sm ${className}`}>
      {children}
    </section>
  );
}

function PageHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="mb-1 text-xs font-semibold uppercase tracking-[0.16em] text-accent">
          {eyebrow}
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-[1.8rem]">
          {title}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">{description}</p>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

function Modal({
  open,
  onClose,
  title,
  children,
  wide = false,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  wide?: boolean;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-foreground/35 p-3 sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`my-auto w-full ${wide ? "max-w-3xl" : "max-w-lg"} rounded-2xl border border-border bg-card shadow-xl`}
      >
        <header className="flex items-center justify-between border-b border-border px-5 py-4 sm:px-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
              Ravi Eversilver Mart
            </p>
            <h2 className="mt-1 text-lg font-semibold text-foreground">{title}</h2>
          </div>
          <button className="btn-quiet !min-h-9 !px-2" aria-label="Close dialog" onClick={onClose}>
            <X size={18} />
          </button>
        </header>
        <div className="max-h-[78vh] overflow-y-auto p-5 sm:p-6">{children}</div>
      </section>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-semibold text-foreground">{label}</span>
      {children}
    </label>
  );
}

function LoginScreen({ onLogin }: { onLogin: (role: DemoRole, workerName?: string) => void }) {
  const { state } = useDemoStore();
  const [worker, setWorker] = useState(
    state.workers.find((item) => item.active)?.name ?? "Arun Kumar",
  );
  return (
    <main className="min-h-screen bg-background p-4 sm:p-8">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl overflow-hidden rounded-[2rem] border border-border bg-card shadow-xl lg:grid-cols-[1.05fr_.95fr]">
        <section className="relative flex min-h-72 flex-col justify-between overflow-hidden bg-sidebar p-7 text-sidebar-foreground sm:p-10 lg:min-h-[690px]">
          <div className="dashboard-grid-bg absolute inset-0 opacity-20" />
          <div className="relative flex items-center gap-3">
            <div className="grid size-11 place-items-center rounded-2xl bg-sidebar-primary text-sidebar-primary-foreground">
              <CookingPot size={22} />
            </div>
            <div>
              <p className="font-semibold tracking-tight">Ravi Eversilver Mart</p>
              <p className="text-xs text-sidebar-foreground/65">Store operations</p>
            </div>
          </div>
          <div className="relative max-w-lg py-10">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-sidebar-border px-3 py-1.5 text-xs font-medium text-sidebar-foreground/80">
              <span className="size-1.5 rounded-full bg-sidebar-primary" /> Staff workspace · Demo
            </p>
            <h1 className="text-4xl font-semibold leading-[1.12] tracking-tight sm:text-5xl">
              A better day at the store starts here.
            </h1>
            <p className="mt-5 max-w-md text-sm leading-6 text-sidebar-foreground/70">
              One calm workspace for products, stock, customer orders and the everyday rhythm of
              your Karur store.
            </p>
          </div>
          <div className="relative flex items-center gap-2 text-xs text-sidebar-foreground/55">
            <span className="size-2 rounded-full bg-success" /> Demo data only{" "}
            <span className="mx-1">·</span> No customer or payment system connected
          </div>
        </section>
        <section className="flex items-center justify-center p-6 sm:p-10">
          <div className="w-full max-w-md">
            <p className="text-sm font-semibold text-accent">WELCOME BACK</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
              Choose your workspace
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Select a demo role to explore the staff tools. These role choices are for
              demonstration only.
            </p>
            <div className="mt-8 space-y-3">
              <button
                onClick={() => onLogin("admin")}
                className="group flex w-full items-center gap-4 rounded-2xl border border-border bg-card p-4 text-left transition hover:border-accent/60 hover:bg-muted/40"
              >
                <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent">
                  <BadgeCheck size={20} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-foreground">Admin workspace</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Products, operations, team and reports
                  </p>
                </div>
                <ArrowRight
                  className="text-muted-foreground transition group-hover:translate-x-1"
                  size={17}
                />
              </button>
              <div className="rounded-2xl border border-border p-4">
                <div className="flex items-center gap-4">
                  <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-secondary text-secondary-foreground">
                    <UserRound size={20} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-foreground">Worker workspace</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Assigned tasks, submissions and counter sales
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex gap-2">
                  <select
                    aria-label="Choose demo worker"
                    className="app-select min-w-0 flex-1"
                    value={worker}
                    onChange={(event) => setWorker(event.target.value)}
                  >
                    {state.workers
                      .filter((item) => item.active)
                      .map((item) => (
                        <option key={item.id} value={item.name}>
                          {item.name}
                        </option>
                      ))}
                  </select>
                  <button className="btn-primary" onClick={() => onLogin("worker", worker)}>
                    Continue <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            </div>
            <p className="mt-6 text-center text-[11px] leading-5 text-muted-foreground">
              This is a non-production interface demo. Frontend role selection is not real access
              control.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

function NavButton({
  item,
  active,
  onClick,
  count,
}: {
  item: NavItem;
  active: boolean;
  onClick: () => void;
  count?: number;
}) {
  const Icon = item.icon;
  return (
    <button onClick={onClick} className={`nav-item ${active ? "nav-item-active" : ""}`}>
      <Icon size={17} strokeWidth={1.8} />
      <span className="min-w-0 flex-1 truncate text-left">{item.label}</span>
      {count ? (
        <span className="rounded-full bg-sidebar-primary/20 px-2 py-0.5 text-[10px] font-semibold text-sidebar-primary">
          {count}
        </span>
      ) : null}
    </button>
  );
}

export function ManagementApp() {
  const { state, service } = useDemoStore();
  const [page, setPage] = useState<PageKey>("dashboard");
  const [actor, setActor] = useState("Ravi Admin");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [notice, setNotice] = useState("");
  if (!state.role)
    return (
      <LoginScreen
        onLogin={(role, name) => {
          setActor(role === "admin" ? "Ravi Admin" : (name ?? "Arun Kumar"));
          service.setRole(role);
          setPage("dashboard");
        }}
      />
    );
  const role = state.role;
  const visibleNav = navItems.filter((item) =>
    role === "admin" ? !item.workerOnly : !item.adminOnly,
  );
  const pageTitle = navItems.find((item) => item.key === page)?.label ?? "Overview";
  const pendingCount = state.submissions.filter((item) => item.status === "Pending review").length;
  const nav = (
    <nav aria-label="Main navigation" className="space-y-1">
      {visibleNav.map((item) => (
        <NavButton
          key={item.key}
          item={item}
          active={page === item.key}
          onClick={() => {
            setPage(item.key);
            setMobileNavOpen(false);
          }}
          {...(item.key === "approvals" ? { count: pendingCount } : {})}
        />
      ))}
    </nav>
  );
  return (
    <div className="min-h-screen bg-background text-foreground">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] flex-col bg-sidebar px-4 py-5 text-sidebar-foreground md:flex">
        <div className="flex items-center gap-3 px-2">
          <div className="grid size-10 place-items-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground">
            <CookingPot size={20} />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">Ravi Eversilver Mart</p>
            <p className="mt-0.5 text-[11px] text-sidebar-foreground/60">Management workspace</p>
          </div>
        </div>
        <div className="mt-8 rounded-xl border border-sidebar-border bg-sidebar-accent/60 px-3 py-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-[0.13em] text-sidebar-foreground/55">
              Karur Main
            </span>
            <span className="rounded-full bg-success/15 px-2 py-0.5 text-[10px] font-semibold text-success">
              OPEN
            </span>
          </div>
          <p className="mt-1 text-xs text-sidebar-foreground/85">Store operations · Demo</p>
        </div>
        <p className="mb-2 mt-7 px-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-sidebar-foreground/45">
          WORKSPACE
        </p>
        {nav}
        <div className="mt-auto space-y-3">
          <div className="rounded-xl border border-sidebar-border p-3">
            <div className="flex items-center gap-2">
              <CircleAlert size={15} className="text-sidebar-primary" />
              <p className="text-xs font-medium">Demo workspace</p>
            </div>
            <p className="mt-1.5 text-[10px] leading-4 text-sidebar-foreground/55">
              Changes stay in this browser session and are not saved to a live store.
            </p>
          </div>
          <button
            className="nav-item w-full"
            onClick={() => {
              service.setRole(null);
              setPage("dashboard");
            }}
          >
            <LogOut size={16} />
            <span>Exit demo</span>
          </button>
        </div>
      </aside>
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-40 bg-foreground/25 md:hidden"
          onClick={() => setMobileNavOpen(false)}
        >
          <div
            className="absolute inset-y-0 left-0 w-[280px] bg-sidebar p-4 text-sidebar-foreground shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between">
              <p className="font-semibold">Workspace</p>
              <button
                className="text-sidebar-foreground"
                aria-label="Close navigation"
                onClick={() => setMobileNavOpen(false)}
              >
                <X size={20} />
              </button>
            </div>
            {nav}
          </div>
        </div>
      )}
      <div className="min-h-screen md:pl-[248px]">
        <header className="sticky top-0 z-20 flex h-[68px] items-center justify-between border-b border-border bg-background/95 px-4 backdrop-blur-sm sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <button
              className="btn-quiet !min-h-9 !px-2 md:hidden"
              aria-label="Open navigation"
              onClick={() => setMobileNavOpen(true)}
            >
              <Menu size={19} />
            </button>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">{pageTitle}</p>
              <p className="hidden text-[11px] text-muted-foreground sm:block">
                Tuesday, 10 June 2025 <span className="mx-1">·</span> Karur, Tamil Nadu
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1.5 text-[11px] font-medium text-muted-foreground sm:flex">
              <span className="size-1.5 rounded-full bg-success" />
              Demo mode
            </span>
            <button
              className="relative grid size-9 place-items-center rounded-xl border border-border bg-card text-muted-foreground hover:bg-muted"
              aria-label="Open notifications"
              onClick={() => setPage("notifications")}
            >
              <Bell size={17} />
              <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-destructive" />
            </button>
            <div className="hidden h-8 w-px bg-border sm:block" />
            <button
              className="flex items-center gap-2 rounded-full p-1 pr-1.5 text-left hover:bg-muted"
              onClick={() => {
                service.setRole(null);
                setPage("dashboard");
              }}
            >
              <div className="grid size-8 place-items-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground">
                {actor
                  .split(" ")
                  .map((part) => part[0])
                  .slice(0, 2)
                  .join("")}
              </div>
              <span className="hidden max-w-28 truncate text-xs font-medium text-foreground sm:block">
                {actor}
              </span>
              <ChevronDown size={14} className="hidden text-muted-foreground sm:block" />
            </button>
          </div>
        </header>
        {notice && (
          <button
            className="fixed right-4 top-[78px] z-50 flex max-w-sm items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 text-left text-sm shadow-lg"
            onClick={() => setNotice("")}
          >
            <span className="grid size-7 place-items-center rounded-full bg-success/10 text-success">
              <Check size={15} />
            </span>
            <span className="flex-1">{notice}</span>
            <X size={14} className="text-muted-foreground" />
          </button>
        )}
        <main className="mx-auto max-w-[1500px] px-4 py-6 sm:px-7 sm:py-8">
          {page === "dashboard" && <DashboardPage role={role} actor={actor} setPage={setPage} />}
          {page === "products" && role === "admin" && <ProductsPage notify={setNotice} />}
          {page === "approvals" &&
            (role === "admin" ? (
              <ApprovalsPage notify={setNotice} />
            ) : (
              <WorkerSubmissionsPage actor={actor} notify={setNotice} />
            ))}
          {page === "inventory" && <InventoryPage actor={actor} notify={setNotice} />}
          {page === "orders" && <OrdersPage role={role} actor={actor} notify={setNotice} />}
          {page === "reservations" && role === "admin" && <ReservationsPage notify={setNotice} />}
          {page === "workers" && role === "admin" && <WorkersPage notify={setNotice} />}
          {page === "sales" && <SalesPage actor={actor} notify={setNotice} />}
          {page === "reports" && role === "admin" && <ReportsPage />}
          {page === "notifications" && (
            <NotificationsPage role={role} actor={actor} setPage={setPage} />
          )}
        </main>
      </div>
    </div>
  );
}

function DashboardPage({
  role,
  actor,
  setPage,
}: {
  role: DemoRole;
  actor: string;
  setPage: (page: PageKey) => void;
}) {
  const { state } = useDemoStore();
  const isAdmin = role === "admin";
  const lowStock = state.products.filter(
    (item) => item.status === "active" && item.stock <= item.reorderAt,
  ).length;
  const outOfStock = state.products.filter(
    (item) => item.status === "active" && item.stock === 0,
  ).length;
  const pendingOrders = state.orders.filter(
    (item) => item.status === "Pending confirmation",
  ).length;
  const activeReservations = state.reservations.filter((item) =>
    ["Reserved", "Ready for pickup"].includes(item.status),
  ).length;
  const assignedOrders = state.orders.filter(
    (item) =>
      item.assignedTo === actor && !["Delivered", "Collected", "Cancelled"].includes(item.status),
  );
  const mySubmissions = state.submissions.filter((item) => item.submittedBy === actor);
  const metrics = isAdmin
    ? [
        {
          label: "Total products",
          value: formatNumber(state.products.length),
          hint: `${state.products.filter((p) => p.status === "active").length} active listings`,
          icon: Package,
          tone: "gold",
        },
        {
          label: "Pending approvals",
          value: formatNumber(
            state.submissions.filter((s) => s.status === "Pending review").length,
          ),
          hint: "Worker submissions",
          icon: ClipboardCheck,
          tone: "violet",
        },
        {
          label: "Low stock",
          value: formatNumber(lowStock),
          hint: `${outOfStock} currently out of stock`,
          icon: Boxes,
          tone: "amber",
        },
        {
          label: "Today's orders",
          value: formatNumber(state.orders.filter((o) => o.placedAt.startsWith("Today")).length),
          hint: `${pendingOrders} pending · ${activeReservations} active reservations`,
          icon: ShoppingCart,
          tone: "green",
        },
      ]
    : [
        {
          label: "My open orders",
          value: formatNumber(assignedOrders.length),
          hint: "Assigned to you",
          icon: ShoppingCart,
          tone: "gold",
        },
        {
          label: "My submissions",
          value: formatNumber(mySubmissions.length),
          hint: `${mySubmissions.filter((item) => item.status === "Needs correction").length} need a follow-up`,
          icon: ClipboardCheck,
          tone: "violet",
        },
        {
          label: "Low stock alerts",
          value: formatNumber(lowStock),
          hint: `${outOfStock} currently unavailable`,
          icon: Boxes,
          tone: "amber",
        },
        {
          label: "Today's sales",
          value: formatCurrency(
            state.workers.find((worker) => worker.name === actor)?.todaySales ?? 0,
          ),
          hint: "Demo counter total",
          icon: HandCoins,
          tone: "green",
        },
      ];
  return (
    <>
      <PageHeading
        eyebrow={isAdmin ? "STORE OVERVIEW" : "YOUR WORKSPACE"}
        title={isAdmin ? "Good morning, Ravi" : `Good morning, ${actor.split(" ")[0]}`}
        description={
          isAdmin
            ? "Here’s what’s happening across your store today."
            : "Your assigned work and store priorities, all in one place."
        }
        action={
          <button className="btn-secondary" onClick={() => setPage(isAdmin ? "reports" : "orders")}>
            <CalendarDays size={16} /> <span>{isAdmin ? "Today · Karur" : "Today's tasks"}</span>
          </button>
        }
      />
      <div className="mb-6 flex items-start gap-3 rounded-xl border border-accent/20 bg-accent/5 px-4 py-3">
        <div className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg bg-accent/10 text-accent">
          <Activity size={15} />
        </div>
        <div>
          <p className="text-xs font-semibold text-foreground">This is a demo workspace</p>
          <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
            All numbers and customer details are sample data. Changes reset when you refresh the
            page.
          </p>
        </div>
        <span className="ml-auto hidden shrink-0 rounded-full bg-accent/10 px-2.5 py-1 text-[10px] font-semibold text-accent sm:block">
          DEMO DATA
        </span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <MetricCard key={metric.label} {...metric} />
        ))}
      </div>
      <div className="mt-5 grid gap-5 xl:grid-cols-[1.45fr_.9fr]">
        <Card className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-foreground">Sales performance</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Online and counter sales · this week
              </p>
            </div>
            <button
              className="btn-quiet !min-h-8 !px-2 text-xs"
              onClick={() => setPage(isAdmin ? "reports" : "sales")}
            >
              View details <ArrowRight size={14} />
            </button>
          </div>
          <div className="mt-5 flex items-end gap-2">
            <p className="text-3xl font-semibold tracking-tight text-foreground">₹1,64,700</p>
            <span className="mb-1 inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-1 text-[10px] font-semibold text-success">
              <ArrowUpRight size={12} /> 12.8%
            </span>
          </div>
          <p className="mt-1 text-[11px] text-muted-foreground">
            Compared with the previous week · demo figures
          </p>
          <div className="mt-7 flex h-40 items-end justify-between gap-2 border-b border-border pb-2 sm:h-48 sm:gap-4">
            {demoSalesChart.map((day) => {
              const max = 60000;
              return (
                <div
                  className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                  key={day.day}
                >
                  <div className="flex h-full w-full items-end justify-center gap-1.5">
                    {" "}
                    <div
                      title={`Online ${formatCurrency(day.online)}`}
                      className="w-[35%] max-w-6 rounded-t-md bg-primary/85"
                      style={{ height: `${(day.online / max) * 100}%` }}
                    />
                    <div
                      title={`Counter ${formatCurrency(day.store)}`}
                      className="w-[35%] max-w-6 rounded-t-md bg-accent"
                      style={{ height: `${(day.store / max) * 100}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-muted-foreground">{day.day}</span>
                </div>
              );
            })}
          </div>
          <div className="mt-4 flex gap-5 text-[10px] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <i className="size-2 rounded-sm bg-primary" />
              Online orders
            </span>
            <span className="inline-flex items-center gap-1.5">
              <i className="size-2 rounded-sm bg-accent" />
              Counter sales
            </span>
          </div>
        </Card>
        <Card className="p-5 sm:p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-semibold text-foreground">Inventory health</p>
              <p className="mt-1 text-xs text-muted-foreground">Active catalog status</p>
            </div>
            <button
              className="btn-quiet !min-h-8 !px-2"
              aria-label="Open inventory"
              onClick={() => setPage("inventory")}
            >
              <ArrowRight size={16} />
            </button>
          </div>
          <div className="mt-5 flex items-center gap-5">
            <div
              className="relative grid size-28 shrink-0 place-items-center rounded-full"
              style={{
                background: `conic-gradient(var(--color-success) 0deg 244deg, var(--color-warning) 244deg 306deg, var(--color-destructive) 306deg 360deg)`,
              }}
            >
              <div className="grid size-[5.2rem] place-items-center rounded-full bg-card text-center">
                <div>
                  <p className="text-2xl font-semibold text-foreground">{state.products.length}</p>
                  <p className="text-[9px] text-muted-foreground">products</p>
                </div>
              </div>
            </div>
            <div className="space-y-3 text-xs">
              <LegendDot
                color="success"
                label="Healthy stock"
                value={state.products.filter((p) => p.stock > p.reorderAt).length}
              />
              <LegendDot color="warning" label="Low stock" value={lowStock - outOfStock} />
              <LegendDot color="destructive" label="Out of stock" value={outOfStock} />
            </div>
          </div>
          <div className="mt-5 rounded-xl bg-muted/70 p-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-foreground">Needs attention</p>
              <span className="text-xs font-semibold text-warning">{lowStock} items</span>
            </div>
            <button
              onClick={() => setPage("inventory")}
              className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-primary"
            >
              Review inventory <ArrowRight size={13} />
            </button>
          </div>
        </Card>
      </div>
      <div className="mt-5 grid gap-5 xl:grid-cols-[1.2fr_.8fr]">
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <div>
              <p className="text-sm font-semibold text-foreground">Recent activity</p>
              <p className="mt-1 text-xs text-muted-foreground">Latest updates from your team</p>
            </div>
            <button
              className="btn-quiet !min-h-8 !px-2 text-xs"
              onClick={() => setPage("notifications")}
            >
              See all <ArrowRight size={14} />
            </button>
          </div>
          <div className="divide-y divide-border">
            {state.activities.slice(0, 4).map((activity, index) => (
              <div key={activity.id} className="flex items-center gap-3 px-5 py-3.5">
                <div className={`activity-icon activity-${activity.kind}`}>
                  {activity.kind === "order" ? (
                    <ShoppingBag size={15} />
                  ) : activity.kind === "stock" ? (
                    <Boxes size={15} />
                  ) : activity.kind === "sale" ? (
                    <HandCoins size={15} />
                  ) : activity.kind === "reservation" ? (
                    <CalendarDays size={15} />
                  ) : (
                    <Package size={15} />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-foreground">{activity.title}</p>
                  <p className="mt-1 truncate text-[11px] text-muted-foreground">
                    {activity.detail}
                  </p>
                </div>
                <span className="shrink-0 text-[10px] text-muted-foreground">{activity.time}</span>
              </div>
            ))}
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-foreground">Today's priorities</p>
              <p className="mt-1 text-xs text-muted-foreground">A few things to take care of</p>
            </div>
            <Clock3 size={17} className="text-accent" />
          </div>
          <div className="mt-4 space-y-2">
            {(isAdmin
              ? [
                  {
                    label: "Confirm new customer orders",
                    value: pendingOrders,
                    page: "orders" as PageKey,
                    tone: "warning",
                  },
                  {
                    label: "Review product submissions",
                    value: state.submissions.filter((item) => item.status === "Pending review")
                      .length,
                    page: "approvals" as PageKey,
                    tone: "accent",
                  },
                  {
                    label: "Check low stock products",
                    value: lowStock,
                    page: "inventory" as PageKey,
                    tone: "destructive",
                  },
                ]
              : [
                  {
                    label: "Assigned open orders",
                    value: assignedOrders.length,
                    page: "orders" as PageKey,
                    tone: "warning",
                  },
                  {
                    label: "Product updates needed",
                    value: mySubmissions.filter((item) => item.status === "Needs correction")
                      .length,
                    page: "approvals" as PageKey,
                    tone: "accent",
                  },
                  {
                    label: "Low stock products",
                    value: lowStock,
                    page: "inventory" as PageKey,
                    tone: "destructive",
                  },
                ]
            ).map((item) => (
              <button
                key={item.label}
                onClick={() => setPage(item.page)}
                className="flex w-full items-center gap-3 rounded-xl border border-border p-3 text-left transition hover:bg-muted/50"
              >
                <span
                  className={`grid size-8 place-items-center rounded-lg bg-${item.tone}/10 text-${item.tone}`}
                >
                  <CircleAlert size={15} />
                </span>
                <span className="min-w-0 flex-1 truncate text-xs font-medium text-foreground">
                  {item.label}
                </span>
                <span className="rounded-full bg-muted px-2 py-1 text-[10px] font-semibold text-foreground">
                  {item.value}
                </span>
              </button>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}

function MetricCard({
  label,
  value,
  hint,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string;
  hint: string;
  icon: LucideIcon;
  tone: string;
}) {
  return (
    <Card className="p-4 sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-muted-foreground">{label}</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-foreground">{value}</p>
        </div>
        <span
          className={`grid size-9 shrink-0 place-items-center rounded-xl bg-${tone}/10 text-${tone}`}
        >
          <Icon size={17} />
        </span>
      </div>
      <p className="mt-3 truncate text-[10px] text-muted-foreground">{hint}</p>
    </Card>
  );
}

function LegendDot({
  color,
  label,
  value,
}: {
  color: "success" | "warning" | "destructive";
  label: string;
  value: number;
}) {
  return (
    <div className="flex items-center gap-2">
      <i className={`size-2 rounded-full bg-${color}`} />
      <span className="text-muted-foreground">{label}</span>
      <strong className="ml-auto text-foreground">{value}</strong>
    </div>
  );
}

function ProductsPage({ notify }: { notify: (message: string) => void }) {
  const { state, service } = useDemoStore();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All categories");
  const [availability, setAvailability] = useState("All products");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const products = state.products.filter((product) => {
    const matchesText = `${product.name} ${product.sku} ${product.brand} ${product.model}`
      .toLowerCase()
      .includes(query.toLowerCase());
    const matchesCategory = category === "All categories" || product.category === category;
    const matchesAvailability =
      availability === "All products" ||
      (availability === "Active" ? product.status === "active" : product.status === "inactive");
    return matchesText && matchesCategory && matchesAvailability;
  });
  const save = (draft: ProductDraft) => {
    if (editing) service.updateProduct({ ...editing, ...draft });
    else service.addProduct({ ...draft, id: createDemoId("P"), status: "active" });
    setOpen(false);
    setEditing(null);
    notify(editing ? "Product details updated." : "Product added to the demo catalog.");
  };
  return (
    <>
      <PageHeading
        eyebrow="CATALOG"
        title="Products"
        description="Manage your store listings, prices and product details."
        action={
          <button
            className="btn-primary"
            onClick={() => {
              setEditing(null);
              setOpen(true);
            }}
          >
            <Plus size={16} /> Add product
          </button>
        }
      />
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <MiniStat label="Catalog items" value={state.products.length} />
        <MiniStat
          label="Active products"
          value={state.products.filter((item) => item.status === "active").length}
        />
        <MiniStat
          label="Needs restock"
          value={
            state.products.filter(
              (item) => item.status === "active" && item.stock <= item.reorderAt,
            ).length
          }
        />
      </div>
      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center">
          <div className="relative min-w-0 flex-1">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <input
              className="app-input pl-9"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name, SKU or brand"
              aria-label="Search products"
            />
          </div>
          <select
            className="app-select sm:w-48"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            aria-label="Filter by category"
          >
            <option>All categories</option>
            {categories.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
          <select
            className="app-select sm:w-40"
            value={availability}
            onChange={(event) => setAvailability(event.target.value)}
            aria-label="Filter product status"
          >
            <option>All products</option>
            <option>Active</option>
            <option>Inactive</option>
          </select>
          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
            <Filter size={14} />
            {products.length} shown
          </span>
        </div>
        {products.length ? (
          <div className="overflow-x-auto">
            <table className="data-table min-w-[790px]">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <ProductThumb product={product} />
                        <div>
                          <p className="font-semibold text-foreground">{product.name}</p>
                          <p className="mt-0.5 text-[10px] text-muted-foreground">
                            {product.brand} · SKU {product.sku}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="text-xs text-foreground">{product.category}</span>
                      <p className="mt-1 text-[10px] text-muted-foreground">{product.model}</p>
                    </td>
                    <td className="font-semibold text-foreground">
                      {formatCurrency(product.price)}
                      {product.originalPrice ? (
                        <p className="mt-1 text-[10px] font-normal text-muted-foreground line-through">
                          {formatCurrency(product.originalPrice)}
                        </p>
                      ) : null}
                    </td>
                    <td>
                      <span
                        className={`font-semibold ${product.stock <= product.reorderAt ? "text-warning" : "text-foreground"}`}
                      >
                        {product.stock}
                      </span>
                      <p className="mt-1 text-[10px] text-muted-foreground">
                        Alert at {product.reorderAt}
                      </p>
                    </td>
                    <td>
                      <StatusPill>{product.status}</StatusPill>
                    </td>
                    <td>
                      <div className="flex justify-end gap-1">
                        <button
                          className="btn-quiet !min-h-8 !px-2"
                          aria-label={`Edit ${product.name}`}
                          onClick={() => {
                            setEditing(product);
                            setOpen(true);
                          }}
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          className="btn-quiet !min-h-8 !px-2 text-xs"
                          onClick={() => {
                            service.toggleProduct(product.id);
                            notify(
                              `${product.name} marked ${product.status === "active" ? "inactive" : "active"}.`,
                            );
                          }}
                        >
                          {product.status === "active" ? "Deactivate" : "Activate"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title="No matching products"
            body="Try another search or clear the selected filters."
          />
        )}
      </Card>
      <Modal
        open={open}
        onClose={() => {
          setOpen(false);
          setEditing(null);
        }}
        title={editing ? "Edit product" : "Add a product"}
        wide
      >
        <ProductForm
          initial={editing ?? emptyDraft}
          onCancel={() => {
            setOpen(false);
            setEditing(null);
          }}
          onSave={save}
          submitLabel={editing ? "Save changes" : "Add to catalog"}
        />
      </Modal>
    </>
  );
}

function ProductForm({
  initial,
  onCancel,
  onSave,
  submitLabel,
}: {
  initial: ProductDraft;
  onCancel: () => void;
  onSave: (draft: ProductDraft) => void;
  submitLabel: string;
}) {
  const [draft, setDraft] = useState<ProductDraft>({ ...initial });
  const [error, setError] = useState("");
  const update = (key: keyof ProductDraft, value: string | number | undefined) =>
    setDraft((current) => ({ ...current, [key]: value }));
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (
      !draft.name.trim() ||
      !draft.sku.trim() ||
      draft.price <= 0 ||
      !Number.isInteger(draft.stock) ||
      draft.stock < 0
    ) {
      setError("Add a name, SKU, a price above zero and a valid stock count.");
      return;
    }
    setError("");
    onSave(draft);
  };
  const image = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Choose an image file to preview it in this demo.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => update("imageUrl", String(reader.result));
    reader.readAsDataURL(file);
  };
  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Product name *">
          <input
            className="app-input"
            value={draft.name}
            onChange={(e) => update("name", e.target.value)}
            placeholder="e.g. Stainless Steel Kadai"
          />
        </Field>
        <Field label="SKU *">
          <input
            className="app-input"
            value={draft.sku}
            onChange={(e) => update("sku", e.target.value)}
            placeholder="e.g. PR-KD-28"
          />
        </Field>
        <Field label="Category">
          <input
            className="app-input"
            list="product-categories"
            value={draft.category}
            onChange={(e) => update("category", e.target.value)}
          />
          <datalist id="product-categories">
            {categories.map((item) => (
              <option key={item} value={item} />
            ))}
          </datalist>
        </Field>
        <Field label="Brand">
          <input
            className="app-input"
            list="product-brands"
            value={draft.brand}
            onChange={(e) => update("brand", e.target.value)}
          />
          <datalist id="product-brands">
            {brands.map((item) => (
              <option key={item} value={item} />
            ))}
          </datalist>
        </Field>
        <Field label="Model">
          <input
            className="app-input"
            value={draft.model}
            onChange={(e) => update("model", e.target.value)}
            placeholder="Model or collection"
          />
        </Field>
        <Field label="Selling price (₹) *">
          <input
            type="number"
            min="1"
            className="app-input"
            value={draft.price || ""}
            onChange={(e) => update("price", Number(e.target.value))}
          />
        </Field>
        <Field label="Original price (optional)">
          <input
            type="number"
            min="0"
            className="app-input"
            value={draft.originalPrice ?? ""}
            onChange={(e) =>
              update("originalPrice", e.target.value ? Number(e.target.value) : undefined)
            }
          />
        </Field>
        <Field label="Available stock">
          <input
            type="number"
            min="0"
            step="1"
            className="app-input"
            value={draft.stock}
            onChange={(e) => update("stock", Number(e.target.value))}
          />
        </Field>
        <Field label="Low-stock alert at">
          <input
            type="number"
            min="0"
            step="1"
            className="app-input"
            value={draft.reorderAt}
            onChange={(e) => update("reorderAt", Number(e.target.value))}
          />
        </Field>
        <Field label="Specifications">
          <input
            className="app-input"
            value={draft.specifications}
            onChange={(e) => update("specifications", e.target.value)}
            placeholder="Size, material, features"
          />
        </Field>
      </div>
      <Field label="Description">
        <textarea
          className="app-textarea"
          value={draft.description}
          onChange={(e) => update("description", e.target.value)}
          placeholder="A short description for the product record"
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
        <Field label="Product image · demo upload">
          <input
            type="file"
            accept="image/*"
            className="app-input !h-auto py-2 text-xs file:mr-3 file:rounded-md file:border-0 file:bg-muted file:px-2 file:py-1 file:text-xs"
            onChange={image}
          />
          <span className="mt-1 block text-[10px] text-muted-foreground">
            Image preview stays in this browser session only.
          </span>
        </Field>
        <div className="flex items-center gap-3">
          <div className="grid size-14 place-items-center overflow-hidden rounded-xl border border-border bg-muted text-2xl">
            {draft.imageUrl ? (
              <img src={draft.imageUrl} alt="Product preview" className="size-full object-cover" />
            ) : (
              draft.emoji
            )}
          </div>
          <Field label="Icon">
            <input
              aria-label="Product icon"
              className="app-input w-20 text-center text-xl"
              value={draft.emoji}
              onChange={(e) => update("emoji", e.target.value)}
            />
          </Field>
        </div>
      </div>
      {error && (
        <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
          {error}
        </p>
      )}
      <div className="flex flex-col-reverse justify-end gap-2 border-t border-border pt-4 sm:flex-row">
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn-primary">
          <Check size={15} />
          {submitLabel}
        </button>
      </div>
    </form>
  );
}

function ProductThumb({ product }: { product: ProductDraft }) {
  return (
    <div className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-xl border border-border bg-muted text-xl">
      {product.imageUrl ? (
        <img src={product.imageUrl} alt="" className="size-full object-cover" />
      ) : (
        product.emoji
      )}
    </div>
  );
}

function ApprovalsPage({ notify }: { notify: (message: string) => void }) {
  const { state, service } = useDemoStore();
  const [filter, setFilter] = useState("Needs review");
  const [feedbackTarget, setFeedbackTarget] = useState<{
    submission: ProductSubmission;
    status: "Needs correction" | "Rejected";
  } | null>(null);
  const [feedback, setFeedback] = useState("");
  const visible = state.submissions.filter((item) =>
    filter === "Needs review"
      ? ["Pending review", "Needs correction"].includes(item.status)
      : item.status === filter,
  );
  const approve = (submission: ProductSubmission) => {
    service.decideSubmission({
      submissionId: submission.id,
      status: "Approved",
      productId: createDemoId("P"),
      actor: "Ravi Admin",
      time: "Just now",
    });
    notify(`${submission.product.name} approved and added to the catalog.`);
  };
  const decideWithNote = (event: FormEvent) => {
    event.preventDefault();
    if (!feedback.trim() || !feedbackTarget) return;
    service.decideSubmission({
      submissionId: feedbackTarget.submission.id,
      status: feedbackTarget.status,
      productId: createDemoId("P"),
      feedback: feedback.trim(),
      actor: "Ravi Admin",
      time: "Just now",
    });
    notify(
      feedbackTarget.status === "Rejected"
        ? "Submission rejected with a reason."
        : "Correction request sent to the worker.",
    );
    setFeedbackTarget(null);
    setFeedback("");
  };
  return (
    <>
      <PageHeading
        eyebrow="PRODUCT WORKFLOW"
        title="Product submissions"
        description="Review new items sent by the store team before they join the active catalog."
        action={
          <select
            className="app-select sm:w-48"
            aria-label="Filter submissions"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option>Needs review</option>
            <option>Approved</option>
            <option>Rejected</option>
          </select>
        }
      />
      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <MiniStat
          label="Awaiting review"
          value={state.submissions.filter((item) => item.status === "Pending review").length}
        />
        <MiniStat
          label="Needs correction"
          value={state.submissions.filter((item) => item.status === "Needs correction").length}
        />
        <MiniStat
          label="Approved"
          value={state.submissions.filter((item) => item.status === "Approved").length}
        />
      </div>
      {visible.length ? (
        <div className="space-y-4">
          {visible.map((submission) => {
            const actionable = ["Pending review", "Needs correction"].includes(submission.status);
            return (
              <Card key={submission.id} className="overflow-hidden">
                <div className="flex flex-col gap-4 p-5 sm:flex-row sm:p-6">
                  <ProductThumb product={submission.product} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-semibold text-foreground">
                        {submission.product.name}
                      </h2>
                      <StatusPill>{submission.status}</StatusPill>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Submitted by {submission.submittedBy} · {submission.submittedAt}
                    </p>
                    <div className="mt-4 grid gap-3 text-xs sm:grid-cols-3">
                      <InfoItem
                        label="SKU / model"
                        value={`${submission.product.sku} · ${submission.product.model}`}
                      />
                      <InfoItem
                        label="Category / brand"
                        value={`${submission.product.category} · ${submission.product.brand}`}
                      />
                      <InfoItem
                        label="Price / stock"
                        value={`${formatCurrency(submission.product.price)} · ${submission.product.stock} units`}
                      />
                    </div>
                    <p className="mt-3 text-xs leading-5 text-muted-foreground">
                      {submission.product.description}
                    </p>
                    <p className="mt-2 text-[11px] text-muted-foreground">
                      {submission.product.specifications}
                    </p>
                    {submission.feedback && (
                      <p className="mt-3 rounded-lg bg-warning/10 px-3 py-2 text-xs text-foreground">
                        <strong>Previous feedback:</strong> {submission.feedback}
                      </p>
                    )}
                  </div>
                </div>
                {actionable && (
                  <div className="flex flex-wrap justify-end gap-2 border-t border-border bg-muted/30 px-5 py-3">
                    <button
                      className="btn-secondary"
                      onClick={() => {
                        setFeedbackTarget({ submission, status: "Needs correction" });
                        setFeedback("");
                      }}
                    >
                      Request correction
                    </button>
                    <button
                      className="btn-danger"
                      onClick={() => {
                        setFeedbackTarget({ submission, status: "Rejected" });
                        setFeedback("");
                      }}
                    >
                      Reject
                    </button>
                    <button className="btn-primary" onClick={() => approve(submission)}>
                      <Check size={15} />
                      Approve
                    </button>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="Nothing to review"
          body="There are no submissions in this view right now."
        />
      )}
      <Modal
        open={Boolean(feedbackTarget)}
        onClose={() => setFeedbackTarget(null)}
        title={feedbackTarget?.status === "Rejected" ? "Reject submission" : "Request a correction"}
      >
        <form onSubmit={decideWithNote} className="space-y-4">
          <p className="text-sm leading-6 text-muted-foreground">
            Share a clear note with {feedbackTarget?.submission.submittedBy} so they know what to do
            next.
          </p>
          <Field label="Feedback *">
            <textarea
              autoFocus
              required
              className="app-textarea"
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder={
                feedbackTarget?.status === "Rejected"
                  ? "Reason for rejection"
                  : "What should be updated?"
              }
            />
          </Field>
          <div className="flex justify-end gap-2">
            <button className="btn-secondary" type="button" onClick={() => setFeedbackTarget(null)}>
              Cancel
            </button>
            <button className="btn-primary" type="submit">
              Send feedback
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}

function InventoryPage({ actor, notify }: { actor: string; notify: (message: string) => void }) {
  const { state, service } = useDemoStore();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All stock");
  const [target, setTarget] = useState<Product | null>(null);
  const [adjustError, setAdjustError] = useState("");
  const products = state.products.filter((product) => {
    const text = `${product.name} ${product.sku} ${product.category}`
      .toLowerCase()
      .includes(query.toLowerCase());
    const status =
      filter === "All stock" ||
      (filter === "Low stock"
        ? product.stock > 0 && product.stock <= product.reorderAt
        : product.stock === 0);
    return text && status;
  });
  const low = state.products.filter(
    (item) => item.stock > 0 && item.stock <= item.reorderAt,
  ).length;
  const out = state.products.filter((item) => item.stock === 0).length;
  const adjust = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!target) return;
    const values = new FormData(event.currentTarget);
    const quantity = Number(values.get("quantity"));
    if (!Number.isInteger(quantity) || quantity === 0 || target.stock + quantity < 0) {
      setAdjustError("Enter a non-zero whole number that does not take stock below zero.");
      return;
    }
    const movementType = String(values.get("movementType")) as
      "Purchase in" | "Return" | "Damaged stock" | "Adjustment";
    service.adjustStock({
      productId: target.id,
      quantity,
      reason: String(values.get("reason")),
      user: actor,
      time: "Just now",
      movementType,
      movementId: createDemoId("MOV"),
    });
    notify(`Inventory updated for ${target.name}.`);
    setAdjustError("");
    setTarget(null);
  };
  return (
    <>
      <PageHeading
        eyebrow="STOCK CONTROL"
        title="Inventory"
        description="Keep an eye on availability, reorder points and every stock movement."
        action={
          <button
            className="btn-secondary"
            onClick={() =>
              downloadCsv("eversilver-inventory-demo.csv", [
                ["Product", "SKU", "Category", "Stock", "Reorder at", "Status"],
                ...state.products.map((item) => [
                  item.name,
                  item.sku,
                  item.category,
                  item.stock,
                  item.reorderAt,
                  item.stock === 0
                    ? "Out of stock"
                    : item.stock <= item.reorderAt
                      ? "Low stock"
                      : "Healthy",
                ]),
              ])
            }
          >
            <Download size={15} /> Export stock
          </button>
        }
      />
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <MiniStat label="Tracked items" value={state.products.length} />
        <MiniStat label="Low stock" value={low} tone="warning" />
        <MiniStat label="Out of stock" value={out} tone="destructive" />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.35fr_.65fr]">
        <Card className="overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row">
            <div className="relative min-w-0 flex-1">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <input
                className="app-input pl-9"
                placeholder="Search inventory"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <select
              className="app-select sm:w-40"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option>All stock</option>
              <option>Low stock</option>
              <option>Out of stock</option>
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="data-table min-w-[660px]">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>On hand</th>
                  <th>Reorder point</th>
                  <th>Stock health</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <ProductThumb product={product} />
                        <div>
                          <p className="font-semibold text-foreground">{product.name}</p>
                          <p className="text-[10px] text-muted-foreground">{product.sku}</p>
                        </div>
                      </div>
                    </td>
                    <td className="font-semibold text-foreground">
                      {product.stock}{" "}
                      <span className="text-[10px] font-normal text-muted-foreground">units</span>
                    </td>
                    <td className="text-xs text-muted-foreground">{product.reorderAt} units</td>
                    <td>
                      <StatusPill>
                        {product.stock === 0
                          ? "Out of stock"
                          : product.stock <= product.reorderAt
                            ? "Low stock"
                            : "Healthy"}
                      </StatusPill>
                    </td>
                    <td className="text-right">
                      <button
                        className="btn-secondary !min-h-8 !px-2.5 text-xs"
                        onClick={() => setTarget(product)}
                      >
                        <Plus size={13} />
                        Adjust
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <div className="space-y-5">
          <Card className="p-5">
            <p className="text-sm font-semibold text-foreground">Branch stock</p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              Stock in this demo is shown for one branch only. Multi-branch quantities are not
              connected.
            </p>
            <div className="mt-4 flex items-center gap-3 rounded-xl bg-muted/70 p-3">
              <span className="grid size-9 place-items-center rounded-lg bg-primary text-primary-foreground">
                <Warehouse size={16} />
              </span>
              <div className="flex-1">
                <p className="text-xs font-semibold text-foreground">Karur Main</p>
                <p className="text-[10px] text-muted-foreground">Primary demo branch</p>
              </div>
              <span className="text-xs font-semibold text-success">Active</span>
            </div>
          </Card>
          <Card className="overflow-hidden">
            <div className="border-b border-border px-5 py-4">
              <p className="text-sm font-semibold text-foreground">Recent movements</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Each change includes a reason and staff name
              </p>
            </div>
            <div className="divide-y divide-border">
              {state.movements.slice(0, 6).map((movement) => (
                <div key={movement.id} className="px-5 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-xs font-semibold text-foreground">
                      {movement.productName}
                    </p>
                    <span
                      className={`shrink-0 text-xs font-semibold ${movement.quantity > 0 ? "text-success" : "text-destructive"}`}
                    >
                      {movement.quantity > 0 ? "+" : ""}
                      {movement.quantity}
                    </span>
                  </div>
                  <div className="mt-1 flex justify-between gap-2 text-[10px] text-muted-foreground">
                    <span className="truncate">
                      {movement.type} · {movement.user}
                    </span>
                    <span className="shrink-0">{movement.time}</span>
                  </div>
                  <p className="mt-1 truncate text-[10px] text-muted-foreground">
                    {movement.reason}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
      <Modal
        open={Boolean(target)}
        onClose={() => {
          setTarget(null);
          setAdjustError("");
        }}
        title={`Adjust ${target?.name ?? "stock"}`}
      >
        <form className="space-y-4" onSubmit={adjust}>
          <p className="rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
            Current stock: <strong className="text-foreground">{target?.stock ?? 0}</strong> units.
            Negative stock is blocked in this demo.
          </p>
          <Field label="Movement type">
            <select name="movementType" className="app-select">
              <option>Purchase in</option>
              <option>Return</option>
              <option>Damaged stock</option>
              <option>Adjustment</option>
            </select>
          </Field>
          <Field label="Quantity change · use minus for stock-out">
            <input
              required
              name="quantity"
              type="number"
              step="1"
              className="app-input"
              placeholder="e.g. 8 or -2"
            />
          </Field>
          <Field label="Reason">
            <input
              required
              name="reason"
              className="app-input"
              placeholder="Supplier invoice, damage note…"
            />
          </Field>
          {adjustError && (
            <p role="alert" className="text-xs text-destructive">
              {adjustError}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setTarget(null);
                setAdjustError("");
              }}
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Save movement
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}

function MiniStat({
  label,
  value,
  tone = "accent",
}: {
  label: string;
  value: string | number;
  tone?: "accent" | "success" | "warning" | "destructive";
}) {
  return (
    <Card className="p-4">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className={`mt-2 text-2xl font-semibold tracking-tight text-${tone}`}>{value}</p>
    </Card>
  );
}

function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="grid min-h-44 place-items-center rounded-2xl border border-dashed border-border bg-card px-5 py-8 text-center">
      <div>
        <div className="mx-auto grid size-11 place-items-center rounded-xl bg-muted text-muted-foreground">
          <Package size={19} />
        </div>
        <h2 className="mt-3 text-sm font-semibold text-foreground">{title}</h2>
        <p className="mt-1 max-w-sm text-xs leading-5 text-muted-foreground">{body}</p>
      </div>
    </div>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-lg bg-muted/60 px-3 py-2">
      <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 break-words text-xs font-medium text-foreground">{value}</p>
    </div>
  );
}

const orderStatuses: DemoOrder["status"][] = [
  "Pending confirmation",
  "Confirmed",
  "Processing",
  "Packed",
  "Out for delivery",
  "Ready for pickup",
  "Delivered",
  "Collected",
  "Cancelled",
];

function workerOrderStatuses(order: DemoOrder): DemoOrder["status"][] {
  const nextStatus: Partial<Record<DemoOrder["status"], DemoOrder["status"]>> = {
    "Pending confirmation": "Confirmed",
    Confirmed: "Processing",
    Processing: "Packed",
    Packed: order.fulfilment === "Delivery" ? "Out for delivery" : "Ready for pickup",
    "Out for delivery": "Delivered",
    "Ready for pickup": "Collected",
  };
  return [order.status, ...(nextStatus[order.status] ? [nextStatus[order.status]!] : [])];
}

function OrdersPage({
  role,
  actor,
  notify,
}: {
  role: DemoRole;
  actor: string;
  notify: (message: string) => void;
}) {
  const { state, service } = useDemoStore();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All orders");
  const [selected, setSelected] = useState<DemoOrder | null>(null);
  const isAdmin = role === "admin";
  const visible = state.orders.filter((order) => {
    const assigned = isAdmin || order.assignedTo === actor;
    const searchable =
      `${order.id} ${order.customer} ${order.phone} ${order.items} ${order.address}`
        .toLowerCase()
        .includes(query.toLowerCase());
    return assigned && searchable && (filter === "All orders" || order.status === filter);
  });
  const updateStatus = (order: DemoOrder, status: DemoOrder["status"]) => {
    service.updateOrder({ orderId: order.id, status });
    notify(`${order.id} updated to ${status.toLowerCase()}.`);
  };
  const assign = (order: DemoOrder, assignedTo: string) => {
    service.updateOrder({ orderId: order.id, status: order.status, assignedTo });
    notify(`${order.id} assigned to ${assignedTo}.`);
  };
  return (
    <>
      <PageHeading
        eyebrow={isAdmin ? "FULFILMENT" : "YOUR TASKS"}
        title={isAdmin ? "Customer orders" : "Assigned orders"}
        description={
          isAdmin
            ? "Review customer details, track fulfilment and assign work to your team."
            : "Only orders assigned to you appear here. Move each order through its next fulfilment step."
        }
        action={
          isAdmin ? (
            <button
              className="btn-secondary"
              onClick={() =>
                downloadCsv("eversilver-orders-demo.csv", [
                  ["Order", "Customer", "Items", "Total", "Status", "Fulfilment", "Assigned to"],
                  ...visible.map((order) => [
                    order.id,
                    order.customer,
                    order.items,
                    order.total,
                    order.status,
                    order.fulfilment,
                    order.assignedTo,
                  ]),
                ])
              }
            >
              <Download size={15} /> Export orders
            </button>
          ) : undefined
        }
      />
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <MiniStat label={isAdmin ? "Visible orders" : "Assigned orders"} value={visible.length} />
        <MiniStat
          label="Awaiting confirmation"
          value={visible.filter((order) => order.status === "Pending confirmation").length}
          tone="warning"
        />
        <MiniStat
          label="Completed"
          value={
            visible.filter((order) => ["Delivered", "Collected"].includes(order.status)).length
          }
          tone="success"
        />
      </div>
      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center">
          <div className="relative min-w-0 flex-1">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <input
              className="app-input pl-9"
              aria-label="Search orders"
              placeholder="Search order, customer or item"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <select
            className="app-select sm:w-56"
            aria-label="Filter order status"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option>All orders</option>
            {orderStatuses.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
        </div>
        {visible.length ? (
          <div className="overflow-x-auto">
            <table className="data-table min-w-[850px]">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  {isAdmin && <th>Assigned to</th>}
                  <th className="text-right">Details</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <p className="font-semibold text-foreground">{order.id}</p>
                      <p className="mt-1 text-[10px] text-muted-foreground">{order.placedAt}</p>
                    </td>
                    <td>
                      <p className="font-medium text-foreground">{order.customer}</p>
                      <p className="mt-1 text-[10px] text-muted-foreground">{order.phone}</p>
                    </td>
                    <td className="max-w-56 truncate text-xs text-muted-foreground">
                      {order.items}
                    </td>
                    <td className="font-semibold text-foreground">{formatCurrency(order.total)}</td>
                    <td>
                      <select
                        className="app-select min-w-40 !py-1.5 text-xs"
                        aria-label={`Update status for ${order.id}`}
                        value={order.status}
                        onChange={(event) =>
                          updateStatus(order, event.target.value as DemoOrder["status"])
                        }
                      >
                        {(isAdmin ? orderStatuses : workerOrderStatuses(order)).map((status) => (
                          <option key={status}>{status}</option>
                        ))}
                      </select>
                    </td>
                    {isAdmin && (
                      <td>
                        <select
                          className="app-select min-w-36 !py-1.5 text-xs"
                          aria-label={`Assign ${order.id}`}
                          value={order.assignedTo}
                          onChange={(event) => assign(order, event.target.value)}
                        >
                          {state.workers.map((worker) => (
                            <option key={worker.id} value={worker.name}>
                              {worker.name}
                              {worker.active ? "" : " · inactive"}
                            </option>
                          ))}
                        </select>
                      </td>
                    )}
                    <td className="text-right">
                      <button
                        className="btn-quiet !min-h-8 !px-2 text-xs"
                        onClick={() => setSelected(order)}
                      >
                        View details <ArrowRight size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-4">
            <EmptyState
              title="No matching orders"
              body={
                isAdmin
                  ? "Try a different search or status filter."
                  : "You have no orders matching this view."
              }
            />
          </div>
        )}
      </Card>
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={`Order ${selected?.id ?? "details"}`}
      >
        <div className="space-y-4">
          {selected && (
            <>
              <div className="flex items-center justify-between gap-3">
                <StatusPill>{selected.status}</StatusPill>
                <span className="text-xs text-muted-foreground">{selected.placedAt}</span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <InfoItem label="Customer" value={selected.customer} />
                <InfoItem label="Phone" value={selected.phone} />
                <InfoItem label="Fulfilment" value={selected.fulfilment} />
                <InfoItem label="Assigned worker" value={selected.assignedTo} />
              </div>
              <InfoItem label="Items" value={selected.items} />
              <InfoItem
                label={selected.fulfilment === "Delivery" ? "Delivery address" : "Pickup location"}
                value={selected.address}
              />
              <div className="flex items-center justify-between rounded-xl bg-muted/60 px-4 py-3">
                <span className="text-sm font-medium text-foreground">Order total</span>
                <strong className="text-base text-foreground">
                  {formatCurrency(selected.total)}
                </strong>
              </div>
              <div className="flex justify-end">
                <button className="btn-secondary" onClick={() => setSelected(null)}>
                  Close
                </button>
              </div>
            </>
          )}
        </div>
      </Modal>
    </>
  );
}

function ReservationsPage({ notify }: { notify: (message: string) => void }) {
  const { state, service } = useDemoStore();
  const [filter, setFilter] = useState("All reservations");
  const [selected, setSelected] = useState<DemoReservation | null>(null);
  const statuses: ReservationStatus[] = ["Reserved", "Ready for pickup", "Completed", "Cancelled"];
  const visible = state.reservations.filter(
    (reservation) => filter === "All reservations" || reservation.status === filter,
  );
  const changeStatus = (reservation: DemoReservation, status: ReservationStatus) => {
    service.updateReservation(reservation.id, status);
    notify(`${reservation.id} updated to ${status.toLowerCase()}.`);
  };
  return (
    <>
      <PageHeading
        eyebrow="CUSTOMER HOLDS"
        title="Reservations"
        description="Track held items, pickup deadlines and the staff member responsible."
        action={
          <select
            className="app-select sm:w-48"
            aria-label="Filter reservations"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option>All reservations</option>
            {statuses.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
        }
      />
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <MiniStat label="All reservations" value={state.reservations.length} />
        <MiniStat
          label="Awaiting pickup"
          value={
            state.reservations.filter((item) =>
              ["Reserved", "Ready for pickup"].includes(item.status),
            ).length
          }
          tone="warning"
        />
        <MiniStat
          label="Completed"
          value={state.reservations.filter((item) => item.status === "Completed").length}
          tone="success"
        />
      </div>
      <Card className="overflow-hidden">
        {visible.length ? (
          <div className="overflow-x-auto">
            <table className="data-table min-w-[760px]">
              <thead>
                <tr>
                  <th>Reservation</th>
                  <th>Customer</th>
                  <th>Product</th>
                  <th>Quantity</th>
                  <th>Pickup deadline</th>
                  <th>Status</th>
                  <th className="text-right">Details</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((reservation) => (
                  <tr key={reservation.id}>
                    <td className="font-semibold text-foreground">{reservation.id}</td>
                    <td>
                      <p className="font-medium text-foreground">{reservation.customer}</p>
                      <p className="mt-1 text-[10px] text-muted-foreground">{reservation.phone}</p>
                    </td>
                    <td className="text-xs text-foreground">{reservation.product}</td>
                    <td className="text-xs text-foreground">{reservation.quantity}</td>
                    <td className="text-xs text-muted-foreground">{reservation.expires}</td>
                    <td>
                      <select
                        className="app-select min-w-40 !py-1.5 text-xs"
                        aria-label={`Update ${reservation.id}`}
                        value={reservation.status}
                        onChange={(event) =>
                          changeStatus(reservation, event.target.value as ReservationStatus)
                        }
                      >
                        {statuses.map((status) => (
                          <option key={status}>{status}</option>
                        ))}
                      </select>
                    </td>
                    <td className="text-right">
                      <button
                        className="btn-quiet !min-h-8 !px-2 text-xs"
                        onClick={() => setSelected(reservation)}
                      >
                        Details <ArrowRight size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-4">
            <EmptyState
              title="No reservations in this view"
              body="Choose another status to see more reservations."
            />
          </div>
        )}
      </Card>
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={`Reservation ${selected?.id ?? "details"}`}
      >
        <div className="space-y-4">
          {selected && (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <InfoItem label="Customer" value={selected.customer} />
                <InfoItem label="Phone" value={selected.phone} />
                <InfoItem label="Product" value={selected.product} />
                <InfoItem label="Quantity" value={String(selected.quantity)} />
                <InfoItem label="Pickup deadline" value={selected.expires} />
                <InfoItem label="Assigned worker" value={selected.assignedTo} />
              </div>
              <div className="flex justify-end">
                <button className="btn-secondary" onClick={() => setSelected(null)}>
                  Close
                </button>
              </div>
            </>
          )}
        </div>
      </Modal>
    </>
  );
}

function workerInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function WorkersPage({ notify }: { notify: (message: string) => void }) {
  const { state, service } = useDemoStore();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<DemoWorker | null>(null);
  const saveWorker = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const name = String(values.get("name")).trim();
    const email = String(values.get("email")).trim();
    const branch = String(values.get("branch")).trim() || "Karur Main";
    if (!name || !email) return;
    const worker: DemoWorker = {
      id: editing?.id ?? createDemoId("WK"),
      name,
      email,
      branch,
      active: values.get("active") === "on",
      initials: workerInitials(name),
      todaySales: editing?.todaySales ?? 0,
    };
    if (editing) service.updateWorker(worker);
    else service.addWorker(worker);
    notify(editing ? `${name}'s worker details updated.` : `${name} added to the demo team.`);
    setOpen(false);
    setEditing(null);
  };
  return (
    <>
      <PageHeading
        eyebrow="TEAM"
        title="Workers"
        description="Manage demo staff profiles, branch assignments and active status."
        action={
          <button
            className="btn-primary"
            onClick={() => {
              setEditing(null);
              setOpen(true);
            }}
          >
            <Plus size={16} /> Add worker
          </button>
        }
      />
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <MiniStat label="Team members" value={state.workers.length} />
        <MiniStat
          label="Active workers"
          value={state.workers.filter((worker) => worker.active).length}
          tone="success"
        />
        <MiniStat
          label="Today's counter sales"
          value={formatCurrency(state.workers.reduce((sum, worker) => sum + worker.todaySales, 0))}
        />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {state.workers.map((worker) => {
          const activity = state.activities
            .filter((item) => item.detail.includes(worker.name))
            .slice(0, 2);
          return (
            <Card key={worker.id} className="p-5">
              <div className="flex items-start gap-4">
                <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary text-sm font-semibold text-primary-foreground">
                  {worker.initials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold text-foreground">{worker.name}</h2>
                    <StatusPill>{worker.active ? "Active" : "Inactive"}</StatusPill>
                  </div>
                  <p className="mt-1 truncate text-xs text-muted-foreground">{worker.email}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{worker.branch}</p>
                </div>
                <button
                  className="btn-quiet !min-h-8 !px-2 text-xs"
                  onClick={() => {
                    setEditing(worker);
                    setOpen(true);
                  }}
                >
                  Edit
                </button>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-muted/60 p-3">
                  <p className="text-[10px] text-muted-foreground">Today's sales</p>
                  <p className="mt-1 text-sm font-semibold text-foreground">
                    {formatCurrency(worker.todaySales)}
                  </p>
                </div>
                <div className="rounded-xl bg-muted/60 p-3">
                  <p className="text-[10px] text-muted-foreground">Recent activity</p>
                  <p className="mt-1 truncate text-xs font-medium text-foreground">
                    {activity[0]?.title ?? "No recent activity"}
                  </p>
                </div>
              </div>
              <div className="mt-4 flex justify-end">
                <button
                  className={worker.active ? "btn-secondary" : "btn-primary"}
                  onClick={() => {
                    service.toggleWorker(worker.id);
                    notify(
                      `${worker.name} ${worker.active ? "deactivated" : "activated"} in the demo team.`,
                    );
                  }}
                >
                  {worker.active ? "Deactivate" : "Activate"}
                </button>
              </div>
            </Card>
          );
        })}
      </div>
      <Modal
        open={open}
        onClose={() => {
          setOpen(false);
          setEditing(null);
        }}
        title={editing ? "Edit worker" : "Add worker"}
      >
        <form className="space-y-4" onSubmit={saveWorker}>
          <Field label="Full name *">
            <input
              required
              name="name"
              className="app-input"
              defaultValue={editing?.name ?? ""}
              placeholder="Worker name"
            />
          </Field>
          <Field label="Email *">
            <input
              required
              type="email"
              name="email"
              className="app-input"
              defaultValue={editing?.email ?? ""}
              placeholder="name@example.demo"
            />
          </Field>
          <Field label="Branch">
            <input
              name="branch"
              className="app-input"
              defaultValue={editing?.branch ?? "Karur Main"}
            />
          </Field>
          <label className="flex items-center gap-2 text-xs text-foreground">
            <input
              type="checkbox"
              name="active"
              defaultChecked={editing?.active ?? true}
              className="accent-primary"
            />{" "}
            Active worker
          </label>
          <p className="rounded-lg bg-warning/10 px-3 py-2 text-xs leading-5 text-muted-foreground">
            Demo staff profiles are not accounts and do not provide real access control.
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setOpen(false);
                setEditing(null);
              }}
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              <Check size={15} />
              {editing ? "Save changes" : "Add worker"}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}

function WorkerSubmissionsPage({
  actor,
  notify,
}: {
  actor: string;
  notify: (message: string) => void;
}) {
  const { state, service } = useDemoStore();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<ProductSubmission | null>(null);
  const submissions = state.submissions.filter((submission) => submission.submittedBy === actor);
  const save = (product: ProductDraft) => {
    if (editing) {
      const { feedback: _feedback, ...submission } = editing;
      service.updateSubmission({
        ...submission,
        product,
        status: "Pending review",
        submittedAt: "Just now",
      });
      notify(`${product.name} was sent back for review.`);
    } else {
      service.submitProduct({
        id: createDemoId("SUB"),
        product,
        status: "Pending review",
        submittedBy: actor,
        submittedAt: "Just now",
      });
      notify(`${product.name} was submitted for admin review.`);
    }
    setOpen(false);
    setEditing(null);
  };
  return (
    <>
      <PageHeading
        eyebrow="PRODUCT WORKFLOW"
        title="My product submissions"
        description="Submit a product for admin review or update an item that needs changes."
        action={
          <button
            className="btn-primary"
            onClick={() => {
              setEditing(null);
              setOpen(true);
            }}
          >
            <Plus size={16} /> Submit product
          </button>
        }
      />
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <MiniStat label="My submissions" value={submissions.length} />
        <MiniStat
          label="Awaiting review"
          value={submissions.filter((item) => item.status === "Pending review").length}
          tone="warning"
        />
        <MiniStat
          label="Needs my update"
          value={
            submissions.filter((item) => ["Needs correction", "Rejected"].includes(item.status))
              .length
          }
          tone="destructive"
        />
      </div>
      {submissions.length ? (
        <div className="space-y-3">
          {submissions.map((submission) => {
            const canEdit = ["Needs correction", "Rejected"].includes(submission.status);
            return (
              <Card key={submission.id} className="p-4 sm:p-5">
                <div className="flex items-start gap-3">
                  <ProductThumb product={submission.product} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-semibold text-foreground">{submission.product.name}</h2>
                      <StatusPill>{submission.status}</StatusPill>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {submission.product.sku} · Sent {submission.submittedAt}
                    </p>
                    {submission.feedback && (
                      <p className="mt-3 rounded-lg bg-warning/10 px-3 py-2 text-xs leading-5 text-foreground">
                        Admin feedback: {submission.feedback}
                      </p>
                    )}
                  </div>
                  {canEdit && (
                    <button
                      className="btn-secondary !min-h-9 shrink-0 !px-3 text-xs"
                      onClick={() => {
                        setEditing(submission);
                        setOpen(true);
                      }}
                    >
                      <Pencil size={14} /> Update
                    </button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="No submissions yet"
          body="Use Submit product to send a new item to the admin for review."
        />
      )}
      <Modal
        open={open}
        onClose={() => {
          setOpen(false);
          setEditing(null);
        }}
        title={editing ? "Update product submission" : "Submit a product"}
        wide
      >
        <ProductForm
          initial={editing?.product ?? emptyDraft}
          onCancel={() => {
            setOpen(false);
            setEditing(null);
          }}
          onSave={save}
          submitLabel={editing ? "Resubmit for review" : "Send for review"}
        />
      </Modal>
    </>
  );
}

function SalesPage({ actor, notify }: { actor: string; notify: (message: string) => void }) {
  const { state, service } = useDemoStore();
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [payment, setPayment] = useState<DemoSale["payment"]>("Cash");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [error, setError] = useState("");
  const [lastSale, setLastSale] = useState<DemoSale | null>(null);
  const products = state.products.filter(
    (product) =>
      product.status === "active" &&
      product.stock > 0 &&
      `${product.name} ${product.sku} ${product.brand}`.toLowerCase().includes(query.toLowerCase()),
  );
  const cartRows = Object.entries(cart).flatMap(([productId, count]) => {
    const product = state.products.find((item) => item.id === productId);
    return product ? [{ product, quantity: count }] : [];
  });
  const total = cartRows.reduce((sum, row) => sum + row.product.price * row.quantity, 0);
  const itemCount = cartRows.reduce((sum, row) => sum + row.quantity, 0);
  const addItem = () => {
    const product = state.products.find((item) => item.id === selectedId);
    if (
      !product ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      (cart[product.id] ?? 0) + quantity > product.stock
    ) {
      setError("Choose a product and a whole-number quantity within the available stock.");
      return;
    }
    setCart((current) => ({ ...current, [product.id]: (current[product.id] ?? 0) + quantity }));
    setError("");
    setLastSale(null);
  };
  const removeItem = (productId: string) =>
    setCart((current) => {
      const next = { ...current };
      delete next[productId];
      return next;
    });
  const recordSale = () => {
    if (!cartRows.length || cartRows.some((row) => row.quantity > row.product.stock)) {
      setError("Add available products to the sale before recording it.");
      return;
    }
    const sale: DemoSale = {
      id: createDemoId("CS"),
      items: cartRows.map((row) => `${row.product.name} · ${row.quantity}`).join(", "),
      total,
      payment,
      recordedBy: actor,
      time: "Just now",
    };
    service.recordSale({
      sale,
      items: cartRows.map((row) => ({ productId: row.product.id, quantity: row.quantity })),
      movementIds: cartRows.map(() => createDemoId("MOV")),
    });
    setLastSale(sale);
    setCart({});
    setError("");
    notify(`Counter sale ${sale.id} recorded.`);
  };
  return (
    <>
      <PageHeading
        eyebrow="IN-STORE CHECKOUT"
        title="Counter sales"
        description="Record a simple demo sale and deduct sold quantities from available stock."
      />
      <div className="mb-5 flex items-start gap-3 rounded-xl border border-warning/25 bg-warning/5 px-4 py-3">
        <div className="mt-0.5 text-warning">
          <CircleAlert size={16} />
        </div>
        <p className="text-xs leading-5 text-muted-foreground">
          <strong className="text-foreground">Demonstration only.</strong> This is not a certified
          GST billing or point-of-sale system. No payment is processed.
        </p>
      </div>
      {lastSale && (
        <div
          role="status"
          className="mb-5 flex items-start gap-3 rounded-xl border border-success/20 bg-success/5 px-4 py-3"
        >
          <Check size={17} className="mt-0.5 text-success" />
          <p className="text-xs leading-5 text-foreground">
            Sale <strong>{lastSale.id}</strong> recorded for {formatCurrency(lastSale.total)} using{" "}
            {lastSale.payment}. Inventory was updated in this demo.
          </p>
        </div>
      )}
      <div className="grid gap-5 xl:grid-cols-[1.2fr_.8fr]">
        <Card className="p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <HandCoins size={17} className="text-accent" />
            <h2 className="text-sm font-semibold text-foreground">Add items</h2>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto_auto]">
            <Field label="Find product">
              <input
                className="app-input"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search name or SKU"
                aria-label="Search sale products"
              />
            </Field>
            <Field label="Available product">
              <select
                className="app-select sm:min-w-56"
                value={selectedId}
                onChange={(event) => setSelectedId(event.target.value)}
                aria-label="Choose product"
              >
                <option value="">Choose product</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name} · {product.stock} in stock
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Quantity">
              <input
                className="app-input w-24"
                aria-label="Sale quantity"
                type="number"
                min="1"
                step="1"
                value={quantity}
                onChange={(event) => setQuantity(Number(event.target.value))}
              />
            </Field>
          </div>
          <div className="mt-4 flex justify-end">
            <button className="btn-secondary" onClick={addItem}>
              <Plus size={15} /> Add to sale
            </button>
          </div>
          {error && (
            <p role="alert" className="mt-3 text-xs text-destructive">
              {error}
            </p>
          )}
          <div className="mt-6 border-t border-border pt-4">
            <h3 className="text-sm font-semibold text-foreground">Current sale</h3>
            {cartRows.length ? (
              <div className="mt-3 divide-y divide-border">
                {cartRows.map(({ product, quantity: count }) => (
                  <div key={product.id} className="flex items-center gap-3 py-3">
                    <ProductThumb product={product} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-foreground">
                        {product.name}
                      </p>
                      <p className="mt-1 text-[10px] text-muted-foreground">
                        {count} × {formatCurrency(product.price)} · {product.stock} available
                      </p>
                    </div>
                    <strong className="text-sm text-foreground">
                      {formatCurrency(count * product.price)}
                    </strong>
                    <button
                      className="btn-quiet !min-h-8 !px-2"
                      aria-label={`Remove ${product.name}`}
                      onClick={() => removeItem(product.id)}
                    >
                      <X size={15} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 rounded-xl bg-muted/60 px-3 py-6 text-center text-xs text-muted-foreground">
                No products added yet.
              </p>
            )}
          </div>
        </Card>
        <div className="space-y-5">
          <Card className="p-5 sm:p-6">
            <h2 className="text-sm font-semibold text-foreground">Payment summary</h2>
            <div className="mt-4 space-y-3">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Items</span>
                <span>{itemCount}</span>
              </div>
              <div className="flex justify-between border-t border-border pt-3 text-sm">
                <span className="font-semibold text-foreground">Total</span>
                <strong className="text-foreground">{formatCurrency(total)}</strong>
              </div>
              <Field label="Demo payment method">
                <select
                  className="app-select"
                  value={payment}
                  onChange={(event) => setPayment(event.target.value as DemoSale["payment"])}
                >
                  <option>Cash</option>
                  <option>Card</option>
                  <option>UPI</option>
                </select>
              </Field>
              <button
                className="btn-primary w-full"
                disabled={!cartRows.length}
                onClick={recordSale}
              >
                <Check size={16} /> Record demo sale
              </button>
            </div>
          </Card>
          <Card className="overflow-hidden">
            <div className="border-b border-border px-5 py-4">
              <p className="text-sm font-semibold text-foreground">Recent counter sales</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Sample data and sales from this session
              </p>
            </div>
            <div className="divide-y divide-border">
              {state.sales.slice(0, 5).map((sale) => (
                <div key={sale.id} className="px-5 py-3">
                  <div className="flex justify-between gap-3">
                    <p className="text-xs font-semibold text-foreground">{sale.id}</p>
                    <strong className="text-xs text-foreground">
                      {formatCurrency(sale.total)}
                    </strong>
                  </div>
                  <p className="mt-1 truncate text-[10px] text-muted-foreground">{sale.items}</p>
                  <p className="mt-1 text-[10px] text-muted-foreground">
                    {sale.payment} · {sale.recordedBy} · {sale.time}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}

function ReportsPage() {
  const { state } = useDemoStore();
  const totalSales = state.sales.reduce((sum, sale) => sum + sale.total, 0);
  const lowStock = state.products.filter(
    (product) => product.status === "active" && product.stock <= product.reorderAt,
  );
  return (
    <>
      <PageHeading
        eyebrow="STORE INSIGHTS"
        title="Reports"
        description="Quick summaries for demo sales, catalog, stock and order activity."
        action={
          <button
            className="btn-secondary"
            onClick={() =>
              downloadCsv("eversilver-sales-report-demo.csv", [
                ["Sale", "Items", "Total", "Payment", "Recorded by", "Time"],
                ...state.sales.map((sale) => [
                  sale.id,
                  sale.items,
                  sale.total,
                  sale.payment,
                  sale.recordedBy,
                  sale.time,
                ]),
              ])
            }
          >
            <Download size={15} /> Export sales
          </button>
        }
      />
      <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MiniStat
          label="Recorded counter sales"
          value={formatCurrency(totalSales)}
          tone="success"
        />
        <MiniStat label="Products in catalog" value={state.products.length} />
        <MiniStat label="Low or out of stock" value={lowStock.length} tone="warning" />
        <MiniStat label="Orders in demo" value={state.orders.length} />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.15fr_.85fr]">
        <Card className="p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-foreground">Monthly sales trend</h2>
              <p className="mt-1 text-xs text-muted-foreground">Demo figures in ₹ lakhs</p>
            </div>
            <TrendingUp size={18} className="text-accent" />
          </div>
          <div className="mt-6 flex h-56 items-end justify-between gap-3 border-b border-border pb-2">
            {demoMonthlySales.map((item) => (
              <div
                key={item.month}
                className="flex h-full flex-1 flex-col items-center justify-end gap-2"
              >
                <div className="flex w-full flex-1 items-end justify-center">
                  <div
                    className="w-9 max-w-full rounded-t-md bg-primary/85"
                    title={`${item.sales} lakh`}
                    style={{ height: `${(item.sales / 5) * 100}%` }}
                  />
                </div>
                <span className="text-[10px] text-muted-foreground">{item.month}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between text-[10px] text-muted-foreground">
            <span>All chart values are sample data</span>
            <span>Current demo month: Jun</span>
          </div>
        </Card>
        <Card className="p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-foreground">Stock needing attention</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Active products at or below reorder point
              </p>
            </div>
            <Boxes size={18} className="text-warning" />
          </div>
          <div className="mt-4 space-y-2">
            {lowStock.length ? (
              lowStock.slice(0, 7).map((product) => (
                <div
                  key={product.id}
                  className="flex items-center gap-3 rounded-xl bg-muted/60 px-3 py-2.5"
                >
                  <ProductThumb product={product} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-foreground">{product.name}</p>
                    <p className="text-[10px] text-muted-foreground">
                      Reorder at {product.reorderAt}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-semibold ${product.stock === 0 ? "text-destructive" : "text-warning"}`}
                  >
                    {product.stock} left
                  </span>
                </div>
              ))
            ) : (
              <EmptyState
                title="Stock looks healthy"
                body="No active product is currently below its reorder point."
              />
            )}
          </div>
        </Card>
      </div>
      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold text-foreground">Order summary</h2>
              <p className="mt-1 text-xs text-muted-foreground">Counts by current status</p>
            </div>
            <button
              className="btn-quiet !min-h-8 !px-2 text-xs"
              onClick={() =>
                downloadCsv("eversilver-orders-report-demo.csv", [
                  ["Order", "Customer", "Total", "Status", "Fulfilment"],
                  ...state.orders.map((order) => [
                    order.id,
                    order.customer,
                    order.total,
                    order.status,
                    order.fulfilment,
                  ]),
                ])
              }
            >
              <Download size={14} /> Export
            </button>
          </div>
          <div className="grid gap-2 p-4 sm:grid-cols-2">
            {orderStatuses
              .filter((status) => state.orders.some((order) => order.status === status))
              .map((status) => (
                <div
                  key={status}
                  className="flex items-center justify-between rounded-lg bg-muted/60 px-3 py-2"
                >
                  <span className="text-xs text-foreground">{status}</span>
                  <strong className="text-xs text-foreground">
                    {state.orders.filter((order) => order.status === status).length}
                  </strong>
                </div>
              ))}
          </div>
        </Card>
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold text-foreground">Catalog summary</h2>
              <p className="mt-1 text-xs text-muted-foreground">Export the sample stock list</p>
            </div>
            <button
              className="btn-quiet !min-h-8 !px-2 text-xs"
              onClick={() =>
                downloadCsv("eversilver-products-report-demo.csv", [
                  ["Product", "SKU", "Category", "Brand", "Price", "Stock", "Status"],
                  ...state.products.map((product) => [
                    product.name,
                    product.sku,
                    product.category,
                    product.brand,
                    product.price,
                    product.stock,
                    product.status,
                  ]),
                ])
              }
            >
              <Download size={14} /> Export
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3 p-4">
            <InfoItem
              label="Active"
              value={String(state.products.filter((product) => product.status === "active").length)}
            />
            <InfoItem
              label="Inactive"
              value={String(
                state.products.filter((product) => product.status === "inactive").length,
              )}
            />
            <InfoItem
              label="Categories"
              value={String(new Set(state.products.map((product) => product.category)).size)}
            />
            <InfoItem
              label="Total stock units"
              value={formatNumber(state.products.reduce((sum, product) => sum + product.stock, 0))}
            />
          </div>
        </Card>
      </div>
    </>
  );
}

function NotificationsPage({
  role,
  actor,
  setPage,
}: {
  role: DemoRole;
  actor: string;
  setPage: (page: PageKey) => void;
}) {
  const { state } = useDemoStore();
  const pendingSubmissions = state.submissions.filter((submission) =>
    role === "admin"
      ? submission.status === "Pending review"
      : submission.submittedBy === actor &&
        ["Needs correction", "Rejected", "Approved"].includes(submission.status),
  );
  const lowStock = state.products.filter(
    (product) => product.status === "active" && product.stock <= product.reorderAt,
  );
  const activities = state.activities.slice(0, 8);
  return (
    <>
      <PageHeading
        eyebrow="UPDATES"
        title="Notifications"
        description="A demo activity feed for orders, product reviews and inventory alerts."
      />
      <div className="grid gap-5 xl:grid-cols-[1.1fr_.9fr]">
        <Card className="overflow-hidden">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-sm font-semibold text-foreground">Recent activity</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Latest updates recorded in this demo session
            </p>
          </div>
          {activities.length ? (
            <div className="divide-y divide-border">
              {activities.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3 px-5 py-4">
                  <div className={`activity-icon activity-${activity.kind}`}>
                    {activity.kind === "order" ? (
                      <ShoppingBag size={15} />
                    ) : activity.kind === "stock" ? (
                      <Boxes size={15} />
                    ) : activity.kind === "sale" ? (
                      <HandCoins size={15} />
                    ) : activity.kind === "reservation" ? (
                      <CalendarDays size={15} />
                    ) : (
                      <Package size={15} />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-foreground">{activity.title}</p>
                    <p className="mt-1 text-xs leading-5 text-muted-foreground">
                      {activity.detail}
                    </p>
                  </div>
                  <span className="shrink-0 text-[10px] text-muted-foreground">
                    {activity.time}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-4">
              <EmptyState
                title="No recent activity"
                body="Updates appear here as you use the demo workspace."
              />
            </div>
          )}
        </Card>
        <div className="space-y-5">
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div>
                <h2 className="text-sm font-semibold text-foreground">
                  {role === "admin" ? "Submissions to review" : "Submission updates"}
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">Product review status</p>
              </div>
              <button
                className="btn-quiet !min-h-8 !px-2 text-xs"
                onClick={() => setPage("approvals")}
              >
                Open <ArrowRight size={13} />
              </button>
            </div>
            {pendingSubmissions.length ? (
              <div className="divide-y divide-border">
                {pendingSubmissions.slice(0, 5).map((submission) => (
                  <div
                    className="flex items-center justify-between gap-3 px-5 py-3"
                    key={submission.id}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-foreground">
                        {submission.product.name}
                      </p>
                      <p className="mt-1 text-[10px] text-muted-foreground">
                        {role === "admin"
                          ? `From ${submission.submittedBy}`
                          : (submission.feedback ?? submission.status)}
                      </p>
                    </div>
                    <StatusPill>{submission.status}</StatusPill>
                  </div>
                ))}
              </div>
            ) : (
              <p className="px-5 py-5 text-xs text-muted-foreground">No product review updates.</p>
            )}
          </Card>
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div>
                <h2 className="text-sm font-semibold text-foreground">Low-stock alerts</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Active products at their reorder point
                </p>
              </div>
              <button
                className="btn-quiet !min-h-8 !px-2 text-xs"
                onClick={() => setPage("inventory")}
              >
                Inventory <ArrowRight size={13} />
              </button>
            </div>
            {lowStock.slice(0, 5).map((product) => (
              <div
                className="flex items-center justify-between gap-3 border-b border-border px-5 py-3 last:border-0"
                key={product.id}
              >
                <p className="truncate text-xs font-medium text-foreground">{product.name}</p>
                <span
                  className={`shrink-0 text-xs font-semibold ${product.stock === 0 ? "text-destructive" : "text-warning"}`}
                >
                  {product.stock === 0 ? "Out of stock" : `${product.stock} left`}
                </span>
              </div>
            ))}
            {lowStock.length === 0 && (
              <p className="px-5 py-5 text-xs text-muted-foreground">No low-stock alerts.</p>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
