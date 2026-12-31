export type RoutePage = 'storefront' | 'checkout' | 'tracking' | 'profile' | 'admin';

export type CategoryKey = 'stars' | 'premium' | 'gifts' | 'config';

export type SeasonTheme = 'winter' | 'spring' | 'summer' | 'autumn' | 'none';
export type SeasonIntensity = 'low' | 'medium' | 'high';
export type SeasonSpeed = 'slow' | 'normal' | 'fast';

export interface SiteContent {
  heroTitle: string;
  heroSubtitle: string;
  aboutText: string;
  supportText: string;
  supportTelegram: string;
  footerCopyright: string;
}

export interface StarsConfig {
  enabled: boolean;
  pricePerUnit: number;
  minOrder: number;
  description: string;
}

export interface ConfigServiceConfig {
  enabled: boolean;
  pricePerGb: number;
  minGb: number;
  description: string;
}

export interface PremiumPlan {
  id: string;
  name: string;
  duration: string;
  boosts: string;
  price: number;
  enabled: boolean;
  image: string;
}

export interface GiftItem {
  id: string;
  name: string;
  price: number;
  inStock: boolean;
  enabled: boolean;
  description: string;
  image: string;
}

export interface CouponItem {
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  enabled: boolean;
}

export interface PaymentConfig {
  cardNumber: string;
  cardOwner: string;
  gatewayEnabled: boolean;
  gatewayName: string;
  gatewayUrl: string;
  digipayEnabled: boolean;
  digipayUrl: string;
  snapppayEnabled: boolean;
  snapppayUrl: string;
  installmentFeePercent: number;
}

export interface SmsNotifyConfig {
  adminEnabled: boolean;
  customerEnabled: boolean;
  senderLine: string;
}

export interface SmsAuthConfig {
  adminPhone: string;
  apiUrl: string;
  apiKey: string;
}

export interface StoreState {
  storeEnabled: boolean;
  seasonTheme: SeasonTheme;
  seasonIntensity: SeasonIntensity;
  seasonSpeed: SeasonSpeed;
  siteContent: SiteContent;
  stars: StarsConfig;
  config: ConfigServiceConfig;
  premium: PremiumPlan[];
  gifts: GiftItem[];
  coupons: CouponItem[];
  payment: PaymentConfig;
  smsNotify: SmsNotifyConfig;
  smsAuth: SmsAuthConfig;
}

export interface CartItem {
  id: string;
  type: 'stars' | 'premium' | 'gift' | 'config';
  name: string;
  meta: string;
  unitPrice: number;
  quantity: number;
  minQuantity: number;
  unitLabel: string;
}

export type OrderStatus =
  | 'جدید'
  | 'در انتظار تایید رسید'
  | 'در حال بررسی'
  | 'در حال انجام'
  | 'تکمیل شده'
  | 'لغو شده';

export interface OrderRecord {
  id: string;
  createdAt: string;
  customerName: string;
  telegramId: string;
  phone: string;
  notes?: string;
  paymentMethod?: string;
  paymentRef?: string;
  paymentReceiptImage?: string;
  discountCode?: string;
  discountAmount?: number;
  loyaltyDiscount?: number;
  installmentFee?: number;
  items: CartItem[];
  total: number;
  status: OrderStatus | string;
  cancelReason?: string;
}

export interface UserProfile {
  name: string;
  telegram: string;
  phone: string;
}

export interface SmsLogEntry {
  id: string;
  role: string;
  receptor: string;
  event: string;
  message: string;
  createdAt: string;
}
