export type GroupByKey = 'product' | 'sku' | 'vendor' | 'discount_code' | 'country';

export interface OrderRow {
  order_id: string;
  order_date?: string;
  country: string;
  discount_code: string;
  product_title: string;
  variant_title?: string;
  vendor: string;
  sku: string;
  quantity: number;
  net_sales: number;
}

export interface RefundRow {
  order_id: string;
  refund_date?: string;
  sku: string;
  quantity_refunded: number;
  refund_amount: number;
  refund_reason: string;
}

export interface AnalyzeOptions {
  out?: string;
  json?: boolean;
  minOrders: number;
  groupBy: GroupByKey;
  since?: string;
}

export interface RankedMetric {
  key: string;
  orders: number;
  refunds: number;
  refundRate: number;
  refundedAmount: number;
}

export interface AnalyzeMetrics {
  totalOrders: number;
  totalRefunds: number;
  totalRefundedAmount: number;
  overallRefundRate: number;
  topRefundedProducts: RankedMetric[];
  topRefundedSkus: RankedMetric[];
  refundRateByVendor: RankedMetric[];
  refundRateByDiscountCode: RankedMetric[];
  refundRateByCountry: RankedMetric[];
  commonRefundReasons: Array<{ reason: string; count: number }>;
  selectedGroupBy: RankedMetric[];
}
