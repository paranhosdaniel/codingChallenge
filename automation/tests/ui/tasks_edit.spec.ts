import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { DashboardPage } from '../../pages/DashboardPage';
import { TaskFormPage } from '../../pages/TaskFormPage';
import { openDb } from '../../db/dbClient';
import path from 'path';
import { fileURLToPath } from 'url';

// ESM-safe __dirname replacement
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Typed DB row
type TaskRow = {
  id: number;
  user_id: number;
  title: string;
  description: string;
  status: string;
};

function dashboardFileUrl() {
  const p = path.resolve(__dirname, '..', '..', '..', 'ui', 'dashboard.html');
  return `file://${p.replace(/\\/g, '/')}`;
}

test('UI edit task updates API + DB', async ({ page, request }) => {
  const userId = 1;

  // Seed task via API (deterministic)
  const title = `EditMe ${Date.now()}`;
  const createRes = await request.post('http://localhost:3000/tasks', {
    data: { user_id: userId, title, description: 'Before', status: 'pending' },
  });

  const createText = await createRes.text();
  expect(createRes.status(), createText).toBe(200);
  const createdId = JSON.parse(createText).id as number;

  // Login
  const login = new LoginPage(page);
  await login.goto();
  await login.login('alice@mail.com', 'alice123');

  const dashboard = new DashboardPage(page);
  await dashboard.assertLoaded();

  // Find row by title and click Edit
  const row = page.locator('#tasksTable tbody tr', { hasText: title });
  await expect(row).toBeVisible();

  await Promise.all([
    page.waitForURL(/task_form\.html/i),
    row.getByRole('button', { name: /edit/i }).click(),
  ]);

  const form = new TaskFormPage(page);
  await form.assertLoaded();

  // Wait for prefilled data
  await expect(page.locator('#title')).toHaveValue(title, { timeout: 10000 });

  const newTitle = `${title} UPDATED`;
  const newDescription = 'After';
  const newStatus: 'pending' | 'completed' = 'completed';

  await form.fillAndSubmit(newTitle, newDescription, newStatus);

  // Ensure update completed
  await expect(page.locator('#message')).toHaveText(
    /Task updated|Error saving task/,
    { timeout: 10000 }
  );

  // Navigate back (UI does not auto-redirect)
  await page.goto(dashboardFileUrl());
  await dashboard.assertLoaded();

  // UI assertion
  await expect.poll(async () => {
    const tasksUi = await dashboard.getDisplayedTasks();
    return tasksUi.some(
      t =>
        t.title === newTitle &&
        t.description === newDescription &&
        t.status === newStatus
    );
  }, { timeout: 10000 }).toBe(true);

  // API assertion
  const apiRes = await request.get(`http://localhost:3000/tasks/${userId}`);
  expect(apiRes.status(), await apiRes.text()).toBe(200);
  const tasks: Array<{ id: number; title: string; description: string; status: string }> =
    await apiRes.json();

  const updated = tasks.find(t => t.id === createdId);
  expect(updated).toBeTruthy();
  expect(updated!.title).toBe(newTitle);
  expect(updated!.description).toBe(newDescription);
  expect(updated!.status).toBe(newStatus);

  // DB assertion
  const db = openDb();
  try {
    const rowDb = db
      .prepare<TaskRow>(
        'SELECT id, user_id, title, description, status FROM tasks WHERE id = ?'
      )
      .get(createdId);

    expect(rowDb).toBeTruthy();
    expect(rowDb!.title).toBe(newTitle);
    expect(rowDb!.description).toBe(newDescription);
    expect(rowDb!.status).toBe(newStatus);
  } finally {
    db.close();
  }

  // Cleanup
  await request.delete(`http://localhost:3000/tasks/${createdId}`);
});
