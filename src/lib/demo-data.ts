export type DemoRole = "admin" | "worker";
export type ProductStatus = "active" | "inactive";
export type OrderStatus =
  | "Pending confirmation"
  | "Confirmed"
  | "Processing"
  | "Packed"
  | "Out for delivery"
  | "Ready for pickup"
  | "Delivered"
  | "Collected"
  | "Cancelled";
export type ReservationStatus = "Reserved" | "Ready for pickup" | "Completed" | "Cancelled";
export type SubmissionStatus = "Pending review" | "Needs correction" | "Rejected" | "Approved";

export interface ProductDraft {
  name: string;
  sku: string;
  category: string;
  brand: string;
  model: string;
  description: string;
  specifications: string;
  price: number;
  originalPrice?: number;
  stock: number;
  reorderAt: number;
  emoji: string;
  imageUrl?: string;
}

export interface Product extends ProductDraft {
  id: string;
  status: ProductStatus;
}

export interface ProductSubmission {
  id: string;
  product: ProductDraft;
  status: SubmissionStatus;
  submittedBy: string;
  submittedAt: string;
  feedback?: string;
}

export interface DemoOrder {
  id: string;
  customer: string;
  phone: string;
  items: string;
  total: number;
  status: OrderStatus;
  fulfilment: "Delivery" | "Pickup";
  address: string;
  assignedTo: string;
  placedAt: string;
}

export interface DemoReservation {
  id: string;
  customer: string;
  phone: string;
  product: string;
  quantity: number;
  expires: string;
  status: ReservationStatus;
  assignedTo: string;
}

export interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  type:
    | "Purchase in"
    | "Online order"
    | "Physical shop sale"
    | "Reservation allocation"
    | "Reservation release"
    | "Damaged stock"
    | "Return"
    | "Adjustment";
  quantity: number;
  reason: string;
  user: string;
  time: string;
}

export interface DemoWorker {
  id: string;
  name: string;
  email: string;
  branch: string;
  active: boolean;
  initials: string;
  todaySales: number;
}

export interface DemoSale {
  id: string;
  items: string;
  total: number;
  payment: "Cash" | "Card" | "UPI";
  recordedBy: string;
  time: string;
}

export interface DemoActivity {
  id: string;
  title: string;
  detail: string;
  time: string;
  kind: "order" | "product" | "stock" | "reservation" | "sale";
}

export interface DemoState {
  role: DemoRole | null;
  products: Product[];
  submissions: ProductSubmission[];
  orders: DemoOrder[];
  reservations: DemoReservation[];
  movements: StockMovement[];
  workers: DemoWorker[];
  sales: DemoSale[];
  activities: DemoActivity[];
}

export const categories = [
  "Cookware",
  "Kitchen appliances",
  "Tableware",
  "Storage",
  "Cleaning",
  "Home essentials",
] as const;

export const brands = [
  "Hawkins",
  "Prestige",
  "Butterfly",
  "Pigeon",
  "Milton",
  "Borosil",
  "Wonderchef",
  "Philips",
] as const;

