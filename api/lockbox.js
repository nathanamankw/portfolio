/* Reads the public App Store listing for Lockbox and returns its version history,
   so the site updates itself whenever a new version ships. */
const APP_URL = 'https://apps.apple.com/ca/app/lockbox-curate-nine/id6793512386';

function parse(html) {
  const m = /<script[^>]*id="serialized-server-data"[^>]*>([\s\S]*?)<\/script>/.exec(html);
  if (!m) return [];
  const root = JSON.parse(m[1]);
  const byVersion = {};
  (function walk(o) {
    if (Array.isArray(o)) return o.forEach(walk);
    if (!o || typeof o !== 'object') return;
    if (typeof o.primarySubtitle === 'string' && typeof o.secondarySubtitle === 'string') {
      const version = o.primarySubtitle.replace(/^Version\s+/i, '').trim();
      const t = new Date(o.secondarySubtitle);
      if (/^\d+(\.\d+)*$/.test(version) && !isNaN(t)) {
        byVersion[version] = { version, at: t.toISOString(), notes: typeof o.text === 'string' ? o.text : '' };
      }
    }
    Object.values(o).forEach(walk);
  })(root);
  return Object.values(byVersion).sort((a, b) => new Date(a.at) - new Date(b.at));
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=3600');
  try {
    const r = await fetch(APP_URL, { headers: { 'User-Agent': 'Mozilla/5.0', 'Accept-Language': 'en-CA' } });
    if (!r.ok) throw new Error('status ' + r.status);
    const releases = parse(await r.text());
    return res.status(200).json({ ok: releases.length > 0, releases });
  } catch (e) {
    return res.status(200).json({ ok: false, releases: [] });
  }
};
module.exports.parse = parse;
