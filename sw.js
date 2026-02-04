const cache = { result: null };

self.addEventListener('install', (evt) => {
  self.skipWaiting();
});

self.addEventListener('activate', (evt) => {
  evt.waitUntil(self.clients.claim());
});

function slowFunction(timeout = 3000) {
  const start = performance.now();
  let x = 0;
  let i = 0;
  do {
    i += 1;
    x += (Math.random() - 0.5) * i;
  } while (performance.now() - start < timeout);
  return x;
}

function recalculate(timeout) {
  cache.result = slowFunction(timeout);
  return cache.result;
}

function getCachedResult(timeout) {
  if (typeof cache.result === 'number') return cache.result;
  return recalculate(timeout);
}

async function broadcast(msg) {
  const clients = await self.clients.matchAll();
  for (const client of clients) {
    client.postMessage(msg);
  }
}

self.addEventListener('message', async (evt) => {
  const data = evt && evt.data ? evt.data : {};
  const type = data.type;
  const timeout = typeof data.timeout === 'number' ? data.timeout : 3000;

  try {
    if (type === 'GET_CACHED') {
      const result = getCachedResult(timeout);
      await broadcast({ type: 'RESULT', source: 'sw', result });
    } else if (type === 'RECALCULATE') {
      const result = recalculate(timeout);
      await broadcast({ type: 'RESULT', source: 'sw', result });
    }
  } catch (err) {
    await broadcast({ type: 'ERROR', source: 'sw', error: String(err && err.message ? err.message : err) });
  }
});
