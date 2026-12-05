"use client";

// Tap to talk: record the user's question as 16 kHz mono WAV for /api/transcribe.
// The mic is only open while recording, so Palitaw's own voice can never interrupt it.

const TARGET_RATE = 16000;
const SPEECH_LEVEL = 0.12;
const SILENCE_MS = 1500;
const MAX_MS = 60000;

export type Recording = { finish: () => Blob | null; cancel: () => void };

export async function startRecording(
  onLevel: (level: number) => void,
  onSpeech: () => void,
  onSilence: () => void,
): Promise<Recording> {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 },
  });
  const audio = new AudioContext();
  const source = audio.createMediaStreamSource(stream);
  const processor = audio.createScriptProcessor(4096, 1, 1);
  const mute = audio.createGain();
  mute.gain.value = 0;
  source.connect(processor);
  processor.connect(mute);
  mute.connect(audio.destination);

  const chunks: Float32Array[] = [];
  const started = Date.now();
  let heard = false;
  let quietSince = 0;
  processor.onaudioprocess = (event) => {
    const channel = event.inputBuffer.getChannelData(0);
    chunks.push(new Float32Array(channel));
    let sum = 0;
    for (let i = 0; i < channel.length; i += 1) sum += channel[i] * channel[i];
    const level = Math.min(1, Math.sqrt(sum / channel.length) * 8);
    onLevel(level);
    const now = Date.now();
    if (level > SPEECH_LEVEL) {
      if (!heard) onSpeech();
      heard = true;
      quietSince = 0;
    } else if (heard) {
      quietSince ||= now;
      if (now - quietSince > SILENCE_MS) onSilence();
    }
    if (now - started > MAX_MS) onSilence();
  };

  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    processor.onaudioprocess = null;
    processor.disconnect();
    source.disconnect();
    stream.getTracks().forEach((track) => track.stop());
    void audio.close();
  };
  return {
    finish: () => {
      close();
      return heard ? encodeWav(chunks, audio.sampleRate) : null;
    },
    cancel: close,
  };
}

function encodeWav(chunks: Float32Array[], rate: number) {
  const length = chunks.reduce((total, chunk) => total + chunk.length, 0);
  const all = new Float32Array(length);
  let offset = 0;
  for (const chunk of chunks) {
    all.set(chunk, offset);
    offset += chunk.length;
  }
  const ratio = rate / TARGET_RATE;
  const samples = Math.floor(length / ratio);
  const buffer = new ArrayBuffer(44 + samples * 2);
  const view = new DataView(buffer);
  const text = (at: number, value: string) => {
    for (let i = 0; i < value.length; i += 1) view.setUint8(at + i, value.charCodeAt(i));
  };
  text(0, "RIFF");
  view.setUint32(4, 36 + samples * 2, true);
  text(8, "WAVE");
  text(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, TARGET_RATE, true);
  view.setUint32(28, TARGET_RATE * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  text(36, "data");
  view.setUint32(40, samples * 2, true);
  // Average each group of input samples down to one 16 kHz sample.
  for (let i = 0; i < samples; i += 1) {
    const from = Math.floor(i * ratio);
    const to = Math.min(length, Math.floor((i + 1) * ratio));
    let sum = 0;
    for (let j = from; j < to; j += 1) sum += all[j];
    const sample = Math.max(-1, Math.min(1, sum / Math.max(1, to - from)));
    view.setInt16(44 + i * 2, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
  }
  return new Blob([buffer], { type: "audio/wav" });
}
