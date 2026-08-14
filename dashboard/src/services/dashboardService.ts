// src/services/dashboardService.ts

// Mock service for dashboard data aggregation. In a real implementation, this would call backend APIs.

export interface KPIStats {
  totalRevenue: number;
  totalOrders: number;
  totalCustomers: number;
  pendingOrders: number;
  totalRefunds: number;
}

export interface TimeSeriesPoint {
  date: string; // ISO date string
  value: number;
}

export interface CategorySales {
  category: string;
  sales: number;
}

export interface PaymentMethodStat {
  method: string;
  amount: number;
}

export interface OrderRecord {
  id: string;
  customerName: string;
  total: number;
  status: string;
  createdAt: string;
}

export interface PaymentRecord {
  id: string;
  orderId: string;
  amount: number;
  method: string;
  status: string;
  createdAt: string;
}

// Helper to simulate network latency
const simulateDelay = <T>(data: T, ms = 400): Promise<T> =>
  new Promise(resolve => setTimeout(() => resolve(data), ms));

// Mock data generation (could be replaced with imports from existing mock data files)
const mockKPI: KPIStats = {
  totalRevenue: 125480,
  totalOrders: 842,
  totalCustomers: 317,
  pendingOrders: 23,
  totalRefunds: 5400,
};

const mockRevenueSeries: TimeSeriesPoint[] = Array.from({ length: 12 }, (_, i) => ({
  date: new Date(2023, i, 1).toISOString().split('T')[0],
  value: Math.round(8000 + Math.random() * 4000),
}));

const mockOrdersTrend: TimeSeriesPoint[] = Array.from({ length: 12 }, (_, i) => ({
  date: new Date(2023, i, 1).toISOString().split('T')[0],
  value: Math.round(60 + Math.random() * 40),
}));

const mockCategorySales: CategorySales[] = [
  { category: 'Burgers', sales: 34000 },
  { category: 'Salads', sales: 21000 },
  { category: 'Drinks', sales: 15000 },
  { category: 'Desserts', sales: 12000 },
];

const mockPaymentMethods: PaymentMethodStat[] = [
  { method: 'Credit Card', amount: 75000 },
  { method: 'Cash', amount: 30000 },
  { method: 'Mobile Pay', amount: 20480 },
];

const mockRecentOrders: OrderRecord[] = [
  {
    id: 'ORD-1001',
    customerName: 'Alice Johnson',
    total: 58.99,
    status: 'Completed',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'ORD-1002',
    customerName: 'Bob Smith',
    total: 34.5,
    status: 'Pending',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'ORD-1003',
    customerName: 'Carla Diaz',
    total: 112.0,
    status: 'Completed',
    createdAt: new Date().toISOString(),
  },
];

const mockRecentPayments: PaymentRecord[] = [
  {
    id: 'PAY-2001',
    orderId: 'ORD-1001',
    amount: 58.99,
    method: 'Credit Card',
    status: 'Success',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'PAY-2002',
    orderId: 'ORD-1002',
    amount: 34.5,
    method: 'Cash',
    status: 'Pending',
    createdAt: new Date().toISOString(),
  },
];

export const fetchKPIStats = async (): Promise<KPIStats> => {
  return simulateDelay(mockKPI);
};

export const fetchRevenueSeries = async (): Promise<TimeSeriesPoint[]> => {
  return simulateDelay(mockRevenueSeries);
};

export const fetchOrdersTrend = async (): Promise<TimeSeriesPoint[]> => {
  return simulateDelay(mockOrdersTrend);
};

export const fetchCategorySales = async (): Promise<CategorySales[]> => {
  return simulateDelay(mockCategorySales);
};

export const fetchPaymentMethodStats = async (): Promise<PaymentMethodStat[]> => {
  return simulateDelay(mockPaymentMethods);
};

export const fetchRecentOrders = async (): Promise<OrderRecord[]> => {
  return simulateDelay(mockRecentOrders);
};

export const fetchRecentPayments = async (): Promise<PaymentRecord[]> => {
  return simulateDelay(mockRecentPayments);
};
