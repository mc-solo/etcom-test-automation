import { expect, test } from '../../src/fixtures/test';
import { createListing, uniqueTitle } from '../../src/data/listings';

/**
 * First end-to-end journey: a seller posts through the API,
 * a guest finds the listing on the home page and opens it.
 * The full journey set from docs/TEST-PLAN.md lands in the
 * e2e phase; this one proves the harness end to end.
 */
test('seller listing appears on home and opens with stats @e2e @smoke', async ({
  userApi,
  createdListings,
  homePage,
  detailPage,
  page,
}) => {
  const title = uniqueTitle('journey');
  const listing = await createListing(userApi, { title });
  createdListings.track(userApi, listing.id);

  await homePage.goto();
  await expect(page.getByText(title).filter({ visible: true }).first()).toBeVisible();

  await detailPage.goto(listing.url);
  await expect(detailPage.title(title)).toBeVisible();
  await expect(detailPage.seenStat).toBeVisible();
  await expect(detailPage.daysLeftStat).toBeVisible();
});
