import { test, expect } from '@playwright/test';
import { openDb } from '../../db/dbClient';

test.describe('API ↔ DB consistency', () => {
  test('POST /tasks persists row in SQLite', async ({ request }) => {
    const payload = {
      user_id: 1,
      title: `API-DB Task ${Date.now()}`,
      description: 'Created via API, verified in DB',
      status: 'pending',
    };

    let createdId: number | undefined;
    const db = openDb();

    try {
      // 1) Create via API
      const createRes = await request.post('http://localhost:3000/tasks', { data: payload });
      const createText = await createRes.text();
      expect(createRes.status(), createText).toBe(200);

      const createBody = JSON.parse(createText);
      expect(createBody).toHaveProperty('id');
      createdId = createBody.id as number;

      // 2) Verify in DB
      const row = db
        .prepare('SELECT id, user_id, title, description, status FROM tasks WHERE id = ?')
        .get(createdId);

      expect(row, 'Task row should exist in DB').toBeTruthy();
      expect(row.id).toBe(createdId);
      expect(row.user_id).toBe(payload.user_id);
      expect(row.title).toBe(payload.title);
      expect(row.description).toBe(payload.description);
      expect(row.status).toBe(payload.status);
    } finally {
      // Cleanup to keep DB stable across runs
      if (createdId) {
        await request.delete(`http://localhost:3000/tasks/${createdId}`);
      }
      db.close();
    }
  });

  test('DELETE /tasks/:id removes row in SQLite', async ({ request }) => {
    const payload = {
      user_id: 1,
      title: `ToDelete ${Date.now()}`,
      description: 'Will be deleted',
      status: 'pending',
    };

    // 1) Create first
    const createRes = await request.post('http://localhost:3000/tasks', { data: payload });
    const createText = await createRes.text();
    expect(createRes.status(), createText).toBe(200);

    const createBody = JSON.parse(createText);
    const id = createBody.id as number;
    expect(typeof id).toBe('number');

    // 2) Delete via API
    const delRes = await request.delete(`http://localhost:3000/tasks/${id}`);
    const delText = await delRes.text();
    expect(delRes.status(), delText).toBe(200);

    const delBody = JSON.parse(delText);
    // Endpoint returns { deleted: this.changes }
    expect(delBody.deleted).toBe(1);

    // 3) Verify in DB
    const db = openDb();
    try {
      const row = db.prepare('SELECT id FROM tasks WHERE id = ?').get(id);
      expect(row, 'Task row should be deleted from DB').toBeFalsy();
    } finally {
      db.close();
    }
  });

  test('POST /tasks rejects invalid status (DB constraint)', async ({ request }) => {
    const payload = {
      user_id: 1,
      title: `InvalidStatus ${Date.now()}`,
      description: 'Should fail due to DB constraint',
      status: 'open', // invalid
    };

    const res = await request.post('http://localhost:3000/tasks', { data: payload });
    expect(res.status()).toBe(500);

    const bodyText = await res.text();
    expect(bodyText).toContain('SQLITE_CONSTRAINT');
    expect(bodyText).toContain("status IN ('pending','completed')");
  });
});
