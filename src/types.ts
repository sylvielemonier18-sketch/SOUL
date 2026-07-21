export type Language = 'ht' | 'fr' | 'en';
export type Country = 'CA' | 'US' | 'HT';
export type RecipientRelation = 'myself' | 'family' | 'friend' | 'other';

export interface Product {
  id: string;
  shopifyVariantId?: string;
  name: string;
  price: number; // in USD
  category: string;
  description: string;
  weight: string; // e.g., "25 kg", "500g", "1L"
  format: string; // e.g., "Sac", "Bouteille", "Boîte"
  image: string; // URL of the product image
  gallery: string[]; // additional images
  inStock: boolean;
  popular: boolean;
  isPromo?: boolean;
  promoPrice?: number;
}

export interface Basket {
  id: string;
  name: string;
  price: number;
  description: string;
  image: string;
  items: { productName: string; quantity: string }[];
  popular: boolean;
  type: 'essential' | 'family' | 'family_plus' | 'complete' | 'custom';
}

export interface CartItem {
  id: string; // can be product id or basket id
  type: 'product' | 'basket';
  product?: Product;
  basket?: Basket;
  quantity: number;
}

export interface Beneficiary {
  id?: string;
  fullName: string;
  phone: string;
  phoneSecondary?: string;
  department: string;
  city: string;
  commune: string;
  neighborhood: string;
  addressDetails: string;
  landmark: string;
  instructions?: string;
}

export interface ClientInfo {
  fullName: string;
  email: string;
  phone: string;
  country: Country;
  relation: RecipientRelation;
}

export interface Order {
  id: string;
  date: string;
  clientInfo: ClientInfo;
  beneficiary: Beneficiary;
  items: {
    name: string;
    quantity: number;
    price: number;
    type: 'product' | 'basket';
    image: string;
  }[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: 'received' | 'confirmed' | 'preparing' | 'shipping' | 'delivered';
  paymentDetails?: {
    method: string;
    status: 'paid' | 'pending' | 'failed';
    phoneUsed?: string;
    transactionReference?: string;
    currency: 'USD' | 'HTG';
    amountInCurrency: number;
  };
  timeline: {
    status: 'received' | 'confirmed' | 'preparing' | 'shipping' | 'delivered';
    title: string;
    description: string;
    timestamp: string;
    done: boolean;
  }[];
}

export interface DeliveryZone {
  department: string;
  cities: {
    name: string;
    communes: string[];
    fee: number; // in USD
    estimate: string; // e.g. "24-48h"
  }[];
}
