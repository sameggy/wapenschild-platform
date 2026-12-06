import type { ProductId, ShippingZone } from '@/data/products';
import type { CoatOfArmsConfig } from '@/types/heraldry';

export type OrderStatus = 'pending' | 'processing' | 'paid' | 'failed';

export interface OrderDesign {
  config: CoatOfArmsConfig;
  blazon: string;
  shareParam: string;
  /** Production SVG captured from the live coat of arms. Omitted when unavailable. */
  svg?: string;
}

export interface OrderLine {
  productId: ProductId;
  title: string;
  variantLabel: string;
  options: Record<string, string>;
  quantity: number;
  unitPriceCents: number;
  lineTotalCents: number;
  fulfillmentType: string;
  design: OrderDesign;
}

export interface PostalAddress {
  name?: string;
  line1?: string;
  line2?: string;
  city?: string;
  postalCode?: string;
  country?: string;
}

export type NotificationState = 'pending' | 'sent' | 'skipped' | 'failed';

export interface StoredOrder {
  id: string;
  referenceId: string;
  createdAt: string;
  updatedAt: string;
  status: OrderStatus;
  locale: 'nl' | 'en';
  currency: 'EUR';
  customerEmail?: string;
  customerName?: string;
  customerPhone?: string;
  shippingZone: ShippingZone | null;
  shippingAddress?: PostalAddress;
  billingAddress?: PostalAddress;
  items: OrderLine[];
  pricing: {
    subtotalCents: number;
    shippingCents: number;
    totalCents: number;
    pricesIncludeVat: boolean;
    vatRatePercent: number;
    vatCents: number;
  };
  stripeSessionId?: string;
  stripePaymentIntentId?: string;
  livemode?: boolean;
  downloadToken: string;
  paidAt?: string;
  emailsSentAt?: string;
  notification: {
    customer: NotificationState;
    atelier: NotificationState;
    detail?: string;
  };
  /** Review flags such as amount_mismatch. Payment is still recorded. */
  flags: string[];
  processedEventIds: string[];
  fulfillment: 'manual';
}

export interface PublicOrderItem {
  productId: ProductId;
  title: string;
  variantLabel: string;
  quantity: number;
  unitPriceCents: number;
  lineTotalCents: number;
  fulfillmentType: string;
  familyName: string;
}

export interface PublicOrderDesign {
  index: number;
  familyName: string;
  blazon: string;
  shareParam: string;
  config: CoatOfArmsConfig;
  downloadPath: string;
}

export interface PublicOrder {
  orderId: string;
  status: OrderStatus;
  locale: 'nl' | 'en';
  currency: 'EUR';
  customerEmail?: string;
  hasDigital: boolean;
  hasPhysical: boolean;
  pricing: StoredOrder['pricing'];
  items: PublicOrderItem[];
  /** Present once the order is paid, so the buyer can download the crest. */
  designs?: PublicOrderDesign[];
}
