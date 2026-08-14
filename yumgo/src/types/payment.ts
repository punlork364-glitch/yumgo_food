export type PaymentMethodId =
  | 'aba_payway'
  | 'acleda'
  | 'bakong'
  | 'khqr'
  | 'wing'
  | 'pipay'
  | 'visa'
  | 'mastercard'
  | 'stripe'
  | 'paypal'
  | 'apple_pay'
  | 'google_pay';

export type PaymentCategory = 'cambodia' | 'international';

export type PaymentStatus =
  | 'Pending'
  | 'Processing'
  | 'Paid'
  | 'Failed'
  | 'Cancelled'
  | 'Refunded'
  | 'Partially Refunded'
  | 'Expired';

export type Currency = 'USD' | 'KHR';

export interface PaymentMethodOption {
  id: PaymentMethodId;
  name: string;
  category: PaymentCategory;
  provider: string;
  logoBg: string;
  iconName: string;
  description: string;
  feePercent: number;
  supportsKhr: boolean;
  supportsUsd: boolean;
}

export interface PaymentRecord {
  id: string; // e.g. PAY-2026-8891
  transactionId: string; // e.g. TXN_ABA_9981247
  orderId: string; // e.g. ORD-102938
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  paymentMethod: PaymentMethodId;
  providerName: string;
  currency: Currency;
  exchangeRate: number; // e.g. 4100
  amountUsd: number;
  amountKhr: number;
  discount: number;
  tax: number;
  serviceFee: number;
  totalAmount: number; // total in USD
  paymentDate: string; // YYYY-MM-DD
  paymentTime: string; // HH:mm:ss
  status: PaymentStatus;
  referenceNumber: string;
  notes?: string;
  cardLast4?: string;
  cardBrand?: string;
}

export interface RefundRecord {
  id: string;
  paymentId: string;
  transactionId: string;
  amountUsd: number;
  amountKhr: number;
  type: 'full' | 'partial';
  reason: string;
  refundDate: string;
  refundTime: string;
  status: 'Completed' | 'Pending' | 'Failed';
  refundedBy: string;
}

export interface WebhookEvent {
  id: string;
  eventType: 'payment.success' | 'payment.failed' | 'payment.cancelled' | 'refund.completed' | 'chargeback.created';
  transactionId: string;
  timestamp: string;
  status: 'Delivered' | 'Failed' | 'Retrying';
  signature: string;
  payload: Record<string, unknown>;
}

export interface InvoiceRecord {
  id: string;
  paymentId: string;
  orderId: string;
  invoiceNumber: string; // INV-2026-0041
  issueDate: string;
  dueDate: string;
  customerName: string;
  customerAddress: string;
  items: Array<{
    description: string;
    quantity: number;
    unitPrice: number;
    amount: number;
  }>;
  subtotal: number;
  tax: number;
  serviceFee: number;
  discount: number;
  totalAmountUsd: number;
  totalAmountKhr: number;
  status: 'Paid' | 'Unpaid' | 'Overdue';
}
