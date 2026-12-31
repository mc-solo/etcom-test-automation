import { expect, test } from '../../src/fixtures/test';
import type { Category, Paginated, Product } from '../../src/api/types';
import { createListing, deleteListing, uniqueTitle } from '../../src/data/listings';
import { categorySchema, paginationMetaSchema, productSchema } from '../../src/schemas/schemas';

test.describe('listings API @smoke', () => {
  test('guest can list products with pagination meta @live', async ({ guestApi }) => {
    const { status, body } = await guestApi.get<Paginated<Product>>('/products?per_page=5');

    expect(status).toBe(200);
    expect(Array.isArray(body.data)).toBe(true);
    paginationMetaSchema.parse(body.meta);
    for (const product of body.data) {
      productSchema.parse(product);
    }
  });

  test('guest can list categories with subcategories @live', async ({ guestApi }) => {
    const { status, body } = await guestApi.get<{ data: Category[] }>('/categories');

    expect(status).toBe(200);
    expect(body.data.length).toBeGreaterThan(0);
    for (const category of body.data) {
      categorySchema.parse(category);
    }
  });

  test('guest can read announcements @live', async ({ guestApi }) => {
    const { status, body } = await guestApi.get<{ data: unknown[] }>('/announcements');

    expect(status).toBe(200);
    expect(Array.isArray(body.data)).toBe(true);
  });

  test('guest can open a listing detail with stats @live', async ({ guestApi }) => {
    const list = await guestApi.get<Paginated<Product>>('/products?per_page=1');
    test.skip(list.body.data.length === 0, 'No seeded listings to open');
    const slug = list.body.data[0].slug;

    const { status, body } = await guestApi.get<{ data: Product }>(`/products/${slug}`);

    expect(status).toBe(200);
    productSchema.parse(body.data);
    expect(body.data.seller?.name).toBeTruthy();
    expect(body.data.images?.length ?? 0).toBeGreaterThan(0);
  });

  test('unknown listing returns 404 @live', async ({ guestApi }) => {
    const { status } = await guestApi.get('/products/no-such-listing-zzzzzzzz');
    expect(status).toBe(404);
  });

  test('seller creates a listing, reads it back, deletes it, then it is gone', async ({
    userApi,
    guestApi,
  }) => {
    const title = uniqueTitle('smoke');
    const created = await createListing(userApi, { title });

    const detail = await guestApi.get<{ data: Product }>(`/products/${created.slug}`);
    expect(detail.status).toBe(200);
    expect(detail.body.data.title).toBe(title);
    expect(detail.body.data.days_remaining).toBeGreaterThan(0);

    expect(await deleteListing(userApi, created.id)).toBe(200);

    const gone = await guestApi.get(`/products/${created.slug}`);
    expect(gone.status).toBe(410);
  });
});
