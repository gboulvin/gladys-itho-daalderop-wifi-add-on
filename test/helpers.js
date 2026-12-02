// Fake Itho WiFi add-on: replaces the global fetch, no network involved.
export function mockAddon(t, { speed = 128, status = {}, fail = false } = {}) {
  const calls = [];
  const addon = { speed, status, fail, calls };
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    const query = new URL(url).search.slice(1);
    calls.push({ url: String(url), query, headers: options?.headers });
    if (addon.fail) throw new Error('connect ECONNREFUSED');
    if (query === 'get=currentspeed') return new Response(String(addon.speed));
    if (query === 'get=ithostatus') return new Response(JSON.stringify(addon.status));
    if (query.startsWith('speed=')) addon.speed = Number(query.slice(6));
    return new Response('OK');
  });
  return addon;
}
