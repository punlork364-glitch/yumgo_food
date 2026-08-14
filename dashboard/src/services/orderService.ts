// src/services/orderService.ts
// Connects to the real FastAPI backend — all operations are persisted to the database.

import { apiGet, apiPost, apiPut, apiPatch, apiDelete } from '../api/client';

// ─── Types ────────────────────────────────────────────────────────────────────

/** Backend status enum values */
export type OrderStatusValue =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'ready'
  | 'served'
  | 'completed'
  | 'cancelled';

export interface OrderItem {
  id: string;
  menu_item_id: string;
  menu_item_name: string | null;
  quantity: number;
  unit_price_cents: number;
  options: Record<string, any> | null;
}

/** Normalized order as used by the dashboard UI */
export interface Order {
  id: string;
  order_number: string;
  customer_id: string | null;
  customer_name: string | null;
  order_type: string;           // dine_in | takeaway | delivery | walk_in
  status: OrderStatusValue;
  payment_status: string;
  subtotal_cents: number;
  discount_cents: number;
  tax_cents: number;
  total_cents: number;
  shipping_address: Record<string, any> | null;
  note: string | null;
  items: OrderItem[];
  created_at: string;
  updated_at: string | null;
}

export interface OrderSummary {
  orders_today: number;
  revenue_today_cents: number;
  pending_count: number;
}

export interface CreateOrderPayload {
  customer_id?: string;
  order_type: string;
  note?: string;
  discount_cents?: number;
  shipping_address?: Record<string, any>;
  items: { menu_item_id: string; quantity: number; options?: Record<string, any> }[];
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Map raw API order response to the typed Order shape */
function mapOrder(raw: any): Order {
  return {
    id: raw.id,
    order_number: raw.order_number,
    customer_id: raw.customer_id ?? null,
    customer_name: raw.customer_name ?? null,
    order_type: raw.order_type ?? 'dine_in',
    status: raw.status as OrderStatusValue,
    payment_status: raw.payment_status ?? 'pending',
    subtotal_cents: raw.subtotal_cents ?? 0,
    discount_cents: raw.discount_cents ?? 0,
    tax_cents: raw.tax_cents ?? 0,
    total_cents: raw.total_cents ?? 0,
    shipping_address: raw.shipping_address ?? null,
    note: raw.note ?? null,
    items: (raw.items ?? []).map((it: any) => ({
      id: it.id,
      menu_item_id: it.menu_item_id,
      menu_item_name: it.menu_item_name ?? null,
      quantity: it.quantity,
      unit_price_cents: it.unit_price_cents,
      options: it.options ?? null,
    })),
    created_at: raw.created_at,
    updated_at: raw.updated_at ?? null,
  };
}

// ─── API Functions ─────────────────────────────────────────────────────────────

/** Fetch all orders (up to 200, newest first) */
export const fetchOrders = async (skip = 0, limit = 200): Promise<Order[]> => {
  const res = await apiGet(`/orders/?skip=${skip}&limit=${limit}`);
  const raw: any[] = res?.data ?? [];
  return raw.map(mapOrder);
};

/** Fetch dashboard summary stats */
export const fetchOrderSummary = async (): Promise<OrderSummary> => {
  const res = await apiGet('/orders/summary');
  return res?.data ?? { orders_today: 0, revenue_today_cents: 0, pending_count: 0 };
};

/** Get a single order by UUID */
export const fetchOrder = async (id: string): Promise<Order> => {
  const res = await apiGet(`/orders/${id}`);
  return mapOrder(res?.data);
};

/** Update order status */
export const updateOrderStatus = async (id: string, status: OrderStatusValue): Promise<Order> => {
  const res = await apiPatch(`/orders/${id}/status`, { status });
  return mapOrder(res?.data);
};

/** Update general order fields */
export const updateOrder = async (id: string, payload: Partial<CreateOrderPayload>): Promise<Order> => {
  const res = await apiPut(`/orders/${id}`, payload);
  return mapOrder(res?.data);
};

/** Create a new order */
export const createOrder = async (payload: CreateOrderPayload): Promise<Order> => {
  const res = await apiPost('/orders/', payload);
  return mapOrder(res?.data);
};

/** Delete (soft-delete) an order */
export const deleteOrder = async (id: string): Promise<void> => {
  await apiDelete(`/orders/${id}`);
};

// ─── Display Helpers ──────────────────────────────────────────────────────────

/** Convert cents to display dollars string */
export const centsToDisplay = (cents: number): string =>
  `$${(cents / 100).toFixed(2)}`;

/** Convert backend order_type slug to display label */
export const orderTypeLabel = (type: string): string => {
  const map: Record<string, string> = {
    dine_in: 'Dine In',
    takeaway: 'Takeaway',
    delivery: 'Delivery',
    walk_in: 'Walk In',
  };
  return map[type] ?? type;
};

/** Convert backend status enum to display label */
export const statusLabel = (status: OrderStatusValue): string => {
  const map: Record<OrderStatusValue, string> = {
    pending: 'Pending',
    confirmed: 'Confirmed',
    preparing: 'Preparing',
    ready: 'Ready',
    served: 'Served',
    completed: 'Completed',
    cancelled: 'Cancelled',
  };
  return map[status] ?? status;
};

/** Color scheme for each status badge */
export const statusColors: Record<OrderStatusValue, { bg: string; color: string }> = {
  pending:   { bg: '#FEF3C7', color: '#D97706' },
  confirmed: { bg: '#DBEAFE', color: '#2563EB' },
  preparing: { bg: '#EDE9FE', color: '#7C3AED' },
  ready:     { bg: '#D1FAE5', color: '#059669' },
  served:    { bg: '#FFEDD5', color: '#EA580C' },
  completed: { bg: '#F0FDF4', color: '#16A34A' },
  cancelled: { bg: '#FEE2E2', color: '#DC2626' },
};

/** Ordered status workflow steps */
export const STATUS_FLOW: { status: OrderStatusValue; label: string; desc: string }[] = [
  { status: 'pending',   label: 'Pending',   desc: 'Awaiting kitchen confirmation' },
  { status: 'confirmed', label: 'Confirmed', desc: 'Order confirmed by staff' },
  { status: 'preparing', label: 'Preparing', desc: 'Currently being cooked' },
  { status: 'ready',     label: 'Ready',     desc: 'Dish cooked and ready to serve' },
  { status: 'served',    label: 'Served',    desc: 'Handed to customer / out for delivery' },
  { status: 'completed', label: 'Completed', desc: 'Fully settled and finalized' },
  { status: 'cancelled', label: 'Cancelled', desc: 'Voided transaction' },
];
