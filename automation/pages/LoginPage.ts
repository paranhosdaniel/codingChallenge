import { Page, expect } from '@playwright/test';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export class LoginPage {
  constructor(private page: Page) {}

  async goto() {
    const uiPath = path.resolve(__dirname, '..', '..', 'ui', 'index.html');
    const url = `file://${uiPath.replace(/\\/g, '/')}`;
    await this.page.goto(url);
    await expect(this.page.getByRole('heading', { name: 'Login' })).toBeVisible();
  }

  async login(email: string, password: string) {
    await this.page.locator('#email').fill(email);
    await this.page.locator('#password').fill(password);

    await Promise.all([
      this.page.waitForURL(/dashboard\.html/i),
      this.page.getByRole('button', { name: 'Login' }).click(),
    ]);

    await expect(this.page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
  }
}
