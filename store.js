/* Shared data layer for the Consistency pages (index, log, analytics).
   Data lives in the cloud (api/data.js, when configured) and is mirrored in
   localStorage, so it also works offline / in local preview. */
(function () {
  const CATS = [
    { key: 'activity',     title: 'Activity',          type: 'at',   noun: 'Exercise' },
    { key: 'reading',      title: 'Reading',           type: 'span', noun: 'Book' },
    { key: 'fifa',         title: 'FIFA',              type: 'span', noun: 'Division' },
    { key: 'lockbox',      title: 'Lockbox',           type: 'at',   noun: 'Update' },
    { key: 'volunteering', title: 'Volunteering',      type: 'at',   noun: 'Session' },
    { key: 'church',       title: 'Church Attendance', type: 'at',   noun: 'Service' }
  ];
  const LS = 'na_data_v1';
  const PW_HASH = '8b672a6a6ed9f632467a64334942181371cbb7e19efd01ca844dccd9f67c8f65';
  const listeners = [];
  let data = empty();
  let mode = 'local';            // 'cloud' once the API answers
  let releases = [];
  try { releases = JSON.parse(localStorage.getItem('na_releases')) || []; } catch (e) {}             // Lockbox versions, read live from the App Store listing
  let bc = null;
  try { bc = new BroadcastChannel('na-data'); } catch (e) {}

  function empty() { const d = {}; CATS.forEach((c) => { d[c.key] = []; }); return d; }
  function normalize(d) {
    const out = empty();
    CATS.forEach((c) => { if (d && Array.isArray(d[c.key])) out[c.key] = d[c.key].filter((x) => x && (x.at || x.from)); });
    out.lockbox = releases.map((x) => ({ id: 'v' + x.version, name: 'Version ' + x.version, num: x.version, at: x.at, notes: x.notes, auto: true }));
    return out;
  }
  function readLocal() { try { return normalize(JSON.parse(localStorage.getItem(LS))); } catch (e) { return empty(); } }
  function stored() { const d = JSON.parse(JSON.stringify(data)); d.lockbox = []; return d; }
  function writeLocal() { try { localStorage.setItem(LS, JSON.stringify(stored())); } catch (e) {} }
  function emit() { listeners.forEach((f) => { try { f(data); } catch (e) {} }); }
  const when = (x) => new Date(x.at || x.from).getTime();

  data = readLocal();

  async function sha(text) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
  }

  async function pullReleases() {
    try {
      const r = await fetch('/api/lockbox');
      const j = await r.json();
      if (j && j.ok && Array.isArray(j.releases)) {
        const same = JSON.stringify(j.releases) === JSON.stringify(releases);
        releases = j.releases;
        try { localStorage.setItem('na_releases', JSON.stringify(releases)); } catch (e) {}
        if (!same) { data.lockbox = normalize({}).lockbox; emit(); }
      }
    } catch (e) {}
  }

  async function pull() {
    try {
      const r = await fetch('/api/data', { cache: 'no-store' });
      if (!r.ok) throw 0;
      const j = await r.json();
      if (!j || j.configured !== true) throw 0;
      mode = 'cloud';
      const next = normalize(j.data);
      if (JSON.stringify(next) !== JSON.stringify(data)) { data = next; writeLocal(); emit(); }
    } catch (e) { mode = 'local'; }
  }

  const NA = {
    CATS,
    get mode() { return mode; },
    get data() { return data; },
    ready: null,
    sorted(key) { return data[key].slice().sort((a, b) => when(a) - when(b)); },
    when,
    subscribe(f) { listeners.push(f); },
    async unlock(pw) {
      if ((await sha(pw)) !== PW_HASH) return false;
      try { sessionStorage.setItem('na_pw', pw); } catch (e) {}
      return true;
    },
    unlocked() { try { return !!sessionStorage.getItem('na_pw'); } catch (e) { return false; } },
    lock() { try { sessionStorage.removeItem('na_pw'); } catch (e) {} },
    async save(next) {
      data = normalize(next); writeLocal();
      let ok = true, msg = '';
      if (mode === 'cloud') {
        try {
          const r = await fetch('/api/data', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-admin-password': sessionStorage.getItem('na_pw') || '' },
            body: JSON.stringify(stored())
          });
          if (!r.ok) { ok = false; msg = r.status === 401 ? 'Wrong password for the server.' : 'Could not save to the cloud.'; }
        } catch (e) { ok = false; msg = 'Could not reach the server; saved on this device only.'; }
      }
      emit();
      if (bc) bc.postMessage('changed');
      return { ok, msg };
    },
    /* Re-reads the cloud copy first, so entries made on another device are never overwritten. */
    async mutate(fn) {
      if (mode === 'cloud') await pull();
      const next = JSON.parse(JSON.stringify(data));
      const out = fn(next);
      if (out === false) return { ok: false, msg: '' };
      return NA.save(next);
    },
    async add(key, entry) {
      entry.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      return NA.mutate((n) => { n[key].push(entry); });
    },
    async remove(key, id) { return NA.mutate((n) => { n[key] = n[key].filter((x) => x.id !== id); }); },
    async replaceAll(obj) { return NA.save(normalize(obj)); }
  };
  NA.ready = Promise.all([pull(), pullReleases()]);
  window.addEventListener('storage', (e) => { if (e.key === LS) { data = readLocal(); emit(); } });
  if (bc) bc.onmessage = () => { data = readLocal(); emit(); };
  setInterval(() => { if (mode === 'cloud') pull(); }, 20000);
  setInterval(pullReleases, 600000);
  window.NA = NA;
})();
