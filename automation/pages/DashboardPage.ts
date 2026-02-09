import { Page, expect } from '@playwright/test';

export type UiTask = {
  title: string;
  description: string;
  status: string;
};

export class DashboardPage {
  constructor(private page: Page) {}

  async assertLoaded() {
    await expect(this.page).toHaveURL(/dashboard\.html/i);
    await expect(this.page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
    await expect(this.page.locator('#tasksTable')).toBeVisible();
  }

  async getDisplayedTasks(): Promise<UiTask[]> {
    const rows = this.page.locator('#tasksTable tbody tr');
    const count = await rows.count();
    if (count === 0) return [];

    const tasks: UiTask[] = [];

    for (let i = 0; i < count; i++) {
      const row = rows.nth(i);

      // Columns: Title, Description, Status, Actions
      const title = (await row.locator('td').nth(0).textContent())?.trim() ?? '';
      const description = (await row.locator('td').nth(1).textContent())?.trim() ?? '';
      const status = (await row.locator('td').nth(2).textContent())?.trim() ?? '';

      // Only push if row is meaningful
      if (title) tasks.push({ title, description, status });
    }

    return tasks;
  }
}
