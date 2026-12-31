import type { Locator, Page } from '@playwright/test';

export class LoginPage {
  readonly telegramButton: Locator;
  readonly googleButton: Locator;
  readonly browseAsGuest: Locator;

  constructor(private readonly page: Page) {
    this.telegramButton = page.getByText('Continue with Telegram').first();
    this.googleButton = page.getByText('Continue with Google').first();
    this.browseAsGuest = page.getByText('Browse as guest').first();
  }

  async goto(): Promise<void> {
    await this.page.goto('/login');
  }
}
