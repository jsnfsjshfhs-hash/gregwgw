export enum PaymentType {
  FULL = 'FULL',
  SAVINGS = 'SAVINGS'
}

export enum OrderStatus {
  SAVING = 'SAVING',
  PAID = 'PAID',
  SHIPPED = 'SHIPPED'
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  category: string;
}

export interface SavingGoal {
  id: string;
  productId: string;
  targetAmount: number;
  currentAmount: number;
  updatedAt: number;
  status: OrderStatus;
  history: { date: number; amount: number }[];
}

export interface Order {
  id: string;
  productId: string;
  amountPaid: number;
  date: number;
  status: OrderStatus;
  paymentType: PaymentType;
}

export type View = 'home' | 'products' | 'how-to-buy' | 'profile';
