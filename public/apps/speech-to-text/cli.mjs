#!/usr/bin/env node
// Chuyển file âm thanh thành chữ, tiếng Việt: node cli.mjs <file> [--srt | --json]
// SPDX-License-Identifier: GPL-3.0-or-later
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { createRecognizer, toSrt, toText } from './lib/tinyasr.js';

const args = process.argv.slice(2);
const input = args.find((a) => !a.startsWith('--'));
if (!input) {
  console.error('Cách dùng: node cli.mjs <file âm thanh> [--srt | --json]');
  process.exit(1);
}

const local = (p) => readFileSync(new URL(p, import.meta.url));

// Chuyển mọi định dạng sang WAV 16 kHz mono 16-bit bằng ffmpeg, hoặc afconvert có sẵn trên macOS
function decode(path) {
  const dir = mkdtempSync(join(tmpdir(), 'tinyasr-'));
  const wav = join(dir, 'a.wav');
  try {
    try {
      execFileSync('ffmpeg', ['-v', 'error', '-i', path, '-ac', '1', '-ar', '16000', '-c:a', 'pcm_s16le', wav]);
    } catch (e) {
      if (e.code !== 'ENOENT') throw e;
      execFileSync('afconvert', ['-f', 'WAVE', '-d', 'LEI16@16000', '-c', '1', path, wav]);
    }
    const b = readFileSync(wav);
    for (let o = 12; o + 8 <= b.length; o += 8 + b.readUInt32LE(o + 4) + (b.readUInt32LE(o + 4) & 1)) {
      if (b.toString('ascii', o, o + 4) !== 'data') continue;
      const n = Math.min(b.readUInt32LE(o + 4), b.length - o - 8) >> 1;
      return Float32Array.from({ length: n }, (_, i) => b.readInt16LE(o + 8 + i * 2) / 32768);
    }
    throw new Error('Không đọc được dữ liệu âm thanh');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const pcm = decode(resolve(input));
const recognizer = await createRecognizer({
  wasm: local('./vendor/tinyasr-relaxed.wasm'),
  model: gunzipSync(local('./models/vi.tzf.gz')),
  vad: gunzipSync(local('./models/silero_vad.onnx.gz')),
  para: gunzipSync(local('./models/tinypar.tpar.gz')),
});
const words = recognizer.transcribe(pcm);
console.log(args.includes('--json') ? JSON.stringify(words) : args.includes('--srt') ? toSrt(words) : toText(words));
