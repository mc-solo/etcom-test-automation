import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { ApiClient } from '../api/client';
import type { Category, Product } from '../api/types';
import { assertWriteTargetAllowed } from '../config/env';

const IMAGE_PATH = path.join(__dirname, '..', '..', 'test-data', 'listing.jpg');

/** Unique per test so parallel tests never collide in search. */
export function uniqueTitle(label = 'listing'): string {
  return `AUTO-${label}-${Date.now()}-${Math.floor(Math.random() * 100_000)}`;
}

export async function firstCategoryId(api: ApiClient): Promise<number> {
  const { status, body } = await api.get<{ data: Category[] }>('/categories');
  if (status !== 200 || !body.data?.length) {
    throw new Error(`Cannot load categories to build a listing (status ${status}). Is ET COM seeded?`);
  }
  // Electronics first when present: no tenure or fuel rules.
  const electronics = body.data.find((c) => c.name === 'Electronics');
  return (electronics ?? body.data[0]).id;
}

export interface ListingOverrides {
  title?: string;
  price?: number;
  location?: string;
  description?: string;
  categoryId?: number;
}

/**
 * Create a real listing through the API as the given role.
 * Callers own cleanup: delete it in the test or register it
 * with the createdListings fixture.
 */
export async function createListing(api: ApiClient, overrides: ListingOverrides = {}): Promise<Product> {
  assertWriteTargetAllowed();
  const categoryId = overrides.categoryId ?? (await firstCategoryId(api));

  const { status, body } = await api.postMultipart<{ data: Product }>('/products', {
    title: overrides.title ?? uniqueTitle(),
    category_id: categoryId,
    price: overrides.price ?? 1500,
    location: overrides.location ?? 'Addis Ababa',
    description: overrides.description ?? 'Created by the Playwright automation suite.',
    negotiable: 0,
    'images[0]': {
      name: 'listing.jpg',
      mimeType: 'image/jpeg',
      buffer: readFileSync(IMAGE_PATH),
    },
  });

  if (status !== 201) {
    throw new Error(`Listing create failed (${status}): ${JSON.stringify(body)}`);
  }
  return body.data;
}

export async function deleteListing(api: ApiClient, id: number): Promise<number> {
  const { status } = await api.delete(`/products/${id}`);
  return status;
}
