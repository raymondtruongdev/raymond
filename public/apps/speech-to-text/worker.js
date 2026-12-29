// Chạy nhận giọng nói ở luồng riêng để giao diện không bị đứng.
// SPDX-License-Identifier: GPL-3.0-or-later
import { createRecognizer } from './lib/tinyasr.js';

const CACHE = 'tinyasr-vi-v1'; // đổi số khi thay model
let recognizer, session;

// Tải một lần rồi lưu bằng Cache API
async function download(url, onBytes) {
  const cache = await caches.open(CACHE);
  let res = await cache.match(url);
  const cached = !!res;
  if (!res) {
    res = await fetch(url);
    if (!res.ok) throw new Error(`${url}: ${res.status}`);
  }
  const reader = res.body.getReader();
  const parts = [];
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value);
    if (!cached) onBytes(value.length);
  }
  const blob = new Blob(parts);
  if (!cached) await cache.put(url, new Response(blob));
  return blob;
}

const gunzip = async (blob) => {
  const head = new Uint8Array(await blob.slice(0, 2).arrayBuffer());
  const stream = head[0] === 0x1f && head[1] === 0x8b
    ? blob.stream().pipeThrough(new DecompressionStream('gzip'))
    : blob.stream();
  return new Uint8Array(await new Response(stream).arrayBuffer());
};

async function init() {
  let got = 0;
  const get = (url) => download(url, (n) => postMessage({ type: 'download', bytes: (got += n) })).then(gunzip);
  const relaxed = await (await fetch('./vendor/tinyasr-relaxed.wasm')).arrayBuffer();
  const wasm = WebAssembly.validate(relaxed) ? relaxed : await (await fetch('./vendor/tinyasr.wasm')).arrayBuffer();
  const [model, vad, para] = await Promise.all([
    get('./models/vi.tzf.gz'), get('./models/silero_vad.onnx.gz'), get('./models/tinypar.tpar.gz'),
  ]);
  recognizer = await createRecognizer({ wasm, model, vad, para });
}

let ready;
let queue = Promise.resolve(); // xử lý tin nhắn lần lượt
onmessage = ({ data }) => {
  queue = queue.then(async () => {
    try {
      await (ready ??= init().catch((e) => { ready = undefined; throw e; }));
      if (data.type === 'load') postMessage({ type: 'ready' });
      else if (data.type === 'file') {
        const t = performance.now();
        const words = recognizer.transcribe(data.pcm, (done, sofar) => postMessage({ type: 'progress', done, words: sofar }));
        postMessage({ type: 'done', words, speed: data.pcm.length / 16000 / ((performance.now() - t) / 1000) });
      } else if (data.type === 'start') session = recognizer.createSession();
      else if (data.type === 'audio' && session) postMessage({ type: 'live', ...session.push(data.pcm) });
      else if (data.type === 'stop' && session) {
        const { committed } = session.finish();
        session = undefined;
        postMessage({ type: 'done', words: committed });
      }
    } catch (e) {
      postMessage({ type: 'error', message: e.message });
    }
  });
};
