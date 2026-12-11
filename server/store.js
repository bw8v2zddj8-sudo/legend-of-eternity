const fs = require('node:fs/promises');
const path = require('node:path');
const FILE = path.join(__dirname, '..', 'data', 'db.json');
const initial = { users: [], sessions: [], nextId: 1 };
let queue = Promise.resolve();
let poolPromise;
async function pool() {
  if (!process.env.DATABASE_URL) return null;
  if (!poolPromise) poolPromise = (async () => {
    const { Pool } = require('pg');
    const p = new Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.PGSSL === 'disable' ? false : { rejectUnauthorized: false }, max: 5 });
    await p.query('CREATE TABLE IF NOT EXISTS game_state (id SMALLINT PRIMARY KEY CHECK (id = 1), data JSONB NOT NULL)');
    await p.query('INSERT INTO game_state (id, data) VALUES (1, $1::jsonb) ON CONFLICT (id) DO NOTHING', [JSON.stringify(initial)]);
    return p;
  })();
  return poolPromise;
}
async function read() {
  const p = await pool();
  if (p) { const r = await p.query('SELECT data FROM game_state WHERE id = 1'); return r.rows[0]?.data || structuredClone(initial); }
  try { return JSON.parse(await fs.readFile(FILE, 'utf8')); }
  catch (e) { if (e.code !== 'ENOENT') throw e; await write(initial); return structuredClone(initial); }
}
async function write(db) {
  const p = await pool();
  if (p) { await p.query('UPDATE game_state SET data = $1::jsonb WHERE id = 1', [JSON.stringify(db)]); return; }
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  const tmp = FILE + '.tmp';
  await fs.writeFile(tmp, JSON.stringify(db, null, 2), { mode: 0o600 });
  await fs.rename(tmp, FILE);
}
async function update(fn) {
  const p = await pool();
  if (p) {
    const client = await p.connect();
    try {
      await client.query('BEGIN');
      const r = await client.query('SELECT data FROM game_state WHERE id = 1 FOR UPDATE');
      const db = r.rows[0]?.data || structuredClone(initial);
      const result = await fn(db);
      await client.query('UPDATE game_state SET data = $1::jsonb WHERE id = 1', [JSON.stringify(db)]);
      await client.query('COMMIT');
      return result;
    } catch (e) { await client.query('ROLLBACK'); throw e; }
    finally { client.release(); }
  }
  const task = queue.then(async () => { const db = await read(); const result = await fn(db); await write(db); return result; });
  queue = task.catch(() => {}); return task;
}
module.exports = { read, update };
