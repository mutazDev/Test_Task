import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react';
import type { Promotion, Product, Category, User, Role } from '../types/index.ts';
import * as api from '../api/mockApi.ts';
import { useAuth } from './AuthContext.tsx';

interface DataContextValue {
  promotions: Promotion[];
  products: Product[];
  categories: Category[];
  users: User[];
  loading: boolean;
  refreshPromotions: () => Promise<void>;
  refreshUsers: () => Promise<void>;
  createPromotion: (data: Omit<Promotion, 'id'>) => Promise<Promotion>;
  updatePromotion: (id: string, data: Partial<Promotion>) => Promise<Promotion | undefined>;
  deletePromotion: (id: string) => Promise<boolean>;
  togglePromotion: (id: string) => Promise<Promotion | undefined>;
  bulkToggle: (ids: string[], active: boolean) => Promise<number>;
  updateUserRole: (userId: string, role: Role) => Promise<User | undefined>;
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const { syncUserRole } = useAuth();
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshPromotions = useCallback(async () => {
    const data = await api.getPromotions();
    setPromotions(data);
  }, []);

  const refreshUsers = useCallback(async () => {
    const data = await api.getUsers();
    setUsers(data);
  }, []);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const [promos, prods, cats, usrs] = await Promise.all([
        api.getPromotions(),
        api.getProducts(),
        api.getCategories(),
        api.getUsers(),
      ]);
      setPromotions(promos);
      setProducts(prods);
      setCategories(cats);
      setUsers(usrs);
      setLoading(false);
    })();
  }, []);

  const createPromotion = useCallback(async (data: Omit<Promotion, 'id'>) => {
    const promo = await api.createPromotion(data);
    setPromotions((prev) => [promo, ...prev]);
    return promo;
  }, []);

  const updatePromotion = useCallback(async (id: string, data: Partial<Promotion>) => {
    const promo = await api.updatePromotion(id, data);
    if (promo) setPromotions((prev) => prev.map((p) => (p.id === id ? promo : p)));
    return promo;
  }, []);

  const deletePromotion = useCallback(async (id: string) => {
    const ok = await api.deletePromotion(id);
    if (ok) setPromotions((prev) => prev.filter((p) => p.id !== id));
    return ok;
  }, []);

  const togglePromotion = useCallback(async (id: string) => {
    const promo = await api.togglePromotion(id);
    if (promo) setPromotions((prev) => prev.map((p) => (p.id === id ? promo : p)));
    return promo;
  }, []);

  const bulkToggle = useCallback(async (ids: string[], active: boolean) => {
    const count = await api.bulkToggle(ids, active);
    setPromotions((prev) =>
      prev.map((p) => (ids.includes(p.id) ? { ...p, active } : p)),
    );
    return count;
  }, []);

  const updateUserRole = useCallback(async (userId: string, role: Role) => {
    const user = await api.updateUserRole(userId, role);
    if (user) {
      setUsers((prev) => prev.map((u) => (u.id === userId ? user : u)));
      syncUserRole(userId, role);
    }
    return user;
  }, [syncUserRole]);

  return (
    <DataContext.Provider
      value={{
        promotions,
        products,
        categories,
        users,
        loading,
        refreshPromotions,
        refreshUsers,
        createPromotion,
        updatePromotion,
        deletePromotion,
        togglePromotion,
        bulkToggle,
        updateUserRole,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
}
