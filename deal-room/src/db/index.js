'use strict';
/**
 * Thin portable DB layer: Postgres when DATABASE_URL is set, otherwise file-based SQLite (node:sqlite).
 * SQL is written once with `?` placeholders and is valid on both engines.
 */
const fs = require('fs');
const path = require('path');

function toPg(sql) { let i = 0; return sql.replace(/\?/g, () => '$' + (++i)); }

async function createDb(config) {
  if (config.databaseUrl) {
    const { Pool } = require('pg');
    const pool = new Pool({
      connectionString: config.databaseUrl,
      ssl: /sslmode=disable|localhost|127\.0\.0\.1/.test(config.databaseUrl) ? false : { rejectUnauthorized: false },
    });
    const wrap = (client) => ({
      dialect: 'postgres',
      async query(sql, params = []) { return (await client.query(toPg(sql), params)).rows; },
      async run(sql, params = []) { const r = await client.query(toPg(sql), params); return { changes: r.rowCount }; },
    });
    const base = wrap(pool);
    return {
      ...base,
      async tx(fn) {
        const client = await pool.connect();
        try {
          await client.query('BEGIN');
          const out = await fn(wrap(client));
          await client.query('COMMIT');
          return out;
        } catch (e) { try { await client.query('ROLLBACK'); } catch (_) {} throw e; }
        finally { client.release(); }
      },
      async exec(sql) { await pool.query(sql); },
      async close() { await pool.end(); },
    };
  }
  const { DatabaseSync } = require('node:sqlite');
  const file = config.sqlitePath === ':memory:' ? ':memory:' : config.sqlitePath;
  if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true });
  const sdb = new DatabaseSync(file);
  sdb.exec('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;');
  let chain = Promise.resolve();
  const api = {
    dialect: 'sqlite',
    async query(sql, params = []) { return sdb.prepare(sql).all(...params); },
    async run(sql, params = []) { const r = sdb.prepare(sql).run(...params); return { changes: Number(r.changes) }; },
    async exec(sql) { sdb.exec(sql); },
    tx(fn) {
      // Serialize transactions: one SQLite connection, async callers.
      const next = chain.then(async () => {
        sdb.exec('BEGIN');
        try { const out = await fn(api); sdb.exec('COMMIT'); return out; }
        catch (e) { try { sdb.exec('ROLLBACK'); } catch (_) {} throw e; }
      });
      chain = next.catch(() => {});
      return next;
    },
    async close() { sdb.close(); },
  };
  return api;
}

module.exports = { createDb };
