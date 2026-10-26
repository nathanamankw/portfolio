/* Vercel serverless function: public read, password-protected write.
   Needs an Upstash/Vercel KV Redis database (KV_REST_API_URL + KV_REST_API_TOKEN, or
   UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN). Optional: set ADMIN_PASSWORD for a
   server-side password; otherwise the same password hash as the page is used. */
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const KEY = 'na_data_v1';
const crypto = require('crypto');
// Used when ADMIN_PASSWORD is not set as an environment variable.
const PW_HASH = '8b672a6a6ed9f632467a64334942181371cbb7e19efd01ca844dccd9f67c8f65';
const okPassword = (p) => process.env.ADMIN_PASSWORD
  ? p === process.env.ADMIN_PASSWORD
  : crypto.createHash('sha256').update(String(p || '')).digest('hex') === PW_HASH;

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!URL_ || !TOKEN) {
    return res.status(200).json({ configured: false });
  }
  const auth = { Authorization: 'Bearer ' + TOKEN };
  try {
    if (req.method === 'GET') {
      const r = await fetch(URL_ + '/get/' + KEY, { headers: auth });
      const j = await r.json();
      return res.status(200).json({ configured: true, data: j.result ? JSON.parse(j.result) : {} });
    }
    if (req.method === 'POST') {
      if (!okPassword(req.headers['x-admin-password'])) {
        return res.status(401).json({ error: 'unauthorized' });
      }
      const body = typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {});
      if (body.length > 1000000) return res.status(413).json({ error: 'too large' });
      await fetch(URL_ + '/set/' + KEY, { method: 'POST', headers: auth, body });
      return res.status(200).json({ ok: true });
    }
    return res.status(405).json({ error: 'method' });
  } catch (e) {
    return res.status(500).json({ error: 'server' });
  }
};