const seedProducts: Product[] = [
  {
    id: "P-1001",
    name: "Contura Pressure Cooker",
    sku: "HW-CC-05",
    category: "Cookware",
    brand: "Hawkins",
    model: "CC50",
    description: "Hard-anodised pressure cooker for everyday family meals.",
    specifications: "5 L · Hard anodised · Induction base",
    price: 4299,
    originalPrice: 4999,
    stock: 18,
    reorderAt: 6,
    emoji: "🥘",
    status: "active",
  },
  {
    id: "P-1002",
    name: "Stainless Steel Kadai",
    sku: "PR-KD-28",
    category: "Cookware",
    brand: "Prestige",
    model: "PKS 28",
    description: "Deep kadai with a sturdy glass lid.",
    specifications: "28 cm · Stainless steel · Glass lid",
    price: 1899,
    stock: 4,
    reorderAt: 8,
    emoji: "🍲",
    status: "active",
  },
  {
    id: "P-1003",
    name: "Granite Fry Pan",
    sku: "WC-GF-26",
    category: "Cookware",
    brand: "Wonderchef",
    model: "GFP26",
    description: "Non-stick granite finish pan for low-oil cooking.",
    specifications: "26 cm · PFOA-free coating · Induction ready",
    price: 1499,
    originalPrice: 1799,
    stock: 12,
    reorderAt: 5,
    emoji: "🍳",
    status: "active",
  },
  {
    id: "P-1004",
    name: "Triply Saucepan",
    sku: "PR-TS-18",
    category: "Cookware",
    brand: "Prestige",
    model: "TSP18",
    description: "Even-heating saucepan with a stay-cool handle.",
    specifications: "1.8 L · Triply steel · Gas and induction",
    price: 1299,
    stock: 0,
    reorderAt: 4,
    emoji: "🍲",
    status: "active",
  },
  {
    id: "P-1005",
    name: "Smart Pressure Cooker",
    sku: "PG-SP-03",
    category: "Cookware",
    brand: "Pigeon",
    model: "SPC 3L",
    description: "Compact aluminium cooker for small households.",
    specifications: "3 L · Aluminium · Safety valve",
    price: 1799,
    stock: 22,
    reorderAt: 6,
    emoji: "🥘",
    status: "active",
  },
  {
    id: "P-1006",
    name: "Mixer Grinder 750W",
    sku: "BF-MG-75",
    category: "Kitchen appliances",
    brand: "Butterfly",
    model: "Jet Elite",
    description: "Three-jar mixer grinder with a powerful motor.",
    specifications: "750 W · 3 stainless jars · 5-year motor warranty",
    price: 3899,
    originalPrice: 4499,
    stock: 9,
    reorderAt: 4,
    emoji: "⚙️",
    status: "active",
  },
  {
    id: "P-1007",
    name: "Air Fryer 4.2 L",
    sku: "WC-AF-42",
    category: "Kitchen appliances",
    brand: "Wonderchef",
    model: "Crimson Edge",
    description: "Digital air fryer with preset cooking modes.",
    specifications: "4.2 L · 1500 W · Digital controls",
    price: 6799,
    stock: 3,
    reorderAt: 5,
    emoji: "🍟",
    status: "active",
  },
  {
    id: "P-1008",
    name: "Pop-up Toaster",
    sku: "PH-PT-02",
    category: "Kitchen appliances",
    brand: "Philips",
    model: "HD2582",
    description: "Two-slot toaster with browning control.",
    specifications: "830 W · 8 browning levels · Reheat setting",
    price: 2299,
    stock: 14,
    reorderAt: 4,
    emoji: "🍞",
    status: "active",
  },
  {
    id: "P-1009",
    name: "Electric Kettle 1.5 L",
    sku: "PR-EK-15",
    category: "Kitchen appliances",
    brand: "Prestige",
    model: "PKOSS 1.5",
    description: "Cordless kettle with auto shut-off.",
    specifications: "1.5 L · 1500 W · Stainless steel",
    price: 1199,
    stock: 0,
    reorderAt: 5,
    emoji: "🫖",
    status: "active",
  },
  {
    id: "P-1010",
    name: "Borosilicate Dinner Set",
    sku: "BR-DS-18",
    category: "Tableware",
    brand: "Borosil",
    model: "Opal 18",
    description: "Lightweight dinner set for family dining.",
    specifications: "18 pieces · Microwave safe · Opal glass",
    price: 2499,
    stock: 7,
    reorderAt: 3,
    emoji: "🍽️",
    status: "active",
  },
  {
    id: "P-1011",
    name: "Insulated Casserole Set",
    sku: "ML-IC-03",
    category: "Tableware",
    brand: "Milton",
    model: "Clarity Set",
    description: "Three insulated casseroles for serving meals warm.",
    specifications: "3 pieces · Stainless steel inner · 1.5/2.5/3.5 L",
    price: 1899,
    stock: 11,
    reorderAt: 4,
    emoji: "🥣",
    status: "active",
  },
  {
    id: "P-1012",
    name: "Glass Water Bottle Set",
    sku: "BR-WB-06",
    category: "Tableware",
    brand: "Borosil",
    model: "Clear Sip",
    description: "Everyday borosilicate bottles with easy-grip lids.",
    specifications: "6 bottles · 1 L each · BPA-free lids",
    price: 999,
    stock: 19,
    reorderAt: 5,
    emoji: "🥛",
    status: "active",
  },
  {
    id: "P-1013",
    name: "Modular Container Set",
    sku: "ML-MC-12",
    category: "Storage",
    brand: "Milton",
    model: "Fresh Square",
    description: "Stackable containers for pantry organisation.",
    specifications: "12 pieces · Airtight lids · Food-grade",
    price: 1399,
    stock: 24,
    reorderAt: 7,
    emoji: "🫙",
    status: "active",
  },
  {
    id: "P-1014",
    name: "Steel Storage Canister",
    sku: "PR-SC-03",
    category: "Storage",
    brand: "Prestige",
    model: "StorePro",
    description: "Polished steel canisters with fitted lids.",
    specifications: "3 pieces · Stainless steel · 1/1.5/2 L",
    price: 899,
    stock: 6,
    reorderAt: 4,
    emoji: "🥫",
    status: "active",
  },
  {
    id: "P-1015",
    name: "Vacuum Flask 1 L",
    sku: "ML-VF-10",
    category: "Storage",
    brand: "Milton",
    model: "Thermosteel",
    description: "Double-wall flask designed to retain temperature.",
    specifications: "1 L · Stainless steel · Leak-proof",
    price: 1199,
    stock: 16,
    reorderAt: 5,
    emoji: "🧴",
    status: "active",
  },
  {
    id: "P-1016",
    name: "Spin Mop Complete Set",
    sku: "PG-SM-01",
    category: "Cleaning",
    brand: "Pigeon",
    model: "CleanPro",
    description: "Hands-free spin mop with a rotating bucket.",
    specifications: "Microfiber head · 360° spin · 2 refill heads",
    price: 1599,
    stock: 5,
    reorderAt: 6,
    emoji: "🧹",
    status: "active",
  },
  {
    id: "P-1017",
    name: "Handheld Garment Steamer",
    sku: "PH-GS-10",
    category: "Cleaning",
    brand: "Philips",
    model: "SteamGo",
    description: "Quick-refresh steamer for daily garments.",
    specifications: "1000 W · 70 ml tank · Ready in 45 seconds",
    price: 2999,
    stock: 8,
    reorderAt: 3,
    emoji: "✨",
    status: "active",
  },
  {
    id: "P-1018",
    name: "Microfiber Cleaning Set",
    sku: "PG-MC-05",
    category: "Cleaning",
    brand: "Pigeon",
    model: "Shine Kit",
    description: "Reusable cloth set for kitchen and home surfaces.",
    specifications: "5 cloths · Lint-free · Machine washable",
    price: 349,
    stock: 31,
    reorderAt: 10,
    emoji: "🧽",
    status: "active",
  },
  {
    id: "P-1019",
    name: "Digital Kitchen Scale",
    sku: "WC-KS-05",
    category: "Home essentials",
    brand: "Wonderchef",
    model: "NutriScale",
    description: "Compact scale for accurate everyday measurements.",
    specifications: "5 kg capacity · Tare function · LCD display",
    price: 899,
    stock: 2,
    reorderAt: 4,
    emoji: "⚖️",
    status: "inactive",
  },
  {
    id: "P-1020",
    name: "Glass Lunch Box",
    sku: "BR-LB-08",
    category: "Home essentials",
    brand: "Borosil",
    model: "MealMate",
    description: "Portable glass lunch box with secure lid.",
    specifications: "800 ml · Borosilicate glass · Microwave safe",
    price: 649,
    stock: 0,
    reorderAt: 5,
    emoji: "🍱",
    status: "inactive",
  },
];

