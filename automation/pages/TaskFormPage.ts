import { Page, expect } from '@playwright/test';

export class TaskFormPage {
  private page: Page;
  constructor(page: Page) {
    this.page = page;
  }

  async assertLoaded() {
    await expect(this.page).toHaveURL(/task_form\.html/i);
    await expect(this.page.getByRole('heading', { name: 'Create/Edit Task' })).toBeVisible();
    await expect(this.page.locator('#taskForm')).toBeVisible();
  }

  async fill(
    title: string,
    description: string,
    status: 'pending' | 'completed'
  ) {
    await this.page.locator('#title').fill(title);
    await this.page.locator('#description').fill(description);
    await this.page.locator('#status').selectOption(status);
  }

  async submit() {
    await this.page.getByRole('button', { name: 'Submit' }).click();

    // app.js writes a result message after create/update
    await expect(this.page.locator('#message')).toHaveText(
      /Task (created|updated)|Error saving task/,
      { timeout: 10000 }
    );
  }

  async fillAndSubmit(
    title: string,
    description: string,
    status: 'pending' | 'completed'
  ) {
    await this.fill(title, description, status);
    await this.submit();
  }
}
