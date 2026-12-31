import { expect, test } from '../../src/fixtures/test';
import type { Paginated, Product } from '../../src/api/types';

test.describe('search API @smoke', () => {
  test('suggestions return products and categories shape @live', async ({ guestApi }) => {
    const list = await guestApi.get<Paginated<Product>>('/products?per_page=1');
    test.skip(list.body.data.length === 0, 'No seeded listings to search');
    const term = list.body.data[0].title.split(/\s+/)[0].slice(0, 12);

    const { status, body } = await guestApi.get<{
      suggestions: string[];
      products: Array<{ id: number; title: string; price: number }>;
      categories: Array<{ id: number; name: string }>;
    }>(`/search/suggestions?q=${encodeURIComponent(term)}`);

    expect(status).toBe(200);
    expect(Array.isArray(body.suggestions)).toBe(true);
    expect(Array.isArray(body.products)).toBe(true);
    expect(Array.isArray(body.categories)).toBe(true);
  });

  test('facets return locations, categories and sorts @live', async ({ guestApi }) => {
    const { status, body } = await guestApi.get<{
      data: { locations: unknown[]; categories: unknown[]; sorts: unknown };
    }>('/products/facets');

    expect(status).toBe(200);
    expect(body.data.locations.length).toBeGreaterThan(0);
    expect(body.data.categories.length).toBeGreaterThan(0);
    expect(body.data.sorts).toBeTruthy();
  });
});
