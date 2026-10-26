/* Vercel serverless function: public read, password-protected write.
   Needs three environment variables (see README note in the chat):
   ADMIN_PASSWORD, and an Upstash/Vercel KV Redis database
   (KV_REST_API_URL + KV_REST_API_TOKEN, or UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN). */
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const KEY = 'na_data_v1';

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!URL_ || !TOKEN || !process.env.ADMIN_PASSWORD) {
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
      if (req.headers['x-admin-password'] !== process.env.ADMIN_PASSWORD) {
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
