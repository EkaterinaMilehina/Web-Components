self.addEventListener('message', (evt) => {
  const data = evt && evt.data ? evt.data : {};
  const timeout = typeof data.timeout === 'number' ? data.timeout : 3000;
  const result = slowFunction(timeout);
  self.postMessage({ result });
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
