// src/services/menuService.ts
// Connects to the FastAPI backend — all CRUD operations are persisted to the database.

import { apiGet, apiPost, apiPut, apiDelete } from '../api/client';
export const CATEGORIES = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'dinner', label: 'Dinner' },
  { id: 'dessert', label: 'Dessert & juice' },
  { id: 'coffee', label: 'Coffee' },
] as const;

export interface MenuItem {
  id: string;
  name: string;
  category: string;  // category slug, e.g. "breakfast"
  category_id: string;
  price: number;     // in dollars (converted from price_cents / 100)
  price_cents: number;
  image: string;
  available: boolean;
  description?: string;
  calories?: number;
  dietary?: string[];
  is_popular?: boolean;
  prep_time_minutes?: number;
  options?: { id: string; name: string; price_cents: number }[];
}

/** Map a raw API response item to the MenuItem shape used by the dashboard UI. */
function mapItem(raw: any, categorySlugMap: Record<string, string>): MenuItem {
  return {
    id: raw.id,
    name: raw.name,
    category: categorySlugMap[raw.category_id] ?? raw.category_id,
    category_id: raw.category_id,
    price: raw.price_cents / 100,
    price_cents: raw.price_cents,
    image: raw.image_url ?? '',
    available: true,
    description: raw.description,
    calories: raw.calories,
    dietary: raw.dietary,
    is_popular: raw.is_popular,
    prep_time_minutes: raw.prep_time_minutes,
    options: raw.options ?? [],
  };
}

/** Fetch categories from the backend, returning lookup maps and auto-creation helper. */
async function buildCategoryMaps(): Promise<{
  slugToId: Record<string, string>;
  idToSlug: Record<string, string>;
  findOrCreateCategoryId: (catNameOrSlug?: string) => Promise<string>;
}> {
  let cats: any[] = [];
  try {
    cats = await apiGet('/categories/');
  } catch {
    cats = [];
  }
  const slugToId: Record<string, string> = {};
  const idToSlug: Record<string, string> = {};
  const nameToId: Record<string, string> = {};

  for (const c of cats) {
    if (c.slug) slugToId[c.slug] = c.id;
    if (c.id) {
      idToSlug[c.id] = c.slug || c.name;
      nameToId[c.id] = c.id;
    }
    if (c.name) nameToId[c.name.trim().toLowerCase()] = c.id;
    if (c.slug) nameToId[c.slug.trim().toLowerCase()] = c.id;
  }

  const findOrCreateCategoryId = async (input?: string): Promise<string> => {
    if (!input || !input.trim()) {
      const firstId = Object.values(nameToId)[0];
      if (firstId) return firstId;
      input = 'General';
    }

    const trimmed = input.trim();
    const key = trimmed.toLowerCase();

    if (nameToId[trimmed]) return nameToId[trimmed];
    if (nameToId[key]) return nameToId[key];
    if (slugToId[key]) return slugToId[key];

    // Auto-create category if missing
    try {
      const created = await apiPost('/categories/', {
        name: trimmed,
        description: `${trimmed} Category`,
      });
      if (created && created.id) {
        slugToId[created.slug] = created.id;
        idToSlug[created.id] = created.slug;
        nameToId[created.id] = created.id;
        nameToId[key] = created.id;
        return created.id;
      }
    } catch (e) {
      console.warn('Auto-creating category failed:', e);
    }

    const fallbackId = Object.values(nameToId)[0];
    if (fallbackId) return fallbackId;
    throw new Error(`Category "${input}" could not be created or resolved.`);
  };

  return { slugToId, idToSlug, findOrCreateCategoryId };
}

export const fetchMenuItems = async (): Promise<MenuItem[]> => {
  const { idToSlug } = await buildCategoryMaps();
  const raw: any[] = await apiGet('/menu-items/');
  return raw.map(item => mapItem(item, idToSlug));
};

export const createMenuItem = async (item: Partial<MenuItem>): Promise<MenuItem> => {
  const { idToSlug, findOrCreateCategoryId } = await buildCategoryMaps();
  const categoryId = item.category_id || await findOrCreateCategoryId(item.category);

  const payload = {
    name: item.name ?? 'Unnamed',
    description: item.description ?? '',
    image_url: item.image ?? '',
    price_cents: item.price_cents ?? Math.round((item.price ?? 0) * 100),
    calories: item.calories ?? null,
    dietary: item.dietary ?? [],
    is_popular: item.is_popular ?? false,
    prep_time_minutes: item.prep_time_minutes ?? null,
    category_id: categoryId,
    options: (item.options ?? []).map(o => ({
      name: o.name,
      price_cents: o.price_cents,
    })),
  };

  const raw = await apiPost('/menu-items/', payload);
  return mapItem(raw, idToSlug);
};

export const updateMenuItem = async (id: string, updates: Partial<MenuItem>): Promise<MenuItem> => {
  const { slugToId, idToSlug } = await buildCategoryMaps();

  const payload: Record<string, any> = {};
  if (updates.name !== undefined) payload.name = updates.name;
  if (updates.description !== undefined) payload.description = updates.description;
  if (updates.image !== undefined) payload.image_url = updates.image;
  if (updates.price !== undefined) payload.price_cents = Math.round(updates.price * 100);
  if (updates.price_cents !== undefined) payload.price_cents = updates.price_cents;
  if (updates.calories !== undefined) payload.calories = updates.calories;
  if (updates.dietary !== undefined) payload.dietary = updates.dietary;
  if (updates.is_popular !== undefined) payload.is_popular = updates.is_popular;
  if (updates.prep_time_minutes !== undefined) payload.prep_time_minutes = updates.prep_time_minutes;
  if (updates.category !== undefined) {
    payload.category_id = updates.category_id ?? slugToId[updates.category];
  }
  if (updates.category_id !== undefined) {
    payload.category_id = updates.category_id;
  }

  const raw = await apiPut(`/menu-items/${id}`, payload);
  return mapItem(raw, idToSlug);
};

export const deleteMenuItem = async (id: string): Promise<void> => {
  await apiDelete(`/menu-items/${id}`);
};

export const fetchCategories = async (): Promise<{ id: string; label: string }[]> => {
  try {
    const cats: any[] = await apiGet('/categories/');
    return cats.map(c => ({ id: c.slug, label: c.name }));
  } catch {
    // Fallback to static data if API is unreachable
    return [...CATEGORIES];
  }
};
