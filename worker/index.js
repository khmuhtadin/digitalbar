// Worker situs digitalbar: melayani file statis (dist) dan meneruskan
// beberapa alamat ke webhook n8n, supaya pengguna hanya melihat digitalbar.id.
//   POST /api/daftar        -> n8n /webhook/daftar-member-web
//   GET  /api/konfirmasi?t= -> n8n /webhook/konfirmasi-member  (JSON)
//   GET  /kartu?id=         -> halaman kartu + data dari n8n /webhook/kartu (disisipkan di server)
//   POST /api/komdigi       -> n8n /webhook/komdigi-members (halaman admin, berpassword)
//   POST /api/komdigi/logo  -> simpan logo sponsor (PNG hasil crop) ke KV
//   GET  /logo/<id>.png     -> logo sponsor dari KV
//   GET  /event, /event/<slug> -> halaman event + data dari n8n /webhook/event-publik
//   POST /api/event/daftar  -> n8n /webhook/event-daftar (daftar event pakai token kartu)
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
      let data;
      try {
        data = JSON.parse(body);
      } catch {
        return json({ ok: false }, 400);
      }
      if (!data || typeof data !== 'object' || Array.isArray(data)) return json({ ok: false }, 400);
      try {
        if (data.profile_url !== undefined && typeof data.profile_url !== 'string') throw new Error();
        const link = (data.profile_url || '').trim();
        if (link && !['http:', 'https:'].includes(new URL(link).protocol)) throw new Error();
        data.profile_url = link;
      } catch {
        return json({ ok: false, message: 'Pakai link lengkap dengan http:// atau https://.' }, 400);
      }
      try {
        const r = await fetch(`${n8n}/daftar-member-web`, {
          method: 'POST',
          headers: upstreamHeaders(req, { 'Content-Type': 'application/json', Origin: url.origin }),
          body: JSON.stringify(data),
        });
        return json({ ok: r.ok }, r.ok ? 200 : 502);
      } catch {
        return json({ ok: false }, 502);
      }
    }

    if (url.pathname === '/api/komdigi/logo') {
      if (req.method !== 'POST') return json({ status: 'error' }, 405);
      if (Number(req.headers.get('Content-Length')) > 600000) return json({ status: 'error' }, 413);
      const form = await req.formData();
      const logo = await form.get('logo').arrayBuffer();
      const png = [137, 80, 78, 71].every((b, i) => new Uint8Array(logo)[i] === b);
      if (!png || logo.byteLength > 500000) return json({ status: 'error' }, 400);
      // Event kosong tidak disimpan n8n. Panggilan ini hanya memeriksa password.
      const cek = await fetch(`${n8n}/komdigi-members`, {
        method: 'POST', headers: upstreamHeaders(req, { 'Content-Type': 'application/json' }),
        body: JSON.stringify({ password: form.get('password'), action: 'event-simpan', data: {} }),
      });
      if (!cek.ok) return json({ status: 'error' }, cek.status === 401 ? 401 : 502);
      const nama = `${crypto.randomUUID()}.png`;
      await env.LOGO.put(nama, logo);
      return json({ status: 'ok', url: `https://digitalbar.id/logo/${nama}` });
    }

    if (url.pathname.startsWith('/logo/')) {
      const logo = await env.LOGO.get(url.pathname.slice(6), 'stream');
      if (!logo) return new Response('Logo tidak ditemukan', { status: 404 });
      return new Response(logo, { headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=31536000, immutable' } });
    }

    if (url.pathname === '/api/komdigi') {
      if (req.method !== 'POST') return json({ status: 'error' }, 405);
      const body = await req.text();
      if (body.length > 25000) return json({ status: 'error' }, 413);
      try {
        const r = await fetch(`${n8n}/komdigi-members`, { method: 'POST', headers: upstreamHeaders(req, { 'Content-Type': 'application/json' }), body });
        const data = await r.json().catch(() => ({ status: 'error' }));
        return json(data, r.status === 401 ? 401 : r.ok ? 200 : 502);
      } catch {
        return json({ status: 'error' }, 502);
      }
    }

    if (url.pathname === '/api/event/daftar') {
      if (req.method !== 'POST') return json({ status: 'error' }, 405);
      const body = await req.text();
      if (body.length > 1000) return json({ status: 'error' }, 413);
      try {
        const r = await fetch(`${n8n}/event-daftar`, { method: 'POST', headers: upstreamHeaders(req, { 'Content-Type': 'application/json' }), body });
        return json(await r.json(), r.ok ? 200 : 502);
      } catch {
        return json({ status: 'error' }, 502);
      }
    }

    if (url.pathname === '/event' || url.pathname.startsWith('/event/')) {
      const slug = url.pathname.split('/')[2] || '';
      let data = null;
      try {
        const r = await fetch(`${n8n}/event-publik`, { headers: upstreamHeaders(req) });
        if (!r.ok) throw new Error(String(r.status));
        data = await r.json();
      } catch {
        if (slug) return new Response('Event belum bisa dimuat. Coba lagi sebentar.', { status: 502, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      }
      if (slug) data = data?.events.find((e) => e.slug === slug) ?? null;
      const page = await env.ASSETS.fetch(new Request(new URL(slug ? '/event/detail/' : '/event/', url), { headers: { Accept: 'text/html' } }));
      const rewriter = new HTMLRewriter().on('script#event-data', {
        element: (el) => el.setInnerContent(JSON.stringify(data).replace(/</g, '\\u003c'), { html: true }),
      });
      if (slug && data) {
        const title = `${data.title} · digitalbar`;
        const desc = data.description.slice(0, 160) || 'Event digitalbar';
        const link = `https://digitalbar.id/event/${slug}`;
        const meta = (selector, value) => rewriter.on(selector, { element: (el) => el.setAttribute('content', value) });
        rewriter.on('title', { element: (el) => el.setInnerContent(title) }).on('link[rel="canonical"]', { element: (el) => el.setAttribute('href', link) });
        meta('meta[property="og:title"]', title);
        meta('meta[name="description"]', desc);
        meta('meta[property="og:description"]', desc);
        meta('meta[property="og:url"]', link);
        if (data.cover_url) {
          meta('meta[property="og:image"]', data.cover_url);
          meta('meta[name="twitter:image"]', data.cover_url);
        }
      }
      const out = rewriter.transform(page);
      return new Response(out.body, { status: slug && !data ? 404 : 200, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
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
