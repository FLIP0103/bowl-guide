// Offline support: the page opens from a saved copy, and a full new set of files is fetched in the background for the next visit. The set is only swapped in when a page is opened, so old and new files never mix.

const CURRENT = 'bowl-current';
const NEXT = 'bowl-next';
const COMPLETE = 'complete';
const FILES = ['./', 'index.html', 'logic.js', 'drawings.js', 'fonts/schibsted.woff2', 'icon.png'];

let queue = Promise.resolve();

function inTurn(task) {
  const result = queue.then(task);
  queue = result.catch(() => {});
  return result;
}

async function uncached(response) {
  const headers = { 'content-type': response.headers.get('content-type') || '', 'cache-control': 'no-store' };
  return new Response(await response.blob(), { headers: headers });
}

async function downloadSet() {
  const responses = await Promise.all(FILES.map(file => fetch(file, { cache: 'no-cache' })));
  if (!responses.every(response => response.ok)) throw new Error('A file is missing');
  return Promise.all(responses.map(uncached));
}

async function writeNext(copies) {
  await caches.delete(NEXT);
  const next = await caches.open(NEXT);
  for (let i = 0; i < FILES.length; i += 1) {
    await next.put(FILES[i], copies[i]);
  }
  await next.put(COMPLETE, new Response(''));
}

async function saveNext() {
  const copies = await downloadSet();
  await inTurn(() => writeNext(copies));
}

async function promoteNext() {
  if (!await caches.has(NEXT)) return;
  const next = await caches.open(NEXT);
  if (!await next.match(COMPLETE)) return;
  const current = await caches.open(CURRENT);
  for (const file of FILES) {
    await current.put(file, await next.match(file));
  }
  await caches.delete(NEXT);
}

async function install() {
  await saveNext();
  await inTurn(promoteNext);
  await self.skipWaiting();
}

async function activate() {
  const names = await caches.keys();
  const old = names.filter(name => name.startsWith('bowl-') && name !== CURRENT && name !== NEXT);
  await Promise.all(old.map(name => caches.delete(name)));
  await self.clients.claim();
}

async function refresh() {
  try {
    await saveNext();
  } catch (error) {
    return;
  }
}

async function fromCache(request) {
  const cache = await caches.open(CURRENT);
  const saved = await cache.match(request, { ignoreSearch: true });
  return saved || fetch(request);
}

async function openPage(request) {
  try {
    await inTurn(promoteNext);
  } catch (error) {
    console.warn('Update not applied yet', error);
  }
  return fromCache(request);
}

self.addEventListener('install', event => event.waitUntil(install()));
self.addEventListener('activate', event => event.waitUntil(activate()));

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  if (request.mode !== 'navigate') {
    event.respondWith(fromCache(request));
    return;
  }
  const page = openPage(request);
  event.respondWith(page);
  event.waitUntil(page.then(refresh));
});
