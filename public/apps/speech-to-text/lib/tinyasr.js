// API JavaScript cho tinyasr (WebAssembly, một luồng). Dùng chung cho trình duyệt (worker.js) và Node (cli.mjs).
// SPDX-License-Identifier: GPL-3.0-or-later

const encoder = new TextEncoder();
const decoder = new TextDecoder();
const CHUNK = 16000 * 5; // đẩy 5 giây mỗi lần khi xử lý file

/**
 * @param {{ wasm: BufferSource, model: Uint8Array, vad: Uint8Array, para?: Uint8Array }} files đã giải nén gzip
 */
export async function createRecognizer({ wasm, model, vad, para }) {
  const { instance } = await WebAssembly.instantiate(wasm, { env: { now: () => performance.now() / 1000 } });
  const x = instance.exports;
  const mem = () => new Uint8Array(x.memory.buffer); // tạo lại mỗi lần vì bộ nhớ có thể lớn thêm

  const str = (p) => {
    if (!p) return null;
    const m = mem();
    let e = p;
    while (m[e]) e++;
    return decoder.decode(m.slice(p, e));
  };
  // Chép dữ liệu vào bộ nhớ wasm, gọi fn rồi giải phóng
  const withBytes = (bytes, fn) => {
    const p = x.tinyasr_alloc(bytes.length);
    mem().set(bytes, p);
    try { return fn(p, bytes.length); } finally { x.tinyasr_dealloc(p, bytes.length); }
  };
  const withPcm = (pcm, fn) => {
    const bytes = new Uint8Array(pcm.buffer, pcm.byteOffset, pcm.byteLength);
    return withBytes(bytes, (p) => fn(p, pcm.length));
  };
  const withError = (fn) => {
    const err = x.tinyasr_alloc(512);
    mem()[err] = 0;
    try {
      const result = fn(err, 512);
      if (!result) throw new Error(str(err) || 'tinyasr báo lỗi không rõ');
      return result;
    } finally { x.tinyasr_dealloc(err, 512); }
  };

  const models = withBytes(model, (a, al) =>
    withBytes(vad, (v, vl) => withError((e, el) => x.tinyasr_load(a, al, v, vl, e, el))));
  if (para) withBytes(para, (p, n) => withError((e, el) => x.tinyasr_set_para(models, p, n, e, el)));

  const lang = (fn) => withBytes(encoder.encode('vi\0'), fn);

  return {
    /** Chuyển cả đoạn âm thanh mono 16 kHz. Trả về danh sách từ {text, start, end}. */
    transcribe(pcm, onProgress = () => {}) {
      const file = lang((l) => withError((e, el) => x.tinyasr_file_new(models, l, 0, e, el)));
      const words = [];
      const drain = () => {
        for (let p; (p = x.tinyasr_file_next(file)); ) words.push(...JSON.parse(str(p)));
      };
      try {
        for (let off = 0; off < pcm.length; off += CHUNK) {
          withPcm(pcm.subarray(off, off + CHUNK), (p, n) => x.tinyasr_file_push(file, p, n));
          drain();
          onProgress(Math.min(1, (off + CHUNK) / pcm.length), words);
        }
        x.tinyasr_file_finish(file);
        drain();
        return words;
      } finally { x.tinyasr_file_free(file); }
    },

    /** Nhận trực tiếp: push() từng mẩu âm thanh, finish() khi dừng. Mỗi lần trả về toàn bộ chữ hiện có. */
    createSession() {
      let session = lang((l) => withError((e, el) => x.tinyasr_session_new(models, l, x.tinyasr_clock(), 1, 0, e, el)));
      let committed = [];
      let open = [];
      const apply = (json) => {
        for (const ev of JSON.parse(json)) {
          if (ev.type === 'commit') { committed.push(...ev.words); open = []; }
          else if (ev.type === 'replace') { committed = ev.words; open = []; }
          else if (ev.type === 'partial') open = [...ev.open, ...ev.tail];
        }
        return { committed, open };
      };
      return {
        push: (pcm) => apply(withPcm(pcm, (p, n) => str(x.tinyasr_session_push(session, p, n)))),
        finish() {
          const result = apply(str(x.tinyasr_session_finish(session)));
          x.tinyasr_session_free(session);
          session = 0;
          return result;
        },
      };
    },
  };
}

/** Ghép danh sách từ thành văn bản (giữ xuống dòng do model chia đoạn). */
export function toText(words) {
  let out = '';
  for (const w of words) {
    if (w.text.startsWith('\n')) out += w.text;
    else out += (out && !out.endsWith('\n') && !w.join ? ' ' : '') + w.text;
  }
  return out;
}

/** Phụ đề SRT: ngắt ở cuối câu , ở dấu phẩy nếu đã hơn 4 giây, tối đa khoảng 10 giây. */
export function toSrt(words) {
  const time = (s) => new Date(Math.round(s * 1000)).toISOString().slice(11, 23).replace('.', ',');
  const cues = [];
  let cue = [];
  const flush = () => {
    if (cue.length) cues.push(`${cues.length + 1}\n${time(cue[0].start)} --> ${time(cue.at(-1).end)}\n${toText(cue)}\n`);
    cue = [];
  };
  for (const w of words) {
    if (w.text.startsWith('\n')) continue;
    cue.push(w);
    const long = w.end - cue[0].start;
    if (/[.?!…]$/.test(w.text) || (long > 4 && w.text.endsWith(',')) || long > 10) flush();
  }
  flush();
  return cues.join('\n');
}
