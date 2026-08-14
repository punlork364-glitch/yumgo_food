export type CategoryId = 'breakfast' | 'lunch' | 'dinner' | 'dessert' | 'coffee';

export interface CustomizationOption {
  name: string;
  price: number;
}

export interface FoodItem {
  id: string;
  name: string;
  category: CategoryId;
  prepTime: string;
  description: string;
  price: number;
  image: string;
  isPopular?: boolean;
  calories?: number;
  dietary?: string[];
  options?: CustomizationOption[];
}

export interface CartItem {
  id: string; // unique cart entry ID
  foodId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  selectedOptions?: string[];
  specialInstructions?: string;
}

export interface Order {
  id: string;
  date: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  tax: number;
  total: number;
  status: 'Received' | 'Preparing' | 'On the way' | 'Delivered';
  address: string;
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  address: string;
  savedFavorites: string[];
}
