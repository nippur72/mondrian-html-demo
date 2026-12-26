// Runs the codec off the main and audio threads. One message in, answers tagged by `type`.
importScripts('resampler.js', 'mondrian.js');

const SPEECH = 16000, MODEM = 8000, BLOCK = 960; // 960 modem samples = one 120 ms frame
let M, ready = createMondrian().then(m => { M = m; });
let rx = null;

const post = (msg, buf) => postMessage(msg, buf ? [buf.buffer] : []);

// Calls fn(inPtr, n, outPtr) with x copied in, returns a copy of what it wrote.
function call(fn, x, room) {
  const p = M._malloc(4 * (x.length + room)), o = p + 4 * x.length;
  M.HEAPF32.set(x, p >> 2);
  const n = fn(p, x.length, o);
  const y = M.HEAPF32.slice(o >> 2, (o >> 2) + n);
  M._free(p);
  return y;
}
function concat(parts) {
  const y = new Float32Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0;
  for (const p of parts) { y.set(p, o); o += p.length; }
  return y;
}

async function load({ url }) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  const total = +r.headers.get('content-length'), parts = [];
  let got = 0;
  for (const rd = r.body.getReader(); ;) {
    const { done, value } = await rd.read();
    if (done) break;
    parts.push(value); got += value.length;
    post({ type: 'progress', value: total ? Math.min(1, got / total) : 0 });
  }
  const bytes = new Uint8Array(await new Blob(parts).arrayBuffer());
  M.FS.writeFile('/w.bin', bytes);
  const ok = M._w_open();
  M.FS.unlink('/w.bin');
  if (!ok) throw new Error('weights file not accepted');
  post({ type: 'loaded' });
}

function encode({ samples, rate, outRate }) {
  const up = new Resampler(rate, SPEECH), down = new Resampler(MODEM, outRate);
  const speech = concat([up.process(samples), up.flush()]);
  M._w_tx_reset();
  const modem = concat([
    call(M._w_tx, speech, (speech.length >> 1) + 1024),
    call((p, n, o) => M._w_tx_end(o), new Float32Array(0), 2048),
  ]);
  const audio = concat([down.process(modem), down.flush()]);
  post({ type: 'encoded', audio, rate: outRate }, audio);
}

function rxStart({ rate, outRate }) {
  M._w_rx_reset();
  rx = { down: new Resampler(rate, MODEM), up: new Resampler(SPEECH, outRate), pend: new Float32Array(0), outRate };
}

function rxFeed({ samples }) {
  if (!rx) return;
  let x = concat([rx.pend, rx.down.process(samples)]);
  for (; x.length >= BLOCK; x = x.subarray(BLOCK)) {
    const speech = call(M._w_rx, x.subarray(0, BLOCK), 2 * BLOCK + 19200);
    const sync = M._w_status(), p = M._malloc(4 * 376), n = M._w_scope(p);
    const iq = M.HEAPF32.slice(p >> 2, (p >> 2) + 2 * n);
    M._free(p);
    if (speech.length) { const audio = rx.up.process(speech); post({ type: 'speech', audio, rate: rx.outRate }, audio); }
    post({ type: 'status', sync, snr: M._w_snr(), offset: M._w_offset(), call: M.UTF8ToString(M._w_call()), iq }, iq);
  }
  rx.pend = x.slice();
}

const handlers = { load, encode, rxStart, rxFeed, rxStop() { rx = null; post({ type: 'rxStopped' }); } };
let queue = ready;
onmessage = e => {
  queue = queue.then(() => handlers[e.data.type](e.data))
    .catch(err => post({ type: 'error', during: e.data.type, message: String(err.message || err) }));
};
