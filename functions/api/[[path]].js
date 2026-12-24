// API lưu dữ liệu CRM trên Cloudflare D1, bảo vệ bằng một mật khẩu.
// Cần: D1 binding tên DB và secret APP_PASSWORD. Thiếu một trong hai, app tự lưu trên trình duyệt.
const KINDS = new Set(['contacts', 'emails', 'deals', 'acts', 'tpls', 'camps']);
const DAYS = 30, MAX_FAILS = 10, WINDOW = 15 * 60e3, MAX_BYTES = 100_000;
const enc = new TextEncoder();

const json = (body, status = 200, headers = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...headers } });
const cookie = (value, age) => `crm=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${age}`;

async function sign(secret, text) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return [...new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(text)))].map(b => b.toString(16).padStart(2, '0')).join('');
}
// So sánh hai chuỗi hex cùng độ dài mà không lộ thông tin qua thời gian chạy
function same(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
async function signedIn(request, secret) {
  const m = /(?:^|;\s*)crm=(\d+)\.([0-9a-f]{64})/.exec(request.headers.get('cookie') || '');
  return !!m && +m[1] > Date.now() && same(m[2], await sign(secret, 'session:' + m[1]));
}

async function login(request, env) {
  const ip = request.headers.get('cf-connecting-ip') || 'local', now = Date.now();
  await env.DB.prepare('DELETE FROM fails WHERE at < ?').bind(now - WINDOW).run();
  const { n } = await env.DB.prepare('SELECT COUNT(*) AS n FROM fails WHERE ip = ?').bind(ip).first();
  if (n >= MAX_FAILS) return json({ error: 'too_many' }, 429);
  const body = await request.json().catch(() => null);
  const given = String(body?.password ?? '');
  if (!same(await sign(env.APP_PASSWORD, 'pw:' + given), await sign(env.APP_PASSWORD, 'pw:' + env.APP_PASSWORD))) {
    await env.DB.prepare('INSERT INTO fails (ip, at) VALUES (?, ?)').bind(ip, now).run();
    return json({ error: 'wrong_password' }, 401);
  }
  const until = now + DAYS * 864e5;
  return json({ ok: true }, 200, { 'set-cookie': cookie(until + '.' + await sign(env.APP_PASSWORD, 'session:' + until), DAYS * 86400) });
}

export async function onRequest({ request, env, params }) {
  if (!env.DB || !env.APP_PASSWORD) return json({ error: 'not_configured' }, 501);
  const [a, b, ...rest] = params.path || [], method = request.method;
  try {
    await env.DB.batch([
      env.DB.prepare('CREATE TABLE IF NOT EXISTS items (kind TEXT NOT NULL, id TEXT NOT NULL, data TEXT NOT NULL, updated INTEGER NOT NULL, PRIMARY KEY (kind, id))'),
      env.DB.prepare('CREATE TABLE IF NOT EXISTS fails (ip TEXT NOT NULL, at INTEGER NOT NULL)'),
    ]);
    if (a === 'login' && !b && method === 'POST') return await login(request, env);
    if (a === 'logout' && !b && method === 'POST') return json({ ok: true }, 200, { 'set-cookie': cookie('', 0) });
    if (!await signedIn(request, env.APP_PASSWORD)) return json({ error: 'login' }, 401);

    if (a === 'data' && !b && method === 'GET') {
      const { results } = await env.DB.prepare('SELECT kind, id, data FROM items').all();
      const out = Object.fromEntries([...KINDS].map(k => [k, {}]));
      for (const r of results) if (out[r.kind]) out[r.kind][r.id] = JSON.parse(r.data);
      return json(out);
    }
    if (KINDS.has(a) && /^[\w-]{1,64}$/.test(b || '') && !rest.length) {
      if (method === 'PUT') {
        const text = await request.text();
        if (text.length > MAX_BYTES) return json({ error: 'too_large' }, 413);
        let v; try { v = JSON.parse(text) } catch { v = null }
        if (!v || typeof v !== 'object' || Array.isArray(v)) return json({ error: 'bad_json' }, 400);
        await env.DB.prepare('INSERT INTO items (kind, id, data, updated) VALUES (?, ?, ?, ?) ON CONFLICT (kind, id) DO UPDATE SET data = excluded.data, updated = excluded.updated')
          .bind(a, b, JSON.stringify(v), Date.now()).run();
        return json({ ok: true });
      }
      if (method === 'DELETE') {
        await env.DB.prepare('DELETE FROM items WHERE kind = ? AND id = ?').bind(a, b).run();
        return json({ ok: true });
      }
    }
    return json({ error: 'not_found' }, 404);
  } catch (e) {
    console.error(e);
    return json({ error: 'server' }, 500);
  }
}
