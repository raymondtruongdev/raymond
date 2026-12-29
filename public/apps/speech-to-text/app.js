// SPDX-License-Identifier: GPL-3.0-or-later
import { toSrt, toText } from './lib/tinyasr.js';

const $ = (id) => document.getElementById(id);
const worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
const status = (s) => { $('status').textContent = s; };
let words = [];
let mic; // đang ghi âm: { stream, ctx }

function busy(value) {
  $('pick').disabled = value;
  $('mic').disabled = value && !mic;
  for (const id of ['copy', 'txt', 'srt']) $(id).disabled = value || !words.length;
}
function show(committed, open = []) {
  $('done').textContent = toText(committed);
  $('open').textContent = open.length ? ' ' + toText(open) : '';
}

// Chờ worker tải xong model
let loading;
function load() {
  if (loading) return loading.promise;
  loading = Promise.withResolvers();
  status('Đang nạp model…');
  worker.postMessage({ type: 'load' });
  return loading.promise;
}

worker.onmessage = ({ data }) => {
  if (data.type === 'download') status(`Đang tải model… ${(data.bytes / 1e6).toFixed(1)} MB`);
  else if (data.type === 'ready') loading.resolve();
  else if (data.type === 'progress') { show(data.words); status(`Đang chuyển thành chữ… ${Math.round(data.done * 100)}%`); }
  else if (data.type === 'live') show(data.committed, data.open);
  else if (data.type === 'done') {
    words = data.words;
    show(words);
    status(data.speed ? `Xong, nhanh hơn thời gian thực ${data.speed.toFixed(0)} lần.` : 'Xong.');
    busy(false);
  } else if (data.type === 'error') {
    loading?.reject(new Error(data.message));
    loading = undefined;
    stopMic(false);
    status('Lỗi: ' + data.message);
    busy(false);
  }
};

async function transcribeFile(file) {
  words = [];
  show(words);
  busy(true);
  try {
    status('Đang đọc file…');
    const ctx = new AudioContext();
    const audio = await ctx.decodeAudioData(await file.arrayBuffer());
    ctx.close();
    const offline = new OfflineAudioContext(1, Math.ceil(audio.duration * 16000), 16000);
    const source = offline.createBufferSource();
    source.buffer = audio;
    source.connect(offline.destination);
    source.start();
    const pcm = (await offline.startRendering()).getChannelData(0).slice();
    await load();
    status('Đang chuyển thành chữ…');
    worker.postMessage({ type: 'file', pcm }, [pcm.buffer]);
  } catch (e) {
    status('Lỗi: ' + e.message);
    busy(false);
  }
}

async function startMic() {
  words = [];
  show(words);
  busy(true);
  let stream, ctx;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    ctx = new AudioContext();
    await load();
    await ctx.audioWorklet.addModule(new URL('./mic-worklet.js', import.meta.url));
    const node = new AudioWorkletNode(ctx, 'resampler');
    worker.postMessage({ type: 'start' });
    node.port.onmessage = ({ data }) => worker.postMessage({ type: 'audio', pcm: data }, [data.buffer]);
    ctx.createMediaStreamSource(stream).connect(node);
    await ctx.resume();
    mic = { stream, ctx };
    $('mic').textContent = '■ Dừng';
    $('mic').disabled = false;
    status('Đang nghe…');
  } catch (e) {
    stream?.getTracks().forEach((t) => t.stop());
    ctx?.close();
    status('Không ghi âm được: ' + e.message);
    busy(false);
  }
}

function stopMic(finish = true) {
  if (!mic) return;
  mic.stream.getTracks().forEach((t) => t.stop());
  mic.ctx.close();
  mic = undefined;
  $('mic').textContent = '● Ghi âm';
  if (finish) {
    $('mic').disabled = true;
    status('Đang hoàn tất…');
    worker.postMessage({ type: 'stop' });
  }
}

function save(name, text) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

$('mic').onclick = () => (mic ? stopMic() : startMic());
$('pick').onclick = () => $('file').click();
$('file').onchange = () => {
  const file = $('file').files[0];
  if (file) transcribeFile(file);
  $('file').value = '';
};
$('copy').onclick = () => navigator.clipboard.writeText(toText(words)).then(() => status('Đã chép.'));
$('txt').onclick = () => save('van-ban.txt', toText(words));
$('srt').onclick = () => save('phu-de.srt', toSrt(words));
