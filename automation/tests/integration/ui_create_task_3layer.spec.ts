import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { DashboardPage } from '../../pages/DashboardPage';
import { TaskFormPage } from '../../pages/TaskFormPage';
import { openDb } from '../../db/dbClient';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function dashboardFileUrl() {
  const p = path.resolve(__dirname, '..', '..', '..', 'ui', 'dashboard.html');
  return `file://${p.replace(/\\/g, '/')}`;
}

test('UI create task → API + DB reflect it (3-layer)', async ({ page, request }) => {
  const userId = 1;

  const login = new LoginPage(page);
  await login.goto();
  await login.login('alice@mail.com', 'alice123');

  const dashboard = new DashboardPage(page);
  await dashboard.assertLoaded();

  // Navigate to form
  await Promise.all([
    page.waitForURL(/task_form\.html/i),
    page.getByRole('button', { name: 'Create Task' }).click(),
  ]);

  const form = new TaskFormPage(page);
  await form.assertLoaded();

  const title = `UI Task ${Date.now()}`;
  const description = 'Created via UI, verified via API and DB';
  const status: 'pending' | 'completed' = 'pending';

  await form.fillAndSubmit(title, description, status);

  // Ensure save completed (app.js writes message)
  await expect(page.locator('#message')).toHaveText(/Task created|Task updated/, { timeout: 10000 });

  // Navigate back to dashboard (UI does not auto-redirect)
  await page.goto(dashboardFileUrl());
  await dashboard.assertLoaded();

  // UI assertion (wait until row appears)
  await expect.poll(async () => {
    const tasks = await dashboard.getDisplayedTasks();
    return tasks.some(t => t.title === title && t.description === description && t.status === status);
  }, { timeout: 10000 }).toBe(true);

  // API assertion
  const apiRes = await request.get(`http://localhost:3000/tasks/${userId}`);
  expect(apiRes.status(), await apiRes.text()).toBe(200);
  const apiTasks: Array<{ id: number; title: string; description: string; status: string }> = await apiRes.json();

  const created = apiTasks.find(t => t.title === title && t.description === description && t.status === status);
  expect(created, 'Created task should exist in API response').toBeTruthy();

  // DB assertion
  const db = openDb();
  try {
    const row = db
      .prepare('SELECT id, user_id, title, description, status FROM tasks WHERE id = ?')
      .get(created!.id);

    expect(row).toBeTruthy();
    expect(row.user_id).toBe(userId);
    expect(row.title).toBe(title);
    expect(row.description).toBe(description);
    expect(row.status).toBe(status);
  } finally {
    db.close();
  }

  // Cleanup
  await request.delete(`http://localhost:3000/tasks/${created!.id}`);
});
