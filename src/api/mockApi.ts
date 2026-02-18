import type { Promotion, Product, Category, User, Role } from '../types/index.ts';
import seedPromotions from '../data/seed.json';
import seedProducts from '../data/products.json';
import seedUsers from '../data/seed_users.json';

const delay = (ms = 200) => new Promise((r) => setTimeout(r, ms));

let promotions: Promotion[] = [...(seedPromotions as Promotion[])];
let users: User[] = [...(seedUsers as User[])];
const products: Product[] = seedProducts as Product[];

const categoryMap = new Map<string, string>();
for (const p of products) {
  if (!categoryMap.has(p.categoryId)) {
    const label = p.categoryId
      .replace('cat-', '')
      .replace(/-/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());
    categoryMap.set(p.categoryId, label);
  }
}
const categories: Category[] = Array.from(categoryMap, ([id, name]) => ({ id, name }));

export async function getPromotions(): Promise<Promotion[]> {
  await delay();
  return [...promotions];
}

export async function getPromotionById(id: string): Promise<Promotion | undefined> {
  await delay(100);
  return promotions.find((p) => p.id === id);
}

export async function createPromotion(data: Omit<Promotion, 'id'>): Promise<Promotion> {
  await delay(300);
  const promo: Promotion = { ...data, id: `promo-${Date.now()}` };
  promotions = [promo, ...promotions];
  return promo;
}

export async function updatePromotion(
  id: string,
  data: Partial<Promotion>,
): Promise<Promotion | undefined> {
  await delay(300);
  const idx = promotions.findIndex((p) => p.id === id);
  if (idx === -1) return undefined;
  promotions[idx] = { ...promotions[idx], ...data };
  return promotions[idx];
}

export async function deletePromotion(id: string): Promise<boolean> {
  await delay(300);
  const len = promotions.length;
  promotions = promotions.filter((p) => p.id !== id);
  return promotions.length < len;
}

export async function togglePromotion(id: string): Promise<Promotion | undefined> {
  await delay(200);
  const promo = promotions.find((p) => p.id === id);
  if (!promo) return undefined;
  promo.active = !promo.active;
  return { ...promo };
}

export async function bulkToggle(ids: string[], active: boolean): Promise<number> {
  await delay(400);
  let count = 0;
  for (const promo of promotions) {
    if (ids.includes(promo.id)) {
      promo.active = active;
      count++;
    }
  }
  return count;
}

export async function searchCategories(query: string): Promise<Category[]> {
  await delay(300);
  const q = query.toLowerCase();
  if (!q) return categories;
  return categories.filter((c) => c.name.toLowerCase().includes(q) || c.id.toLowerCase().includes(q));
}

export async function searchProducts(query: string): Promise<Product[]> {
  await delay(300);
  const q = query.toLowerCase();
  if (!q) return products;
  return products.filter(
    (p) => p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q),
  );
}

export async function getCategories(): Promise<Category[]> {
  await delay(100);
  return [...categories];
}

export async function getProducts(): Promise<Product[]> {
  await delay(100);
  return [...products];
}

export async function getUsers(): Promise<User[]> {
  await delay(200);
  return [...users];
}

export async function updateUserRole(userId: string, role: Role): Promise<User | undefined> {
  await delay(300);
  const user = users.find((u) => u.id === userId);
  if (!user) return undefined;
  user.role = role;
  return { ...user };
}
