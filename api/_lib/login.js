const L = require('./lib');
module.exports = async (req, res) => {
  try {
    if (req.method !== 'POST' || !L.sameSite(req)) return L.send(res, 400, { error: 'Bad request.' });
    if (L.blocked(req)) return L.send(res, 429, { error: 'Too many attempts. Try again in 15 minutes.' });
    const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const pwOk = L.verifyPassword(b.password || '');
    const totp = process.env.ADMIN_TOTP_SECRET;
    if (!totp || !process.env.ADMIN_PASSWORD_HASH) return L.send(res, 500, { error: 'Admin is not configured: check Vercel environment variables.' });
    const codeOk = L.totpOk(totp, b.code);
    if (!(pwOk && codeOk)) {
      L.fail(req);
      await new Promise((r) => setTimeout(r, 800));
      return L.send(res, 401, { error: 'Wrong password or code.' });
    }
    L.clear(req);
    res.setHeader('Set-Cookie', L.cookie(L.makeSession(), L.TTL));
    L.send(res, 200, { ok: true });
  } catch (e) { L.send(res, 500, { error: 'Server is not configured yet (check Vercel environment variables).' }); }
};
