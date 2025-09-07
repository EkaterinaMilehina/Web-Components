self.addEventListener('message', (evt) => {
  const data = evt && evt.data ? evt.data : {};
  const payload = typeof data === 'number' ? { timeout: data } : data;

  const child = new Worker('thread2.js');
  child.addEventListener('message', (e) => {
    const { result } = e.data || {};
    self.postMessage({ done: true, result });
    child.terminate();
  });
  child.addEventListener('error', (err) => {
    self.postMessage({ done: true, error: (err && err.message) || 'child worker error' });
    try { child.terminate(); } catch {}
  });

  child.postMessage(payload);
});
