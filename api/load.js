const { ident, readSave, same, fail, clean } = require('./_lib');
module.exports = async (req, res) => {
  try {
    if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
    const { path, pwHash } = ident(req.body || {});
    const cur = await readSave(path);
    if (!cur) return res.status(200).json({ exists: false, data: null });
    if (!same(cur.pwHash, pwHash)) return res.status(401).json({ error: 'Wrong password for this name' });
    res.status(200).json({ exists: true, data: clean(cur.data) });
  } catch (e) { fail(res, e); }
};
