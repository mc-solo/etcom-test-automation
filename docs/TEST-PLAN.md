# ET COM test plan

API tests get priority. UI tests cover the visible product.
End-to-end tests are full journeys only, never a repeat of
regression coverage.

## Smoke (about 18 tests, target under 3 minutes)

Every PR and after every deploy. If smoke fails, the build is
not healthy.

API: list products with pagination meta, categories,
announcements, listing detail with seen and days remaining,
unknown listing 404, search suggestions, facets, guest 401 on
protected routes, each seeded role reads its profile, normal
user 403 on staff routes, moderator reads reports but not admin
users, admin reads analytics and audit logs, create then read
then delete a listing then 410, watchlist toggle on and off.

UI: guest home with search and cards, detail stats, login page
Telegram plus Google coming soon with no email form, guest
watchlist hits the login gate, mobile floating Post button, no
horizontal overflow.

## Regression (about 80 to 120 tests, nightly)

Mostly API:

- Listings: validation 422, title minimum, missing photo, more
  than 6 photos, cover index, edit own, cannot edit or delete
  another seller's listing, mark sold, category and subcategory
  rules, price and location filters, sort, pagination, facet
  counts, expired listing excluded everywhere with detail 410.
- Search: suggestion shape, empty query, no results, category
  search, rate limit.
- Watchlist and reports: persistence, own items only, report
  listing, report seller, duplicate report behaviour.
- RBAC matrix: guest, user, moderator, admin against every
  protected route, 401 vs 403 vs success.
- Moderation: hide, remove, restore with reason required, warn,
  suspend, unsuspend, suspended user blocked from posting.
- Admin: categories and subcategories CRUD, announcements CRUD
  and guest visibility, settings, analytics shape, audit log
  after admin delete, archived listings staff only with no
  contact details for moderators, feature listing, restore.
- Auth and profile: logout invalidates token, profile update,
  incomplete profile blocks posting, mobile auth error cases.
- Contract checks on every response: status, field types,
  pagination meta, error format for 401, 403, 404, 410, 422.
- UI: filter sheet with chips and URL state, post flow 4 steps
  location first with draft autosave, edit and delete with
  custom confirm, logout toast, watchlist star state, admin
  delete button only for admin on another seller's ad, moderator
  queue, dark crimson theme, accessibility checks on home,
  detail, login.
- Visual snapshots, kept small: home desktop, home mobile,
  detail desktop, detail mobile.

## End-to-end (7 journeys)

UI driven, API used for setup:

1. Seller posts in the UI, listing appears on home and search,
   buyer opens it and seen count increments.
2. Buyer watchlists from detail, star persists, item shows in
   Watchlist, remove works.
3. Seller edits price, marks sold, deletes, detail returns 410.
4. Buyer reports, moderator hides, public detail gone,
   moderator restores.
5. Admin deletes another seller's ad, 410 after, audit entry.
6. Admin creates category and announcement, guest sees both.
7. Expired listing seeded backdated: excluded from home and
   search, 410 on detail, archived record staff only.

## Performance (k6, separate phase)

Read-heavy load on the hot paths: home listings, search
suggestions, facets, listing detail, with p95 thresholds.
Never load test live cPanel without an explicit decision.
