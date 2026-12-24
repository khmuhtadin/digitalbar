import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker/index.js';

test('signup rejects unsafe and malformed URLs before forwarding', async () => {
  for (const profile_url of ['javascript:alert(1)', 'data:text/html,x', '//example.com', 'ftp://example.com', 'https://', {}, 12]) {
    const response = await worker.fetch(new Request('https://digitalbar.id/api/daftar', {
      method: 'POST', body: JSON.stringify({ profile_url }),
    }), {});
    assert.equal(response.status, 400, JSON.stringify(profile_url));
  }
});

test('signup forwards the optional HTTP(S) link', async (t) => {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (_url, init) => {
    calls.push(JSON.parse(init.body));
    return new Response('{}');
  });
  for (const profile_url of ['', 'https://example.com/a?b=1&c=2', 'http://example.com', ' HTTPS://example.com ']) {
    const response = await worker.fetch(new Request('https://digitalbar.id/api/daftar', {
      method: 'POST', body: JSON.stringify({ profile_url }),
    }), {});
    assert.equal(response.status, 200);
    assert.equal(calls.at(-1).profile_url, profile_url.trim());
  }
});

test('signup answers a body that is not JSON without the link message', async () => {
  const response = await worker.fetch(new Request('https://digitalbar.id/api/daftar', { method: 'POST', body: 'bukan json' }), {});
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { ok: false });
});
