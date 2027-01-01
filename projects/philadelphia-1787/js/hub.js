/* The shared hub.
   Every screen talks to the game through this small interface, never to storage directly:

     hub.load()         -> state object (game, players, votes, events, speeches ...)
     hub.update(fn)     -> runs fn(state) to change it, saves, tells every subscriber
     hub.subscribe(fn)  -> fn(state) runs whenever anything changes (here, in another tab, or on another computer)
     hub.ready          -> promise that resolves once the first state has loaded

   Two versions:
   - LocalHub keeps the game in this browser's local storage, so one person can try it alone
     (this is what runs in the preview, with computer classmates).
   - LiveHub runs when the page address has ?room=CODE. It talks to the shared class server
     (the `classroom` function on Supabase). Each change is sent as a small list of edits with the
     version it was based on. If someone else changed the game first, the hub pulls their edits
     and runs the change again, so no one's work is lost. */
(function () {
  const KEY = 'p1787-game-v1';
  const blank = () => ({
    game: { code: 'DCA-1787', phase: 1, openAll: true, classSize: 10, created: Date.now(), presiding: null, outcomes: {} },
    players: {}, messages: [], posts: [], votes: [], events: [], speeches: []
  });

  function LocalHub() {
    let mem = null, subs = [];
    const read = () => {
      try { const s = localStorage.getItem(KEY); if (s) { const o = JSON.parse(s); o.speeches = o.speeches || []; return o; } } catch (e) {}
      return mem || blank();
    };
    const write = (s) => { mem = s; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} };
    const emit = (s) => subs.forEach((f) => { try { f(s); } catch (e) { console.error(e); } });
    try { addEventListener('storage', (e) => { if (e.key === KEY) emit(read()); }); } catch (e) {}
    return {
      kind: 'local', ready: Promise.resolve(),
      load: read,
      update(fn) { const s = read(); fn(s); write(s); emit(s); return s; },
      subscribe(fn) { subs.push(fn); },
      reset() { write(blank()); emit(read()); }
    };
  }

  /* ---------- edits: the same three kinds the server understands ---------- */
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const isObj = (x) => x && typeof x === 'object' && !Array.isArray(x);
  function same(a, b) {
    if (a === b) return true;
    if (typeof a !== typeof b || a === null || b === null || typeof a !== 'object') return false;
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    if (Array.isArray(a)) { if (a.length !== b.length) return false; for (let i = 0; i < a.length; i++) if (!same(a[i], b[i])) return false; return true; }
    const ka = Object.keys(a), kb = Object.keys(b); if (ka.length !== kb.length) return false;
    for (const k of ka) if (!(k in b) || !same(a[k], b[k])) return false; return true;
  }
  function diff(a, b, p = [], ops = []) {
    if (same(a, b)) return ops;
    if (isObj(a) && isObj(b)) {
      for (const k of Object.keys(b)) { if (!(k in a)) ops.push({ p: p.concat(k), v: b[k] }); else diff(a[k], b[k], p.concat(k), ops); }
      for (const k of Object.keys(a)) if (!(k in b)) ops.push({ p: p.concat(k), d: true });
    } else if (Array.isArray(a) && Array.isArray(b) && b.length >= a.length && a.every((x, i) => same(x, b[i]))) {
      for (let i = a.length; i < b.length; i++) ops.push({ p, a: b[i] });
    } else if (Array.isArray(a) && Array.isArray(b) && b.length === a.length) {
      for (let i = 0; i < a.length; i++) diff(a[i], b[i], p.concat(String(i)), ops);
    } else ops.push({ p, v: b === undefined ? null : b });
    return ops;
  }
  function applyOps(st, ops) {
    for (const op of ops) {
      const p = op.p || [];
      if (!p.length) { if ('v' in op) st = clone(op.v); continue; }
      let o = st; for (let i = 0; i < p.length - 1; i++) { if (o[p[i]] === undefined || o[p[i]] === null) o[p[i]] = {}; o = o[p[i]]; }
      const k = p[p.length - 1];
      if (op.d) { if (Array.isArray(o)) o.splice(+k, 1); else delete o[k]; }
      else if ('a' in op) { if (!Array.isArray(o[k])) o[k] = []; o[k].push(clone(op.a)); }
      else o[Array.isArray(o) ? +k : k] = clone(op.v);
    }
    return st;
  }

  function LiveHub(room, url) {
    const TK = 'cls-token-' + room;
    let confirmed = null, version = 0, view = null, pending = [], subs = [], busy = false, lastErr = '';
    let token = null; try { token = localStorage.getItem(TK); } catch (e) {}
    const emit = () => subs.forEach((f) => { try { f(view); } catch (e) { console.error(e); } });
    const call = async (body) => {
      const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(Object.assign({ room }, body)) });
      const j = await r.json().catch(() => ({ error: 'The class server did not answer.' }));
      if (!r.ok && !j.error) j.error = 'The class server said ' + r.status;
      return j;
    };
    const rebuild = () => { view = clone(confirmed); for (const fn of pending) { try { fn(view); } catch (e) { console.error(e); } } };
    async function pull() {
      const j = await call({ act: 'poll', since: version });
      if (j.error) throw new Error(j.error);
      if (j.version === version) return false;
      if (j.state) confirmed = j.state; else for (const o of j.ops) confirmed = applyOps(confirmed, o.ops);
      version = j.version; return true;
    }
    async function flush() {
      if (busy) return; busy = true;
      try {
        let tries = 0;
        while (pending.length) {
          const fn = pending[0];
          const next = clone(confirmed); fn(next);
          const ops = diff(confirmed, next);
          if (!ops.length) { pending.shift(); continue; }
          if (!token) { lastErr = 'Please sign in again.'; break; }
          let j;
          try { j = await call({ act: 'write', token, base: version, ops }); } catch (e) { j = { error: 'offline' }; }
          if (j.conflict) { await pull(); rebuild(); emit(); if (++tries > 20) { await new Promise((r) => setTimeout(r, 1500)); tries = 0; } continue; }
          if (j.error) {
            lastErr = j.error;
            if (j.error === 'offline') { await new Promise((r) => setTimeout(r, 2500)); continue; }
            console.error('Change not saved:', j.error); pending.shift(); await pull().catch(() => {}); rebuild(); emit(); continue;
          }
          confirmed = next; version = j.version; pending.shift(); tries = 0; lastErr = '';
        }
      } finally { busy = false; }
    }
    async function tick() {
      try { if (!busy && (await pull())) { rebuild(); emit(); } } catch (e) { lastErr = String(e.message || e); }
      setTimeout(tick, document.hidden ? 15000 : 3000);
    }
    const ready = (async () => {
      const j = await call({ act: 'state' });
      if (j.error) throw new Error(j.error);
      confirmed = j.state; version = j.version; view = clone(confirmed);
      const info = await call({ act: 'info' });
      hub.roster = info.roster || []; hub.title = info.title;
      setTimeout(tick, 3000);
    })();
    const hub = {
      kind: 'live', room, ready, roster: [],
      load: () => view,
      update(fn) { pending.push(fn); try { fn(view); } catch (e) { console.error(e); } emit(); flush(); return view; },
      subscribe(fn) { subs.push(fn); },
      reset() {},
      status: () => ({ version, pending: pending.length, error: lastErr }),
      call,
      hasToken: () => !!token,
      setToken(t) { token = t; try { if (t) localStorage.setItem(TK, t); else localStorage.removeItem(TK); } catch (e) {} },
      isTeacher: () => !!token && token.startsWith('#teacher.'),
      async signin(pid, pin) { const j = await call({ act: 'signin', pid, pin }); if (j.token) hub.setToken(j.token); return j; },
      async teacherSignin(pass) { const j = await call({ act: 'teacher_signin', pass }); if (j.token) hub.setToken(j.token); return j; },
      teacher: (act, extra) => call(Object.assign({ act, token }, extra || {})),
      async refreshRoster() { const info = await call({ act: 'info' }); hub.roster = info.roster || []; return hub.roster; }
    };
    return hub;
  }

  /* PIN is never stored as typed. */
  async function hashPin(name, pin) {
    const txt = 'p1787|' + name + '|' + pin;
    try {
      const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt));
      return Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, '0')).join('');
    } catch (e) {
      let h = 0; for (const c of txt) h = (h * 31 + c.charCodeAt(0)) | 0; return 'x' + h;
    }
  }

  let room = '';
  try { room = (new URLSearchParams(location.search).get('room') || '').trim().toUpperCase(); } catch (e) {}
  P87.hub = room ? LiveHub(room, P87.SERVER || 'https://gktluxvvexeapcylsinv.supabase.co/functions/v1/classroom') : LocalHub();
  P87.hashPin = hashPin;
  P87._diff = diff; P87._applyOps = applyOps;
})();
