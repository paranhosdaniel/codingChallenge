import path from 'path';
import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function openDb() {
  // Resolves to: <repo-root>/db/seed.db (repo-root is qa-ui-challenge)
  const dbPath = path.resolve(__dirname, '..', '..', 'db', 'seed.db');
  return new Database(dbPath);
}
