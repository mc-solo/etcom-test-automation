import { expect, test } from '../../src/fixtures/test';
import type { Product, User } from '../../src/api/types';
import { createListing } from '../../src/data/listings';
import { errorSchema, userSchema } from '../../src/schemas/schemas';

test.describe('auth and RBAC API @smoke', () => {
  test('guest gets 401 on protected routes @live', async ({ guestApi }) => {
    for (const path of ['/auth/me', '/my/products', '/watchlist']) {
      const { status, body } = await guestApi.get(path);
      expect(status, path).toBe(401);
      errorSchema.parse(body);
    }
  });

  test('each seeded role can read its own profile', async ({
    userApi,
    seller2Api,
    moderatorApi,
    adminApi,
  }) => {
    const cases = [
      [userApi, 'user'],
      [seller2Api, 'user'],
      [moderatorApi, 'moderator'],
      [adminApi, 'admin'],
    ] as const;

    for (const [api, role] of cases) {
      const { status, body } = await api.get<{ data: User }>('/auth/me');
      expect(status).toBe(200);
      userSchema.parse(body.data);
      expect(body.data.role).toBe(role);
    }
  });

  test('normal user gets 403 on staff routes', async ({ userApi }) => {
    for (const path of ['/moderation/reports', '/admin/analytics', '/admin/users', '/admin/audit-logs']) {
      const { status } = await userApi.get(path);
      expect(status, path).toBe(403);
    }
  });

  test('moderator can read reports but not admin users', async ({ moderatorApi }) => {
    expect((await moderatorApi.get('/moderation/reports')).status).toBe(200);
    expect((await moderatorApi.get('/admin/users')).status).toBe(403);
  });

  test('admin can read analytics and audit logs', async ({ adminApi }) => {
    expect((await adminApi.get('/admin/analytics')).status).toBe(200);
    expect((await adminApi.get('/admin/audit-logs')).status).toBe(200);
  });

  test('watchlist toggles on and off', async ({ userApi, seller2Api, createdListings }) => {
    const listing = await createListing(userApi);
    createdListings.track(userApi, listing.id);

    const on = await seller2Api.post<{ data: { is_watchlisted: boolean } }>(
      `/products/${listing.id}/watchlist`,
    );
    expect(on.status).toBe(201);
    expect(on.body.data.is_watchlisted).toBe(true);

    const list = await seller2Api.get<{ data: Product[] }>('/watchlist');
    expect(list.body.data.some((p) => p.id === listing.id)).toBe(true);

    const off = await seller2Api.post<{ data: { is_watchlisted: boolean } }>(
      `/products/${listing.id}/watchlist`,
    );
    expect(off.status).toBe(200);
    expect(off.body.data.is_watchlisted).toBe(false);
  });
});
