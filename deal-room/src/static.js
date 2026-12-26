'use strict';
/**
 * Serves the existing static site UNCHANGED, reproducing the Render Static Site behaviour
 * driven by the repo's own _redirects and _headers files (read at startup, never copied):
 *   - ordered redirect/rewrite rules (301 and 200), clean URLs (/jv -> jv.html), custom 404.html,
 *   - per-path response headers incl. CSP, and the apex -> www redirect.
 */
const fs = require('fs');
const path = require('path');

const BLOCKED_DIRS = new Set(['deal-room', 'server', 'scripts', 'node_modules', 'docs', 'market-report-seed']);
const BLOCKED_FILES = new Set(['_redirects', '_headers', 'package.json', 'package-lock.json', 'render.yaml']);
const BLOCKED_EXT = new Set(['.md', '.py', '.yml', '.yaml', '.sql', '.sqlite', '.env']);

function parseRedirects(file) {
  if (!fs.existsSync(file)) return [];
  return fs.readFileSync(file, 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#')).map((l) => {
    const [from, to, status] = l.split(/\s+/);
    return { from, to, status: parseInt(status || '301', 10) };
  }).filter((r) => r.from && r.to);
}

function globToRegex(g) {
  return new RegExp('^' + g.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$');
}
function parseHeaders(file) {
  if (!fs.existsSync(file)) return [];
  const blocks = []; let cur = null;
  fs.readFileSync(file, 'utf8').split('\n').forEach((raw) => {
    if (!raw.trim() || raw.trim().startsWith('#')) return;
    if (!/^\s/.test(raw)) { cur = { re: globToRegex(raw.trim()), headers: [] }; blocks.push(cur); return; }
    const i = raw.indexOf(':');
    if (cur && i > 0) cur.headers.push([raw.slice(0, i).trim(), raw.slice(i + 1).trim()]);
  });
  return blocks;
}

function createStatic(config) {
  const root = config.siteRoot;
  const redirects = parseRedirects(path.join(root, '_redirects'));
  const headerBlocks = parseHeaders(path.join(root, '_headers'));
  const redirectMap = new Map(redirects.map((r) => [r.from, r]));
  const notFoundPage = path.join(root, '404.html');

  function isBlocked(rel) {
    const parts = rel.split('/').filter(Boolean);
    if (!parts.length) return false;
    if (parts.some((p) => p.startsWith('.'))) return true;
    if (BLOCKED_DIRS.has(parts[0])) return true;
    const base = parts[parts.length - 1];
    if (parts.length === 1 && BLOCKED_FILES.has(base)) return true;
    if (parts.length === 1 && base === 'CLAUDE-CODE-MASTER-PROMPT.md') return true;
    return BLOCKED_EXT.has(path.extname(base).toLowerCase());
  }

  function resolveFile(urlPath) {
    let rel;
    try { rel = decodeURIComponent(urlPath); } catch (e) { return null; }
    if (rel.includes('\0') || rel.split('/').includes('..')) return null;
    if (isBlocked(rel)) return null;
    const abs = path.join(root, rel);
    if (!abs.startsWith(root)) return null;
    const tryFile = (p) => { try { return fs.statSync(p).isFile() ? p : null; } catch (e) { return null; } };
    let found = tryFile(abs);
    if (!found && !rel.endsWith('/')) found = tryFile(abs + '.html');
    if (!found) found = tryFile(path.join(abs, 'index.html'));
    return found;
  }

  function applyHeaders(res, urlPath) {
    for (const b of headerBlocks) {
      if (b.re.test(urlPath)) b.headers.forEach(([k, v]) => res.setHeader(k, v));
    }
  }

  function middleware(req, res, next) {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    const qIdx = req.url.indexOf('?');
    const pathname = qIdx === -1 ? req.url : req.url.slice(0, qIdx);
    const query = qIdx === -1 ? '' : req.url.slice(qIdx);

    // apex -> www (Cloudflare normally does this; kept as a safety net, production only)
    if (config.isProd && req.hostname && req.hostname === config.canonicalHost.replace(/^www\./, '')) {
      return res.redirect(301, `https://${config.canonicalHost}${req.url}`);
    }

    let target = pathname;
    const rule = redirectMap.get(pathname);
    if (rule) {
      if (rule.status >= 300 && rule.status < 400) return res.redirect(rule.status, rule.to + query);
      if (rule.status === 200) target = rule.to;
    }
    const file = resolveFile(target);
    if (!file) {
      res.status(404);
      applyHeaders(res, '/404.html');
      return fs.existsSync(notFoundPage) ? res.type('html').send(fs.readFileSync(notFoundPage)) : res.send('Not found');
    }
    applyHeaders(res, pathname);
    return res.sendFile(file, { dotfiles: 'deny', etag: true, lastModified: true, headers: {} }, (err) => { if (err && !res.headersSent) next(err); });
  }
  return { middleware, redirects, headerBlocks };
}
module.exports = { createStatic };
