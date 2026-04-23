export interface Product {
  id: string;
  website_id: string;
  name: string;
  description?: string;
  price: number;
  compare_at_price?: number;
  sku?: string;
  track_quantity: boolean;
  quantity: number;
  weight?: number;
  dimensions: Record<string, any>;
  images: string[];
  variants: ProductVariant[];
  tags: string[];
  seo: SEOData;
  status: 'draft' | 'active' | 'archived';
  is_digital: boolean;
  digital_assets: DigitalAsset[];
  created_at: string;
  updated_at: string;
}

export interface ProductVariant {
  id: string;
  title: string;
  price: number;
  compare_at_price?: number;
  sku?: string;
  inventory_quantity: number;
  weight?: number;
  options: Record<string, string>;
}

export interface DigitalAsset {
  id: string;
  name: string;
  file_url: string;
  file_type: string;
  file_size: number;
}

export interface SEOData {
  title?: string;
  description?: string;
  keywords?: string[];
}

export interface Cart {
  id: string;
  website_id: string;
  session_id?: string;
  user_id?: string;
  email?: string;
  items: CartItem[];
  subtotal: number;
  tax_amount: number;
  shipping_amount: number;
  total: number;
  currency: string;
  expires_at?: string;
  created_at: string;
  updated_at: string;
}

export interface CartItem {
  id: string;
  product_id: string;
  variant_id?: string;
  quantity: number;
  price: number;
  title: string;
  image?: string;
}

export interface Order {
  id: string;
  website_id: string;
  order_number: string;
  customer_email: string;
  customer_info: CustomerInfo;
  billing_address: Address;
  shipping_address: Address;
  items: OrderItem[];
  subtotal: number;
  tax_amount: number;
  shipping_amount: number;
  discount_amount: number;
  total: number;
  currency: string;
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded' | 'partially_refunded';
  fulfillment_status: 'unfulfilled' | 'partial' | 'fulfilled' | 'returned';
  stripe_payment_intent_id?: string;
  stripe_session_id?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface CustomerInfo {
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
}

export interface Address {
  first_name: string;
  last_name: string;
  address1: string;
  address2?: string;
  city: string;
  province: string;
  country: string;
  zip: string;
  phone?: string;
}

export interface OrderItem {
  id: string;
  product_id: string;
  variant_id?: string;
  quantity: number;
  price: number;
  title: string;
  image?: string;
  sku?: string;
}

export interface EcommerceSettings {
  id: string;
  website_id: string;
  currency: string;
  tax_rate: number;
  shipping_settings: ShippingSettings;
  payment_settings: PaymentSettings;
  checkout_settings: CheckoutSettings;
  email_templates: EmailTemplates;
  created_at: string;
  updated_at: string;
}

export interface ShippingSettings {
  enabled: boolean;
  free_shipping_threshold?: number;
  rates: ShippingRate[];
}

export interface ShippingRate {
  id: string;
  name: string;
  price: number;
  conditions?: {
    min_weight?: number;
    max_weight?: number;
    regions?: string[];
  };
}

export interface PaymentSettings {
  stripe_enabled: boolean;
  stripe_publishable_key?: string;
  paypal_enabled: boolean;
  paypal_client_id?: string;
  test_mode: boolean;
}

export interface CheckoutSettings {
  require_phone: boolean;
  require_shipping_address: boolean;
  terms_of_service_url?: string;
  privacy_policy_url?: string;
}

export interface EmailTemplates {
  order_confirmation?: string;
  order_shipped?: string;
  order_delivered?: string;
}