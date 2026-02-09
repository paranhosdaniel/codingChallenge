import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { DashboardPage } from '../../pages/DashboardPage';

test.describe('UI ↔ API consistency', () => {
  test('Dashboard tasks table matches GET /tasks/:userId', async ({ page, request }) => {
    // Credentials from index.html defaults
    const email = 'alice@mail.com';
    const password = 'alice123';

    // If your seed maps Alice to another ID, change this (but usually Alice is 1)
    const userId = 1;

    const login = new LoginPage(page);
    await login.goto();
    await login.login(email, password);

    const dashboard = new DashboardPage(page);
    await dashboard.assertLoaded();

   // API tasks
const apiRes = await request.get(`http://localhost:3000/tasks/${userId}`);
expect(apiRes.status(), await apiRes.text()).toBe(200);
const apiTasks: Array<{ title: string; description: string; status: string }> = await apiRes.json();

// Wait until UI finishes rendering all rows (prevents 11 vs 12 race)
await expect.poll(async () => {
  return await page.locator('#tasksTable tbody tr').count();
}, { timeout: 10000 }).toBe(apiTasks.length);

// UI tasks (after render stabilizes)
const uiTasks = await dashboard.getDisplayedTasks();


    // Compare exact set of rows by title|description|status
    const normalize = (t: { title: string; description: string; status: string }) =>
      `${t.title}`.trim().toLowerCase() +
      '|' +
      `${t.description ?? ''}`.trim().toLowerCase() +
      '|' +
      `${t.status}`.trim().toLowerCase();

    const uiSet = new Set(uiTasks.map(normalize));
    const apiSet = new Set(apiTasks.map(normalize));

    expect(uiSet).toEqual(apiSet);
  });
});
