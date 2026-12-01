// Shared helpers for the save API. Files starting with "_" are not exposed as routes.
const crypto = require('crypto');
const NAME_RE = /^[A-Za-z0-9_-]{3,20}$/;
const hmac = (secret, s) => crypto.createHmac('sha256', secret).update(s).digest('hex');
const err = (status, message) => Object.assign(new Error(message), { status });
const int = (v, max) => Math.max(0, Math.min(max, parseInt(v, 10) || 0));

// Turns player name + password into an unguessable blob path and a slow password hash (keyed with SAVE_SECRET).
exports.ident = (body) => {
  const secret = process.env.SAVE_SECRET;
  if (!secret) throw err(500, 'Server is missing SAVE_SECRET');
  const name = String(body.name || '').trim().toLowerCase();
  const pw = String(body.pin || body.password || '');
  if (!NAME_RE.test(name) || pw.length < 6 || pw.length > 64) throw err(400, 'Name: 3–20 letters or numbers. Password: 6+ characters.');
  const key = hmac(secret, 'name:' + name);
  return { path: `saves/${key}.json`, pwHash: crypto.scryptSync(pw, secret + key, 32).toString('hex') };
};

// Keep only known, bounded fields from client-supplied progress.
exports.clean = (d) => {
  d = d || {};
  const stars = {};
  for (const k in d.stars || {}) { const n = int(k, 100), v = int(d.stars[k], 3); if (n >= 1 && v >= 1) stars[n] = v; }
  return { best: int(d.best, 100), endless: int(d.endless, 9999), stars };
};
// Progress only ever goes up: take the max of everything.
exports.mergeData = (a, b) => {
  a = exports.clean(a); b = exports.clean(b);
  const stars = { ...a.stars };
  for (const k in b.stars) stars[k] = Math.max(stars[k] || 0, b.stars[k]);
  return { best: Math.max(a.best, b.best), endless: Math.max(a.endless, b.endless), stars };
};

exports.readSave = async (path) => {
  const { list } = await import('@vercel/blob');
  const { blobs } = await list({ prefix: path, limit: 1 });
  const b = blobs.find((x) => x.pathname === path);
  if (!b) return null;
  const r = await fetch(`${b.url}?t=${Date.now()}`, { cache: 'no-store' });
  return r.ok ? r.json() : null;
};

exports.same = (a, b) => typeof a === 'string' && a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
exports.fail = (res, e) => {
  console.error(e);
  res.status(e.status || 500).json({ error: e.status ? e.message : 'Cloud save unavailable' });
};
