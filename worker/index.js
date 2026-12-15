// Worker situs digitalbar: melayani file statis (dist) dan meneruskan
// beberapa alamat ke webhook n8n, supaya pengguna hanya melihat digitalbar.atlr.dev.
//   POST /api/daftar        -> n8n /webhook/daftar-member-web
//   GET  /api/konfirmasi?t= -> n8n /webhook/konfirmasi-member  (JSON)
//   GET  /kartu?id=         -> halaman kartu + data dari n8n /webhook/kartu (disisipkan di server)
//   POST /api/komdigi       -> n8n /webhook/komdigi-members (halaman admin, berpassword)
//   GET  /join-komunitas    -> grup WhatsApp komunitas (ubah tautannya di REDIRECTS)

const REDIRECTS = {
  '/join-komunitas': 'https://chat.whatsapp.com/DVZlZANj5yNDHrhzqzpGFZ',
};

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

const upstreamHeaders = (req, extra = {}) => ({
  'User-Agent': req.headers.get('User-Agent') || 'digitalbar-site',
  'X-Forwarded-For': req.headers.get('CF-Connecting-IP') || '',
  Accept: 'application/json',
  ...extra,
});

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const to = REDIRECTS[url.pathname.replace(/\/$/, '')];
    if (to) return new Response(null, { status: 302, headers: { Location: to, 'Cache-Control': 'no-store' } });

    const n8n = (env.N8N_WEBHOOK_BASE || 'https://n8n.atlr.dev/webhook').replace(/\/$/, '');

    if (url.pathname === '/api/daftar') {
      if (req.method !== 'POST') return json({ ok: false }, 405);
      const body = await req.text();
      if (body.length > 20000) return json({ ok: false }, 413);
      try {
        const r = await fetch(`${n8n}/daftar-member-web`, {
          method: 'POST',
          headers: upstreamHeaders(req, { 'Content-Type': 'application/json', Origin: url.origin }),
          body,
        });
        return json({ ok: r.ok }, r.ok ? 200 : 502);
      } catch {
        return json({ ok: false }, 502);
      }
    }

    if (url.pathname === '/api/komdigi') {
      if (req.method !== 'POST') return json({ status: 'error' }, 405);
      const body = await req.text();
      if (body.length > 10000) return json({ status: 'error' }, 413);
      try {
        const r = await fetch(`${n8n}/komdigi-members`, { method: 'POST', headers: upstreamHeaders(req, { 'Content-Type': 'application/json' }), body });
        const data = await r.json().catch(() => ({ status: 'error' }));
        return json(data, r.status === 401 ? 401 : r.ok ? 200 : 502);
      } catch {
        return json({ status: 'error' }, 502);
      }
    }

    if (url.pathname === '/api/konfirmasi') {
      const t = url.searchParams.get('t') || '';
      try {
        const r = await fetch(`${n8n}/konfirmasi-member?t=${encodeURIComponent(t)}`, { headers: upstreamHeaders(req), redirect: 'manual' });
        const data = await r.json().catch(() => ({ status: 'error' }));
        return json(data, r.status >= 500 ? 502 : r.status);
      } catch {
        return json({ status: 'error' }, 502);
      }
    }

    if (url.pathname === '/kartu' || url.pathname === '/kartu/') {
      const id = url.searchParams.get('id') || '';
      let data = null;
      if (id) {
        try {
          const r = await fetch(`${n8n}/kartu?id=${encodeURIComponent(id)}`, { headers: upstreamHeaders(req) });
          if (r.ok) data = await r.json();
        } catch { /* tampilkan halaman "tidak ditemukan" */ }
      }
      if (data && !data.member_code) data = null;
      const page = await env.ASSETS.fetch(new Request(new URL('/kartu/', url), { headers: { Accept: 'text/html' } }));
      const title = data
        ? `Kartu Member #${String(data.member_no).padStart(4, '0')} · ${data.card_name} · ${data.tier}`
        : 'Kartu member digitalbar';
      const payload = JSON.stringify(data).replace(/</g, '\\u003c');
      const out = new HTMLRewriter()
        .on('title', { element: (el) => el.setInnerContent(title) })
        .on('meta[property="og:title"]', { element: (el) => el.setAttribute('content', title) })
        .on('script#card-data', { element: (el) => el.setInnerContent(payload, { html: true }) })
        .transform(page);
      const headers = new Headers(out.headers);
      headers.set('Cache-Control', 'no-store');
      headers.set('Content-Type', 'text/html; charset=utf-8');
      return new Response(out.body, { status: data ? 200 : 404, headers });
    }

    return env.ASSETS.fetch(req);
  },
};
