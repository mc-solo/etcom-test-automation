import type { Locator, Page } from '@playwright/test';

export class DetailPage {
  readonly seenStat: Locator;
  readonly daysLeftStat: Locator;

  constructor(private readonly page: Page) {
    // Mobile and desktop stat bars both render; one is hidden.
    this.seenStat = page.locator('p').filter({ hasText: /^\s*Seen/ }).filter({ visible: true }).first();
    this.daysLeftStat = page.getByText(/\d+ days left|1 day left|Expires today/).filter({ visible: true }).first();
  }

  async goto(urlOrSlug: string): Promise<void> {
    await this.page.goto(urlOrSlug.startsWith('/') || urlOrSlug.startsWith('http')
      ? urlOrSlug
      : `/products/${urlOrSlug}`);
  }

  title(text: string): Locator {
    return this.page.getByText(text).filter({ visible: true }).first();
  }
}
