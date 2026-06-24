export interface MenuItem {
  id: string;
  name: string;
  category: string;
  prices: {
    single?: number; // for items with uniform price
    size6?: number;  // for 6" pizza
    size9?: number;  // for 9" pizza
    half?: number;   // for half shake
    full?: number;   // for full shake
  };
  popular: boolean;
  veg: boolean;
  description?: string;
}

export interface OrderItem {
  id: string;
  name: string;
  category: string;
  selectedPriceKey: 'single' | 'size6' | 'size9' | 'half' | 'full';
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  customerName: string;
  contactNumber: string;
  orderType: 'DineIn' | 'Takeaway' | 'Delivery';
  address?: string; // Optional for DineIn/Takeaway
  items: OrderItem[];
  grandTotal: number;
  timestamp: string;
  status: 'Pending' | 'Accepted' | 'Preparing' | 'Completed' | 'Cancelled';
  upiId?: string;
  utrNumber?: string;
  paymentStatus?: 'Unpaid' | 'PendingVerification' | 'VerifiedPaid';
}

export interface Review {
  id: string;
  customerName: string;
  rating: number;
  comment: string;
  timestamp: string;
  ownerResponse?: string;
  ownerResponseTimestamp?: string;
  isFeedback?: boolean;
}

export interface Feedback {
  id: string;
  customerName: string;
  rating: number;
  emailOrPhone?: string;
  message: string;
  timestamp: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export interface Favorite {
  itemId: string;
}

export interface AnalyticsEvent {
  id: string;
  type: 'page_view' | 'add_to_cart' | 'favorite_add' | 'ask_ai_customer' | 'ask_ai_owner';
  itemId?: string;
  timestamp: string;
}
