'use strict';
const fs = require('fs');
const path = require('path');

async function migrate(db) {
  await db.exec('CREATE TABLE IF NOT EXISTS schema_migrations (name TEXT PRIMARY KEY, applied_at TEXT NOT NULL)');
  const dir = path.join(__dirname, 'migrations');
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.sql')).sort();
  const done = new Set((await db.query('SELECT name FROM schema_migrations')).map((r) => r.name));
  const applied = [];
  for (const f of files) {
    if (done.has(f)) continue;
    const sql = fs.readFileSync(path.join(dir, f), 'utf8');
    await db.exec(sql);
    await db.run('INSERT INTO schema_migrations (name, applied_at) VALUES (?, ?)', [f, new Date().toISOString()]);
    applied.push(f);
  }
  return applied;
}

module.exports = { migrate };

if (require.main === module) {
  const { loadConfig } = require('../config');
  const { createDb } = require('./index');
  (async () => {
    const db = await createDb(loadConfig());
    const applied = await migrate(db);
    console.log(applied.length ? 'Applied: ' + applied.join(', ') : 'Database is up to date.');
    await db.close();
  })().catch((e) => { console.error(e); process.exit(1); });
}
