const { ident, readSave, same, fail, clean, mergeData } = require('./_lib');
module.exports = async (req, res) => {
  try {
    if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
    const body = req.body || {};
    const { path, pwHash } = ident(body);
    const cur = await readSave(path);
    if (cur && !same(cur.pwHash, pwHash)) return res.status(401).json({ error: 'Wrong password for this name' });
    const data = mergeData(cur ? cur.data : null, clean(body.data));
    const { put } = await import('@vercel/blob');
    await put(path, JSON.stringify({ pwHash, data, updated: Date.now() }), {
      access: 'public', addRandomSuffix: false, allowOverwrite: true,
      contentType: 'application/json', cacheControlMaxAge: 60,
    });
    res.status(200).json({ data });
  } catch (e) { fail(res, e); }
};
