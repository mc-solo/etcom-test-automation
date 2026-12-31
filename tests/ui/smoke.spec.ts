import { expect, test } from '../../src/fixtures/test';

test.describe('guest browsing UI @smoke', () => {
  test('home loads with search and listing cards @live', async ({ homePage, page }) => {
    await homePage.goto();

    await expect(homePage.searchInput).toBeVisible();
    await expect(page).toHaveTitle(/ET COM|እጅ በእጅ/i);
    await expect(homePage.listingLinks().first()).toBeVisible();
  });

  test('opening a listing shows detail stats @live', async ({ homePage, detailPage }) => {
    await homePage.goto();
    await homePage.listingLinks().first().click();

    await expect(detailPage.seenStat).toBeVisible();
    await expect(detailPage.daysLeftStat).toBeVisible();
  });

  test('login page offers Telegram and Google coming soon, no email form @live', async ({
    loginPage,
    page,
  }) => {
    await loginPage.goto();

    await expect(loginPage.telegramButton).toBeVisible();
    await expect(loginPage.googleButton).toBeVisible();
    await expect(loginPage.browseAsGuest).toBeVisible();
    await expect(page.locator('input[type="password"]')).toHaveCount(0);
    await expect(page.locator('input[type="email"]')).toHaveCount(0);
  });

  test('guest tapping watchlist hits the login gate', async ({ page }) => {
    await page.goto('/user/watchlist');
    await expect(page).toHaveURL(/\/login/);
  });

  test('mobile home shows the floating Post button', async ({ homePage }, testInfo) => {
    test.skip(testInfo.project.name !== 'ui-mobile', 'Mobile only');
    await homePage.goto();
    await expect(homePage.floatingPostButton).toBeVisible();
  });

  test('no horizontal overflow on home @live', async ({ homePage, page }) => {
    await homePage.goto();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });
});
