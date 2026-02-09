import { test, expect } from '@playwright/test';

test('API smoke: GET /tasks/1 returns array', async ({ request }) => {
  const res = await request.get('http://localhost:3000/tasks/1');
  expect(res.status()).toBe(200);

  const body = await res.json();
  expect(Array.isArray(body)).toBeTruthy();
});
