const fs = require('node:fs/promises');
const path = require('node:path');
const FILE = path.join(__dirname, '..', 'data', 'db.json');
const sections = require('./state-sections');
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
    // Migration is atomic; the original row remains as a pre-migration snapshot.
    const c = await p.connect();
    try {
      await c.query('BEGIN');
      const legacy = await c.query('SELECT data FROM game_state WHERE id=1 FOR UPDATE');
      await c.query('CREATE TABLE IF NOT EXISTS game_sections (key TEXT PRIMARY KEY, value JSONB NOT NULL)');
      await c.query('CREATE TABLE IF NOT EXISTS game_schema (id SMALLINT PRIMARY KEY, version INTEGER NOT NULL)');
      const marker = await c.query('SELECT version FROM game_schema WHERE id=1');
      if (!marker.rowCount) {
        for (const [key,value] of sections.split(legacy.rows[0].data)) await c.query('INSERT INTO game_sections(key,value) VALUES($1,$2::jsonb)',[key,value]);
        await c.query('INSERT INTO game_schema(id,version) VALUES(1,37)');
      } else if (marker.rows[0].version !== 37) throw Error('Unsupported database schema');
      await c.query('COMMIT');
    } catch(e) { await c.query('ROLLBACK'); throw e; } finally { c.release(); }
    return p;
  })();
  return poolPromise;
}
async function read() {
  const p = await pool();
  if (p) { const r = await p.query('SELECT key,value FROM game_sections'); return sections.join(r.rows); }
  try { return JSON.parse(await fs.readFile(FILE, 'utf8')); }
  catch (e) { if (e.code !== 'ENOENT') throw e; await write(initial); return structuredClone(initial); }
}
async function write(db) {
  const p = await pool();
  if (p) throw Error('Direct database writes are not supported');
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
      await client.query('SELECT id FROM game_state WHERE id = 1 FOR UPDATE');
      const r = await client.query('SELECT key,value FROM game_sections');
      const db = sections.join(r.rows);
      const before = new Map(sections.split(db));
      const result = await fn(db);
      const diff = sections.changes(before,db);
      for (const key of diff.remove) await client.query('DELETE FROM game_sections WHERE key=$1',[key]);
      for (const [key,value] of diff.put) await client.query('INSERT INTO game_sections(key,value) VALUES($1,$2::jsonb) ON CONFLICT(key) DO UPDATE SET value=EXCLUDED.value',[key,value]);
      await client.query('COMMIT');
      return result;
    } catch (e) { await client.query('ROLLBACK'); throw e; }
    finally { client.release(); }
  }
  const task = queue.then(async () => { const db = await read(); const result = await fn(db); await write(db); return result; });
  queue = task.catch(() => {}); return task;
}
module.exports = { read, update };
