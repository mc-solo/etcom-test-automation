import { test as base, request, type Page } from '@playwright/test';
import { ApiClient } from '../api/client';
import type { Role } from '../api/types';
import { API_BASE_URL, assertWriteTargetAllowed } from '../config/env';
import { deleteListing } from '../data/listings';
import { DetailPage } from '../pages/detail.page';
import { HomePage } from '../pages/home.page';
import { LoginPage } from '../pages/login.page';

/**
 * Role fixtures sign in through the backend test-only auth
 * helper (e-commerce issue #94): Telegram is the only real
 * sign-in and cannot be automated. The helper exists only
 * in local/testing, so authenticated fixtures also refuse
 * to run against live.
 */
async function roleApi(role: Role): Promise<{ api: ApiClient; dispose: () => Promise<void> }> {
  assertWriteTargetAllowed();
  const context = await request.newContext({ baseURL: `${API_BASE_URL}/` });
  const { status, body } = await new ApiClient(context).post<{ data: { token: string } }>(
    '/testing/auth/token',
    { role },
  );
  if (status !== 200 || !body?.data?.token) {
    await context.dispose();
    throw new Error(
      `Test auth failed for role ${role} (status ${status}). ` +
        'Is ET COM running locally, seeded (php artisan db:seed), with the testing auth helper merged?',
    );
  }
  const authed = await request.newContext({
    baseURL: `${API_BASE_URL}/`,
    extraHTTPHeaders: { Authorization: `Bearer ${body.data.token}` },
  });
  return {
    api: new ApiClient(authed),
    dispose: async () => {
      await authed.dispose();
      await context.dispose();
    },
  };
}

/** Sign a browser page in as a seeded role (UI tests). */
export async function loginAs(page: Page, role: Role): Promise<void> {
  assertWriteTargetAllowed();
  await page.goto(`/testing/login/${role}`);
}

interface Fixtures {
  guestApi: ApiClient;
  userApi: ApiClient;
  seller2Api: ApiClient;
  moderatorApi: ApiClient;
  adminApi: ApiClient;
  /** Register listings a test creates; deleted after the test. */
  createdListings: { track: (api: ApiClient, id: number) => void };
  homePage: HomePage;
  detailPage: DetailPage;
  loginPage: LoginPage;
}

export const test = base.extend<Fixtures>({
  guestApi: async ({}, use) => {
    const context = await request.newContext({ baseURL: `${API_BASE_URL}/` });
    await use(new ApiClient(context));
    await context.dispose();
  },
  userApi: async ({}, use) => {
    const { api, dispose } = await roleApi('user');
    await use(api);
    await dispose();
  },
  seller2Api: async ({}, use) => {
    const { api, dispose } = await roleApi('seller2');
    await use(api);
    await dispose();
  },
  moderatorApi: async ({}, use) => {
    const { api, dispose } = await roleApi('moderator');
    await use(api);
    await dispose();
  },
  adminApi: async ({}, use) => {
    const { api, dispose } = await roleApi('admin');
    await use(api);
    await dispose();
  },
  createdListings: async ({}, use) => {
    const tracked: Array<{ api: ApiClient; id: number }> = [];
    await use({
      track: (api, id) => tracked.push({ api, id }),
    });
    for (const { api, id } of tracked.reverse()) {
      await deleteListing(api, id).catch(() => undefined);
    }
  },
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  detailPage: async ({ page }, use) => {
    await use(new DetailPage(page));
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
});

export { expect } from '@playwright/test';
