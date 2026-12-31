import type { Locator, Page } from '@playwright/test';

export class HomePage {
  readonly searchInput: Locator;
  readonly floatingPostButton: Locator;

  constructor(private readonly page: Page) {
    // Desktop and mobile search bars both render; one is hidden.
    this.searchInput = page.locator('input[placeholder="Search anything"]:visible').first();
    this.floatingPostButton = page.getByTestId('floating-post-button');
  }

  async goto(): Promise<void> {
    await this.page.goto('/');
  }

  /** Listing cards link to the detail page. */
  listingLinks(): Locator {
    return this.page.locator('a[href^="/products/"]').filter({
      has: this.page.locator('img'),
    });
  }

  async search(term: string): Promise<void> {
    await this.searchInput.click();
    await this.searchInput.fill(term);
  }
}
