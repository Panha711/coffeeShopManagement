export interface AdminPublic {
  id: string;
  email: string;
  name: string | null;
  createdAt: string;
}

export interface Drink {
  id: string;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItemLine {
  id: string;
  drinkId: string;
  drinkName: string;
  quantity: number;
  size: string;
  sugar: string;
  unitPrice: number;
  lineTotal: number;
}

export interface OrderItemInput {
  drinkId: string;
  quantity: number;
  size: string;
  sugar: string;
}

export interface OrderSummary {
  id: string;
  total: number;
  status: string;
  createdAt: string;
  items: OrderItemLine[];
}

export interface CartLine {
  drinkId: string;
  name: string;
  unitPrice: number;
  quantity: number;
}

export type ReportPeriod = "today" | "week" | "month" | "year";

export type OrderListPeriod = ReportPeriod | "all";
export type OrderSort = "desc" | "asc";

export interface SalesRow {
  date: string;
  orders: number;
  revenue: number;
}

export interface BestSellerRow {
  drinkId: string;
  name: string;
  unitsSold: number;
  revenue: number;
}

export interface ReportResponse {
  period: ReportPeriod;
  from: string;
  to: string;
  totalRevenue: number;
  totalOrders: number;
  salesByDay: SalesRow[];
  bestSellers: BestSellerRow[];
}

export interface DashboardStats {
  todaySales: number;
  todayOrders: number;
  bestSellingDrink: { name: string; units: number } | null;
  monthlyRevenue: number;
}
