import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { DashboardPage } from '../../pages/DashboardPage';
import { openDb } from '../../db/dbClient';

test('UI delete task removes from API + DB', async ({ page, request }) => {
  const userId = 1;

  // Seed task via API
  const title = `DeleteMe ${Date.now()}`;
  const createRes = await request.post('http://localhost:3000/tasks', {
    data: { user_id: userId, title, description: 'To be deleted', status: 'pending' },
  });
  const createText = await createRes.text();
  expect(createRes.status(), createText).toBe(200);
  const createdId = JSON.parse(createText).id as number;

  const login = new LoginPage(page);
  await login.goto();
  await login.login('alice@mail.com', 'alice123');

  const dashboard = new DashboardPage(page);
  await dashboard.assertLoaded();

  // Find row and click Delete
  const row = page.locator('#tasksTable tbody tr', { hasText: title });
  await expect(row).toBeVisible();

  // Adjust label if your UI uses something else (e.g., "Remove")
  await row.getByRole('button', { name: /delete/i }).click();

  // If your UI shows confirm(), Playwright needs to accept it:
  page.on('dialog', d => d.accept());

  // Wait until row disappears (UI feedback)
  await expect(page.locator('#tasksTable tbody tr', { hasText: title })).toHaveCount(0);

  // Verify API no longer returns it
  const apiRes = await request.get(`http://localhost:3000/tasks/${userId}`);
  expect(apiRes.status(), await apiRes.text()).toBe(200);
  const tasks: Array<{ id: number }> = await apiRes.json();
  expect(tasks.some(t => t.id === createdId)).toBe(false);

  // Verify DB no longer contains it
  const db = openDb();
  try {
    const rowDb = db.prepare('SELECT id FROM tasks WHERE id = ?').get(createdId);
    expect(rowDb).toBeFalsy();
  } finally {
    db.close();
  }
});