export const initialDemoState: DemoState = {
  role: null,
  products: seedProducts,
  submissions: [
    {
      id: "SUB-2401",
      product: {
        name: "Copper Bottom Milk Pot",
        sku: "SUB-CP-01",
        category: "Cookware",
        brand: "Prestige",
        model: "CPM 1.5",
        description: "Small milk pot with a copper bottom for even heating.",
        specifications: "1.5 L · Copper base · Long handle",
        price: 799,
        stock: 8,
        reorderAt: 3,
        emoji: "🥛",
      },
      status: "Pending review",
      submittedBy: "Arun Kumar",
      submittedAt: "Today, 9:42 AM",
    },
    {
      id: "SUB-2402",
      product: {
        name: "Lunch Carrier 3 Tier",
        sku: "SUB-LC-03",
        category: "Storage",
        brand: "Milton",
        model: "Tiffin Plus",
        description: "Insulated three-tier lunch carrier for travel.",
        specifications: "3 tiers · 900 ml each · Carry handle",
        price: 1199,
        stock: 5,
        reorderAt: 3,
        emoji: "🍱",
      },
      status: "Pending review",
      submittedBy: "Meena R",
      submittedAt: "Today, 10:18 AM",
    },
    {
      id: "SUB-2403",
      product: {
        name: "Stainless Serving Spoon Set",
        sku: "SUB-SS-06",
        category: "Tableware",
        brand: "Borosil",
        model: "Serve 6",
        description: "Six-piece serving spoon set.",
        specifications: "6 pieces · Stainless steel",
        price: 499,
        stock: 7,
        reorderAt: 3,
        emoji: "🥄",
      },
      status: "Needs correction",
      submittedBy: "Meena R",
      submittedAt: "Yesterday, 4:12 PM",
      feedback: "Please add the item dimensions and a clear front photo.",
    },
  ],
  orders: [
    {
      id: "ORD-2841",
      customer: "Kavitha S",
      phone: "+91 98421 11042",
      items: "Mixer Grinder 750W · 1",
      total: 3899,
      status: "Pending confirmation",
      fulfilment: "Delivery",
      address: "Gandhigramam, Karur",
      assignedTo: "Arun Kumar",
      placedAt: "Today, 10:42 AM",
    },
    {
      id: "ORD-2840",
      customer: "Prakash N",
      phone: "+91 94432 28819",
      items: "Contura Pressure Cooker · 1",
      total: 4299,
      status: "Processing",
      fulfilment: "Pickup",
      address: "Store pickup · Karur",
      assignedTo: "Meena R",
      placedAt: "Today, 10:06 AM",
    },
    {
      id: "ORD-2839",
      customer: "S. Malathi",
      phone: "+91 98943 52188",
      items: "Dinner Set · 1, Glass Bottle Set · 1",
      total: 3498,
      status: "Packed",
      fulfilment: "Delivery",
      address: "Thanthonimalai, Karur",
      assignedTo: "Arun Kumar",
      placedAt: "Today, 9:20 AM",
    },
    {
      id: "ORD-2838",
      customer: "Vijay Anand",
      phone: "+91 97877 45201",
      items: "Air Fryer 4.2 L · 1",
      total: 6799,
      status: "Out for delivery",
      fulfilment: "Delivery",
      address: "Vaiyapuri Nagar, Karur",
      assignedTo: "Arun Kumar",
      placedAt: "Yesterday, 6:32 PM",
    },
    {
      id: "ORD-2837",
      customer: "Deepa R",
      phone: "+91 99422 78788",
      items: "Modular Container Set · 2",
      total: 2798,
      status: "Ready for pickup",
      fulfilment: "Pickup",
      address: "Store pickup · Karur",
      assignedTo: "Meena R",
      placedAt: "Yesterday, 4:50 PM",
    },
    {
      id: "ORD-2836",
      customer: "Ramesh B",
      phone: "+91 97900 63951",
      items: "Spin Mop Complete Set · 1",
      total: 1599,
      status: "Confirmed",
      fulfilment: "Delivery",
      address: "Vengamedu, Karur",
      assignedTo: "Meena R",
      placedAt: "Yesterday, 2:14 PM",
    },
    {
      id: "ORD-2835",
      customer: "Nithya P",
      phone: "+91 98423 62011",
      items: "Electric Kettle 1.5 L · 1",
      total: 1199,
      status: "Delivered",
      fulfilment: "Delivery",
      address: "Jawahar Bazaar, Karur",
      assignedTo: "Arun Kumar",
      placedAt: "Yesterday, 11:08 AM",
    },
  ],
  reservations: [
    {
      id: "RSV-096",
      customer: "S. Lakshmi",
      phone: "+91 98422 44093",
      product: "Contura Pressure Cooker",
      quantity: 1,
      expires: "Today, 6:00 PM",
      status: "Reserved",
      assignedTo: "Meena R",
    },
    {
      id: "RSV-095",
      customer: "Karthik M",
      phone: "+91 94433 08271",
      product: "Electric Kettle 1.5 L",
      quantity: 1,
      expires: "Today, 4:30 PM",
      status: "Ready for pickup",
      assignedTo: "Arun Kumar",
    },
    {
      id: "RSV-094",
      customer: "V. Geetha",
      phone: "+91 97888 19200",
      product: "Glass Water Bottle Set",
      quantity: 2,
      expires: "Tomorrow, 12:00 PM",
      status: "Reserved",
      assignedTo: "Meena R",
    },
    {
      id: "RSV-093",
      customer: "Suresh P",
      phone: "+91 99440 18005",
      product: "Granite Fry Pan",
      quantity: 1,
      expires: "Tomorrow, 5:00 PM",
      status: "Completed",
      assignedTo: "Arun Kumar",
    },
    {
      id: "RSV-092",
      customer: "Malarvizhi K",
      phone: "+91 96002 57720",
      product: "Borosilicate Dinner Set",
      quantity: 1,
      expires: "Yesterday, 6:00 PM",
      status: "Cancelled",
      assignedTo: "Meena R",
    },
  ],
  movements: [
    {
      id: "MOV-601",
      productId: "P-1002",
      productName: "Stainless Steel Kadai",
      type: "Physical shop sale",
      quantity: -2,
      reason: "Counter sale #CS-881",
      user: "Meena R",
      time: "Today, 10:28 AM",
    },
    {
      id: "MOV-600",
      productId: "P-1006",
      productName: "Mixer Grinder 750W",
      type: "Purchase in",
      quantity: 8,
      reason: "Supplier invoice #INV-2418",
      user: "Ravi Admin",
      time: "Today, 9:05 AM",
    },
    {
      id: "MOV-599",
      productId: "P-1016",
      productName: "Spin Mop Complete Set",
      type: "Online order",
      quantity: -1,
      reason: "Order ORD-2836",
      user: "Arun Kumar",
      time: "Yesterday, 5:20 PM",
    },
    {
      id: "MOV-598",
      productId: "P-1012",
      productName: "Glass Water Bottle Set",
      type: "Reservation allocation",
      quantity: -2,
      reason: "Reservation RSV-094",
      user: "Meena R",
      time: "Yesterday, 3:42 PM",
    },
    {
      id: "MOV-597",
      productId: "P-1007",
      productName: "Air Fryer 4.2 L",
      type: "Return",
      quantity: 1,
      reason: "Customer return · packaging intact",
      user: "Arun Kumar",
      time: "Yesterday, 2:12 PM",
    },
    {
      id: "MOV-596",
      productId: "P-1014",
      productName: "Steel Storage Canister",
      type: "Damaged stock",
      quantity: -1,
      reason: "Dent found during shelf check",
      user: "Ravi Admin",
      time: "Yesterday, 11:30 AM",
    },
  ],
  workers: [
    {
      id: "WK-01",
      name: "Arun Kumar",
      email: "arun@eversilvermarts.demo",
      branch: "Karur Main",
      active: true,
      initials: "AK",
      todaySales: 12450,
    },
    {
      id: "WK-02",
      name: "Meena R",
      email: "meena@eversilvermarts.demo",
      branch: "Karur Main",
      active: true,
      initials: "MR",
      todaySales: 8750,
    },
  ],
  sales: [
    {
      id: "CS-884",
      items: "Glass Water Bottle Set · 1",
      total: 999,
      payment: "UPI",
      recordedBy: "Meena R",
      time: "Today, 10:28 AM",
    },
    {
      id: "CS-883",
      items: "Spin Mop Complete Set · 1",
      total: 1599,
      payment: "Cash",
      recordedBy: "Arun Kumar",
      time: "Today, 9:54 AM",
    },
    {
      id: "CS-882",
      items: "Contura Pressure Cooker · 1",
      total: 4299,
      payment: "Card",
      recordedBy: "Meena R",
      time: "Today, 9:14 AM",
    },
  ],
  activities: [
    {
      id: "ACT-1",
      title: "New order received",
      detail: "ORD-2841 · Kavitha S",
      time: "10:42 AM",
      kind: "order",
    },
    {
      id: "ACT-2",
      title: "Product submitted for review",
      detail: "Copper Bottom Milk Pot · Arun Kumar",
      time: "9:42 AM",
      kind: "product",
    },
    {
      id: "ACT-3",
      title: "Stock received",
      detail: "Mixer Grinder 750W · +8 units",
      time: "9:05 AM",
      kind: "stock",
    },
    {
      id: "ACT-4",
      title: "Reservation ready for pickup",
      detail: "RSV-095 · Karthik M",
      time: "Yesterday",
      kind: "reservation",
    },
  ],
};

export const demoSalesChart = [
  { day: "Mon", online: 18200, store: 12400 },
  { day: "Tue", online: 22100, store: 15700 },
  { day: "Wed", online: 19400, store: 18200 },
  { day: "Thu", online: 28600, store: 20300 },
  { day: "Fri", online: 24800, store: 21700 },
  { day: "Sat", online: 32100, store: 26900 },
  { day: "Sun", online: 28900, store: 23800 },
];

export const demoMonthlySales = [
  { month: "Jan", sales: 3.2 },
  { month: "Feb", sales: 3.6 },
  { month: "Mar", sales: 3.4 },
  { month: "Apr", sales: 4.1 },
  { month: "May", sales: 4.4 },
  { month: "Jun", sales: 4.7 },
];

export function createDemoId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 900 + 100)}`;
}
