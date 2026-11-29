export type ProductCategory =
  | 'Prescription Medicines'
  | 'OTC'
  | 'Personal Care'
  | 'Baby Care'
  | 'Devices'
  | 'Ayurveda'
  | 'Supplements';

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'Prescription Medicines',
  'OTC',
  'Personal Care',
  'Baby Care',
  'Devices',
  'Ayurveda',
  'Supplements',
];

export const VALIDATION_LIMITS = {
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  PINCODE_PATTERN: /^[0-9]{5,10}$/,
  HTTPS_URL_PATTERN: /^https:\/\/.*/,
  NAME_MIN: 2,
  NAME_MAX: 100,
  PHONE_MIN: 8,
  PHONE_MAX: 20,
  ADDRESS_MIN: 5,
  ADDRESS_MAX: 250,
  CITY_STATE_MIN: 2,
  CITY_STATE_MAX: 80,
  PINCODE_MIN: 5,
  PINCODE_MAX: 10,
  CART_QTY_MAX: 50,
  MAX_ORDER_ITEMS: 50,
} as const;

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: ProductCategory;
  subcategory: string;
  price: number;
  mrp: number;
  discountPercentage: number;
  stockCount: number;
  requiresPrescription: boolean;
  description: string;
  composition: string;
  usageInstructions: string;
  imageUrl: string;
  searchKeywords: string[];
}

export interface CartItem {
  productId: string;
  name: string;
  brand: string;
  category: ProductCategory | string;
  price: number;
  mrp: number;
  discountPercentage: number;
  imageUrl: string;
  requiresPrescription: boolean;
  quantity: number;
  addedAt?: unknown;
  updatedAt?: unknown;
}

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  phone: string;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
  role: 'customer' | 'rider' | 'admin';
  profileComplete: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface RiderProfile {
  uid: string;
  fullName: string;
  phone: string;
  vehicleNumber: string;
  isActive: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type OrderStatus =
  | 'Order Placed'
  | 'Packed'
  | 'Picked up by Rider'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export const ORDER_STATUS_SEQUENCE: OrderStatus[] = [
  'Order Placed',
  'Packed',
  'Picked up by Rider',
  'Out for Delivery',
  'Delivered',
];

export type PaymentMethod = 'UPI' | 'CARD' | 'COD';

export interface OrderItemSnapshot {
  productId: string;
  name: string;
  brand: string;
  price: number;
  mrp: number;
  quantity: number;
  requiresPrescription: boolean;
  imageUrl: string;
}

export interface OrderStatusEvent {
  status: OrderStatus;
  timestamp: string;
  note: string;
  actor: string;
}

export interface Order {
  orderId: string;
  userId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
  items: OrderItemSnapshot[];
  itemCount: number;
  subtotal: number;
  discountTotal: number;
  deliveryFee: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: 'pending' | 'paid';
  requiresPrescription: boolean;
  prescriptionUrl: string;
  status: OrderStatus;
  riderId: string;
  riderName: string;
  riderPhone: string;
  statusHistory: OrderStatusEvent[];
  createdAt?: unknown;
  updatedAt?: unknown;
}
