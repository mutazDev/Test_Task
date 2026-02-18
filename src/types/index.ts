export type Role = 'viewer' | 'marketer' | 'admin' | 'superadmin';

export type Permission =
  | 'view'
  | 'create'
  | 'edit'
  | 'delete'
  | 'bulkAction'
  | 'viewStats'
  | 'manageRoles';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export type DiscountType = 'percent' | 'fixed' | 'gift';
export type AppliesTo = 'all' | 'categories' | 'products';
export type DurationType = 'unlimited' | 'dateRange';

export interface Promotion {
  id: string;
  name: string;
  description?: string;
  discountType: DiscountType;
  discountValue?: number;
  giftDescription?: string;
  appliesTo: AppliesTo;
  appliesToIds?: string[];
  durationType: DurationType;
  startDate?: string;
  endDate?: string;
  minOrderAmount?: number;
  maxUses?: number;
  promoCode: string;
  active: boolean;
}

export interface Product {
  id: string;
  name: string;
  categoryId: string;
  price: number;
}

export interface Category {
  id: string;
  name: string;
}

export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  viewer: ['view'],
  marketer: ['view', 'create', 'edit'],
  admin: ['view', 'create', 'edit', 'delete', 'bulkAction', 'viewStats'],
  superadmin: ['view', 'create', 'edit', 'delete', 'bulkAction', 'viewStats', 'manageRoles'],
};
