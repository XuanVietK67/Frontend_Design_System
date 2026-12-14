export type OrderStatus =
  | 'pending'
  | 'paid'
  | 'shipping'
  | 'completed'
  | 'refunded'
  | 'cancelled';

export interface Order {
  id: string;
  customer: string;
  recipient: string;
  phone: string;
  address: string;
  createdAt: string;
  status: OrderStatus;
  paymentMethod: string;
  total: number;
}

export interface OrderItem {
  id: string;
  name: string;
  sku: string;
  quantity: number;
  unitPrice: number;
}

export interface OrderStatusEvent {
  id: string;
  status: OrderStatus;
  timestamp: string;
  actor: string;
  note?: string;
}

export interface OrderNote {
  id: string;
  author: string;
  timestamp: string;
  content: string;
}

export interface RevenuePoint {
  date: string;
  revenue: number;
}

export interface OverviewMetrics {
  revenue: number;
  revenueDelta: number;
  orderCount: number;
  orderCountDelta: number;
  avgOrderValue: number;
  avgOrderValueDelta: number;
  refundRate: number;
  refundRateDelta: number;
}

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending: 'Chờ thanh toán',
  paid: 'Đã thanh toán',
  shipping: 'Đang giao',
  completed: 'Hoàn tất',
  refunded: 'Đã hoàn tiền',
  cancelled: 'Đã hủy',
};

export const ORDER_STATUS_VARIANT: Record<
  OrderStatus,
  'warning' | 'info' | 'success' | 'neutral' | 'danger'
> = {
  pending: 'warning',
  paid: 'info',
  shipping: 'info',
  completed: 'success',
  refunded: 'neutral',
  cancelled: 'danger',
};
