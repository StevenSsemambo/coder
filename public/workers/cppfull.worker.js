/* SayMaCoder C++ Pro worker.
 * Real C++: LLVM/Clang built for WebAssembly (@yowasp/clang) compiles the program here; the compiled program then runs in a
 * SEPARATE worker (cppfull-run.worker.js) so that a program that never ends can be stopped without losing the compiler.
 *
 * The compiler files are stored gzipped (../cppfull/NAME.gz), downloaded once from Settings into the packs cache and served
 * to this worker by pack-sw.js. They are unpacked in memory with DecompressionStream.
 *
 * Messages (the same ones every language worker speaks): ready / init-error, and for each run
 *   chunk (stdout / stderr), truncated, phase (the compile is over, the program starts), result.
 */
const BASE = new URL('../cppfull/', self.location.href).href;
const FLAGS = ['-std=c++17', '-O0', '-fno-exceptions'];
const MAX_OUTPUT = 20000; // characters; stops runaway print loops from eating memory
const MAX_DIAGNOSTICS = 4000;
const post = (m) => self.postMessage(m);
const dec = new TextDecoder();

// ---- loading the compiler ------------------------------------------------------------------------------------
async function looksGzipped(blob) {
  const head = new Uint8Array(await blob.slice(0, 2).arrayBuffer());
  return head[0] === 0x1f && head[1] === 0x8b;
}

function mimeFor(url) {
  if (url.endsWith('.wasm')) return 'application/wasm';
  if (url.endsWith('.js')) return 'text/javascript';
  return 'application/octet-stream';
}

// Every file the compiler asks for is fetched as NAME.gz and unpacked. (The service worker answers from the packs cache.)
function installGzipFetch() {
  const realFetch = self.fetch.bind(self);
  self.fetch = async (input, init) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    if (!url.startsWith(BASE)) return realFetch(input, init);
    const res = await realFetch(url + '.gz', init);
    if (!res.ok) throw new Error(`Download failed (HTTP ${res.status}) for ${url.split('/').pop()}`);
    const blob = await res.blob();
    const headers = { 'content-type': mimeFor(url) };
    if (await looksGzipped(blob)) return new Response(blob.stream().pipeThrough(new DecompressionStream('gzip')), { headers });
    return new Response(blob, { headers });
  };
}

let clang = null; // { runClang, Exit }
let initPromise = null;

const friendly = (e) => {
  const text = String((e && e.message) || e);
  return /fetch|network|load failed|failed to|download|not found|404/i.test(text)
    ? 'The C++ Pro compiler is not on this phone yet. Open Settings and download it while you have internet.'
    : text;
};

function init() {
  if (!initPromise) {
    initPromise = (async () => {
      if (typeof DecompressionStream === 'undefined') throw new Error('This browser is too old for the C++ Pro compiler (it needs DecompressionStream). Update your browser.');
      installGzipFetch();
      const bundleUrl = BASE + 'bundle.js';
      const res = await self.fetch(bundleUrl);
      const src = (await res.text()).replaceAll('import.meta.url', JSON.stringify(bundleUrl));
      const mod = await import(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
      clang = { runClang: mod.runClang, Exit: mod.Exit };
      // "--version" makes the compiler load all its WebAssembly modules, but compiles nothing.
      await clang.runClang(['clang++', '--version'], {}, { stdout: () => {}, stderr: () => {} });
    })();
    initPromise.catch(() => { initPromise = null; });
  }
  return initPromise;
}

init().then(
  () => post({ type: 'ready' }),
  (e) => post({ type: 'init-error', message: friendly(e) }),
);

// ---- compiling and running ---------------------------------------------------------------------------------------
const collector = () => {
  const parts = [];
  return { fn: (bytes) => { if (bytes) parts.push(dec.decode(bytes, { stream: true })); }, text: () => parts.join('') };
};

async function compile(source) {
  const out = collector();
  const err = collector();
  try {
    const result = await clang.runClang(['clang++', ...FLAGS, 'main.cc', '-o', 'main.wasm'], { 'main.cc': source }, { stdout: out.fn, stderr: err.fn });
    const bytes = result['main.wasm'];
    return { ok: true, wasm: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) };
  } catch (ex) {
    if (clang.Exit && ex instanceof clang.Exit) return { ok: false, diagnostics: err.text() + out.text() };
    throw ex;
  }
}

const tidy = (text) => {
  const t = text.replaceAll('main.cc', 'main.cpp').trim();
  return t.length > MAX_DIAGNOSTICS ? t.slice(0, MAX_DIAGNOSTICS) + '\n…' : t;
};

function runProgram(wasm, stdin, limitMs) {
  return new Promise((resolve) => {
    const runner = new Worker(new URL('cppfull-run.worker.js', self.location.href));
    const timer = setTimeout(() => {
      runner.terminate();
      resolve({ timedOut: true });
    }, limitMs);
    runner.onmessage = (e) => {
      clearTimeout(timer);
      runner.terminate();
      resolve(e.data);
    };
    runner.onerror = (e) => {
      clearTimeout(timer);
      runner.terminate();
      resolve({ ok: false, message: e.message || 'The program could not start.', stdout: '', stderr: '' });
    };
    runner.postMessage({ wasm, stdin }, [wasm]);
  });
}

self.onmessage = async (ev) => {
  const { type, id, code, stdin, timeoutMs } = ev.data;
  if (type !== 'run') return;
  try {
    await init();
  } catch (e) {
    post({ type: 'result', id, error: friendly(e) });
    return;
  }

  let built;
  try {
    built = await compile(code);
  } catch (e) {
    initPromise = null; // the compiler may be in a bad state: start it again next time
    post({ type: 'result', id, error: `The compiler stopped: ${String((e && e.message) || e)}` });
    return;
  }
  if (!built.ok) {
    post({ type: 'result', id, error: tidy(built.diagnostics) || 'The program could not be compiled.' });
    return;
  }

  post({ type: 'phase', id, phase: 'run' });
  // Stop a little before the main thread's own timer, so that this worker (and the loaded compiler) survives.
  const limit = Math.max(1000, (timeoutMs || 8000) - 400);
  const r = await runProgram(built.wasm, stdin || '', limit);
  if (r.timedOut) {
    post({ type: 'result', id, error: 'Time limit exceeded.' });
    return;
  }
  let out = r.stdout || '';
  if (out.length > MAX_OUTPUT) {
    out = out.slice(0, MAX_OUTPUT);
    post({ type: 'truncated', id });
  }
  if (out) post({ type: 'chunk', id, stream: 'out', text: out });
  if (r.stderr) post({ type: 'chunk', id, stream: 'err', text: r.stderr });
  if (r.ok) {
    post({ type: 'result', id, error: null });
  } else {
    const msg = String(r.message || 'The program stopped.');
    const reason = /unreachable/.test(msg) ? 'The program stopped itself (an abort, for example `at()` or `vector::at` with a position that does not exist).'
      : /Maximum call stack/.test(msg) ? 'The program used too much stack (a function that calls itself without stopping).'
      : /memory/i.test(msg) ? 'The program ran out of memory.'
      : `The program stopped: ${msg}`;
    post({ type: 'result', id, error: reason });
  }
};
